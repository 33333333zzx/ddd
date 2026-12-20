import defaultBackgrounds from "../../../src/data/home-backgrounds.json";
import { parseHomeBackgrounds } from "../../../src/utils/home-backgrounds";
import { authenticate, corsHeaders, handleError, json, readDataFile, unauthorized, writeBinaryFile, writeDataFile, type Context } from "./_shared";

function imageExtension(bytes: Uint8Array): string | null {
	if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
	if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a) return "png";
	if (String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "webp";
	return null;
}

export const onRequestGet = async ({ request, env }: Context) => {
	if (!(await authenticate(request, env))) return unauthorized();
	try {
		const file = await readDataFile(env, "home-backgrounds");
		const images = parseHomeBackgrounds(file ? JSON.parse(file.source) : defaultBackgrounds);
		return json({ images, sha: file?.sha || "" }, 200, corsHeaders);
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
			if (!upload || typeof upload !== "object" || !("arrayBuffer" in upload) || !("size" in upload)) return json({ error: "请选择图片文件。" }, 400, corsHeaders);
			const file = upload as File;
			if (!file.size || file.size > 12 * 1024 * 1024) return json({ error: "图片必须小于 12 MB。" }, 413, corsHeaders);
			const bytes = new Uint8Array(await file.arrayBuffer());
			const extension = imageExtension(bytes);
			if (!extension) return json({ error: "只支持 JPG、PNG 和 WebP 图片。" }, 400, corsHeaders);
			const name = `home-${crypto.randomUUID()}.${extension}`;
			const uploaded = await writeBinaryFile(env, `public/images/${name}`, bytes, `上传首页背景：${name}`);
			return json({ uploaded: true, url: uploaded.url }, 201, corsHeaders);
		}
		const body: unknown = await request.json();
		if (!body || typeof body !== "object" || !("images" in body) || !("sha" in body) || typeof body.sha !== "string") {
			return json({ error: "背景配置格式有误，请刷新后重试。" }, 400, corsHeaders);
		}
		let images;
		try { images = parseHomeBackgrounds(body); }
		catch (error) { return json({ error: error instanceof Error ? error.message : "背景配置格式有误。" }, 400, corsHeaders); }
		const source = `${JSON.stringify({ images }, null, 2)}\n`;
		const result = await writeDataFile(env, "home-backgrounds", source, "更新首页背景轮播", body.sha || undefined);
		return json({ saved: true, sha: result.content?.sha || "" }, 200, corsHeaders);
	} catch (error) {
		return handleError(error);
	}
};
