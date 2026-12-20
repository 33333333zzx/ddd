export type HomeBackground = {
	src: string;
	desktopX: number;
	mobileX: number;
};

const imagePath = /^\/images\/[A-Za-z0-9][A-Za-z0-9._-]*\.(?:jpe?g|png|webp)$/i;
const remoteImageUrl = /^https:\/\/[^\s]+\.(?:jpe?g|jpeg|png|webp)(?:[?#].*)?$/i;

export function parseHomeBackgrounds(value: unknown): HomeBackground[] {
	if (!value || typeof value !== "object" || !("images" in value) || !Array.isArray(value.images)) {
		throw new Error("背景配置格式有误。");
	}
	if (value.images.length < 1 || value.images.length > 12) {
		throw new Error("请保留 1 至 12 张背景图。");
	}
	return value.images.map((image: unknown) => {
		if (!image || typeof image !== "object" || !("src" in image) || typeof image.src !== "string" || (!imagePath.test(image.src) && !remoteImageUrl.test(image.src))) {
			throw new Error("背景图片必须使用 /images/ 下的 JPG、PNG 或 WebP 文件，或 HTTPS 图片地址。");
		}
		const entry = image as Record<string, unknown>;
		for (const field of ["desktopX", "mobileX"] as const) {
			if (typeof entry[field] !== "number" || !Number.isInteger(entry[field]) || entry[field] < 0 || entry[field] > 100) {
				throw new Error("图片显示位置必须在 0 到 100 之间。");
			}
		}
		return { src: image.src, desktopX: entry.desktopX as number, mobileX: entry.mobileX as number };
	});
}
