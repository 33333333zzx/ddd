import { parseAlbums } from "../../../src/utils/albums";
import { authenticate, corsHeaders, handleError, json, readDataFile, unauthorized, writeDataFile, type Context } from "./_shared";

export const onRequestGet = async ({ request, env }: Context) => {
	if (!(await authenticate(request, env))) return unauthorized();
	try {
		const file = await readDataFile(env, "albums");
		const config = parseAlbums(file ? JSON.parse(file.source) : { albums: [] });
		return json({ ...config, sha: file?.sha || "" }, 200, corsHeaders);
	} catch (error) {
		return handleError(error);
	}
};

export const onRequestPost = async ({ request, env }: Context) => {
	if (!(await authenticate(request, env))) return unauthorized();
	try {
		const body = await request.json() as { hero?: unknown; albums?: unknown; sha?: unknown };
		if (body.sha !== undefined && typeof body.sha !== "string") return json({ error: "配置版本格式有误，请刷新后重试。" }, 400, corsHeaders);
		const config = parseAlbums({ hero: body.hero, albums: body.albums });
		if (config.albums.length > 30) return json({ error: "相册最多保留 30 个。" }, 400, corsHeaders);
		const ids = new Set<string>();
		for (const album of config.albums) {
			if (ids.has(album.id)) return json({ error: `相册标识重复：${album.id}` }, 400, corsHeaders);
			ids.add(album.id);
			if (!album.title || !album.cover || album.images.length < 1) return json({ error: `相册“${album.title || album.id}”需要标题、封面和至少一张图片。` }, 400, corsHeaders);
		}
		const source = `${JSON.stringify(config, null, 2)}\n`;
		const result = await writeDataFile(env, "albums", source, "更新相册配置", typeof body.sha === "string" ? body.sha : undefined);
		return json({ saved: true, ...config, sha: result.content?.sha || "" }, 200, corsHeaders);
	} catch (error) {
		return handleError(error);
	}
};
