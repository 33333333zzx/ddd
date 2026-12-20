import { authenticate, corsHeaders, handleError, json, unauthorized, writeBinaryFile, type Context } from "./_shared";

function imageExtension(bytes: Uint8Array): string | null {
	if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
	if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a) return "png";
	if (String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "webp";
	if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) return "gif";
	return null;
}

export const onRequestPost = async ({ request, env }: Context) => {
	if (!(await authenticate(request, env))) return unauthorized();
	try {
		const form = await request.formData();
		const upload = form.get("file");
		const requestedKind = form.get("kind");
		const kind = requestedKind === "frame" ? "frame" : requestedKind === "icon" ? "icon" : "avatar";
		const label = kind === "frame" ? "头像框" : kind === "icon" ? "网站图标" : "头像";
		if (!upload || typeof upload !== "object" || !("arrayBuffer" in upload) || !("size" in upload)) return json({ error: `请选择${label}文件。` }, 400, corsHeaders);
		const file = upload as File;
		if (!file.size || file.size > 8 * 1024 * 1024) return json({ error: `${label}文件不能超过 8 MB。` }, 413, corsHeaders);
		const bytes = new Uint8Array(await file.arrayBuffer());
		const extension = imageExtension(bytes);
		if (!extension) return json({ error: `${label}只支持 JPG、PNG、WebP 和 GIF 图片。` }, 400, corsHeaders);
		const prefix = kind === "frame" ? "avatar-frame" : kind === "icon" ? "site-icon" : "avatar";
		const name = `${prefix}-${crypto.randomUUID()}.${extension}`;
		const uploaded = await writeBinaryFile(env, `public/images/${name}`, bytes, `上传${label}：${name}`);
		return json({ uploaded: true, url: uploaded.url }, 201, corsHeaders);
	} catch (error) {
		return handleError(error);
	}
};
