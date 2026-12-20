import { authenticate, corsHeaders, handleError, json, readDataFile, writeBinaryFile, writeDataFile, unauthorized, type Context } from "./_shared";

const fallback = `<!-- \u6bcf\u9996\u6b4c\u66f2\u7528\u4e00\u6bb5 --- \u5305\u8d77\u6765\uff0c\u97f3\u9891\u6587\u4ef6\u653e\u5728 public/audio/ -->
---
title: \u6b4c\u66f2\u540d\u79f0
artist: \u6b4c\u624b\u540d\u79f0
url: /audio/song.mp3
---
`;

function imageExtension(bytes: Uint8Array): string | null {
	if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
	if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a) return "png";
	if (String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "webp";
	return null;
}

export const onRequestGet = async ({ request, env }: Context) => {
	if (!(await authenticate(request, env))) return unauthorized();
	try {
		const file = await readDataFile(env, "music");
		return json({ source: file?.source || fallback, sha: file?.sha || "" }, 200, corsHeaders);
	} catch (error) {
		return handleError(error);
	}
};

export const onRequestPost = async ({ request, env }: Context) => {
	if (!(await authenticate(request, env))) return unauthorized();
	try {
		if ((request.headers.get("content-type") || "").includes("multipart/form-data")) {
			const form = await request.formData();
			const upload = form.get("file");
			if (!upload || typeof upload !== "object" || !("arrayBuffer" in upload) || !("name" in upload)) {
				return json({ error: "请选择文件。" }, 400, corsHeaders);
			}
			const file = upload as File;
			if (form.get("kind") === "cover") {
				if (!file.size || file.size > 8 * 1024 * 1024) return json({ error: "封面图片不能超过 8 MB。" }, 413, corsHeaders);
				const bytes = new Uint8Array(await file.arrayBuffer());
				const extension = imageExtension(bytes);
				if (!extension) return json({ error: "封面只支持 JPG、PNG 和 WebP 图片。" }, 400, corsHeaders);
				const name = `music-cover-${crypto.randomUUID()}.${extension}`;
				const uploaded = await writeBinaryFile(env, `public/images/${name}`, bytes, `上传音乐封面：${name}`);
				return json({ uploaded: true, name, url: uploaded.url }, 201, corsHeaders);
			}
			const originalName = file.name.normalize("NFC").trim();
			const safeName = originalName.replace(/[\\/]/g, "_").replace(/[^\p{L}\p{N}._() -]/gu, "_");
			const extension = safeName.toLowerCase().split(".").pop() || "";
			if (!safeName || !["mp3", "m4a", "ogg", "wav", "flac", "aac"].includes(extension)) {
				return json({ error: "仅支持 mp3、m4a、ogg、wav、flac、aac 音频文件。" }, 400, corsHeaders);
			}
			const bytes = new Uint8Array(await file.arrayBuffer());
			if (!bytes.length) return json({ error: "音频文件不能为空。" }, 400, corsHeaders);
			if (bytes.byteLength > 30 * 1024 * 1024) return json({ error: "单个音频文件不能超过 30 MB。" }, 413, corsHeaders);
			const uploaded = await writeBinaryFile(env, `public/audio/${safeName}`, bytes, `上传音乐：${safeName}`);
			return json({ uploaded: true, name: safeName, url: uploaded.url }, 201, corsHeaders);
		}
		const body = await request.json() as { source?: unknown; sha?: unknown };
		if (typeof body.source !== "string" || !body.source.trim()) return json({ error: "\u6b4c\u5355\u5185\u5bb9\u4e0d\u80fd\u4e3a\u7a7a\u3002" }, 400, corsHeaders);
		if (body.source.length > 200_000) return json({ error: "\u6b4c\u5355\u6587\u4ef6\u4e0d\u80fd\u8d85\u8fc7 200 KB\u3002" }, 413, corsHeaders);
		const result = await writeDataFile(env, "music", body.source, "\u66f4\u65b0\u97f3\u4e50\u6b4c\u5355", typeof body.sha === "string" ? body.sha : undefined);
		return json({ saved: true, sha: result.content?.sha || "" }, 200, corsHeaders);
	} catch (error) {
		return handleError(error);
	}
};
