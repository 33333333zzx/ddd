import { authenticate, corsHeaders, handleError, json, unauthorized, writeBinaryFile, type Context } from "./_shared";

function imageExtension(bytes: Uint8Array) {
	if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
	if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a) return "png";
	if (String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "webp";
	return null;
}

export const onRequestPost = async ({ request, env }: Context) => {
	if (!(await authenticate(request, env))) return unauthorized();
	try {
		const form = await request.formData();
		const upload = form.get("file");
		if (!upload || typeof upload !== "object" || !("arrayBuffer" in upload) || !("size" in upload)) return json({ error: "请选择图片文件。" }, 400, corsHeaders);
		const file = upload as File;
		if (!file.size || file.size > 8 * 1024 * 1024) return json({ error: "每张图片不能超过 8 MB。" }, 413, corsHeaders);
		const bytes = new Uint8Array(await file.arrayBuffer());
		const extension = imageExtension(bytes);
		if (!extension) return json({ error: "只支持 JPG、PNG 和 WebP 图片。" }, 400, corsHeaders);
		const name = `moment-${crypto.randomUUID()}.${extension}`;
		const uploaded = await writeBinaryFile(env, `public/images/${name}`, bytes, `上传动态图片：${name}`);
		return json({ uploaded: true, url: uploaded.url }, 201, corsHeaders);
	} catch (error) {
		return handleError(error);
	}
};
