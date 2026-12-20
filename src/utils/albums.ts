export type Album = {
	id: string;
	title: string;
	description: string;
	cover: string;
	images: string[];
	dates: string[];
	tone: string;
};

export type AlbumConfig = {
	hero: string;
	albums: Album[];
};

const remoteUrl = /^https:\/\/[^\s]+$/i;
const localUrl = /^\/images\/[A-Za-z0-9][A-Za-z0-9._/-]*$/;

function assetUrl(value: unknown, fallback = "") {
	const result = typeof value === "string" ? value.trim() : "";
	return remoteUrl.test(result) || localUrl.test(result) ? result : fallback;
}

function assetUrls(value: unknown) {
	if (!Array.isArray(value)) return [];
	return value
		.flatMap((item) => typeof item === "string" ? item.replace(/\\n/g, "\n").split(/\r?\n/) : [])
		.map((item) => assetUrl(item))
		.filter(Boolean);
}

function textValues(value: unknown) {
	if (!Array.isArray(value)) return [];
	return value
		.flatMap((item) => typeof item === "string" ? item.replace(/\\n/g, "\n").split(/\r?\n/) : [])
		.map((item) => item.trim());
}

export function parseAlbums(value: unknown): AlbumConfig {
	if (!value || typeof value !== "object") throw new Error("相册配置格式有误。");
	const input = value as Record<string, unknown>;
	if (!Array.isArray(input.albums)) throw new Error("相册列表格式有误。");
	if (input.albums.length > 30) throw new Error("相册最多保留 30 个。");
	const albums = input.albums.map((item, index) => {
		if (!item || typeof item !== "object") throw new Error(`第 ${index + 1} 个相册格式有误。`);
		const album = item as Record<string, unknown>;
		const id = typeof album.id === "string" ? album.id.trim() : `album-${index + 1}`;
		const title = typeof album.title === "string" ? album.title.trim() : "未命名相册";
		const images = assetUrls(album.images);
		const dates = textValues(album.dates);
		const cover = assetUrl(album.cover, images[0] || "");
		return {
			id: id || `album-${index + 1}`,
			title: title || "未命名相册",
			description: typeof album.description === "string" ? album.description.trim() : "",
			cover,
			images,
			dates,
			tone: typeof album.tone === "string" && /^[a-z-]+$/.test(album.tone) ? album.tone : "rose",
		};
	});
	return { hero: assetUrl(input.hero, albums[0]?.cover || ""), albums };
}
