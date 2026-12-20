import { existsSync, statSync } from "node:fs";
import { resolve } from "node:path";

export type MusicTrack = {
	id: string;
	title: string;
	artist: string;
	url: string;
	cover?: string;
};

const fields = ["title", "artist", "url", "cover"] as const;

function resolveLocalCoverUrl(rawUrl: string): string {
	if (/^https:\/\/[^\s]+$/i.test(rawUrl)) return rawUrl;
	if (!rawUrl.startsWith("/images/") || /[?#\\]/.test(rawUrl)) {
		throw new Error(`封面路径必须写成 /images/文件名或 HTTPS 地址：${rawUrl}`);
	}
	let relativePath: string;
	try { relativePath = decodeURIComponent(rawUrl.slice("/images/".length)); }
	catch { throw new Error(`封面路径包含无效的 URL 编码：${rawUrl}`); }
	const parts = relativePath.split("/");
	if (parts.some((part) => !part || part === "." || part === ".." || part.includes("\\"))) {
		throw new Error(`封面路径只能指向 public/images/ 内的文件：${rawUrl}`);
	}
	const filePath = resolve(process.cwd(), "public", "images", ...parts);
	if (!existsSync(filePath) || !statSync(filePath).isFile()) {
		throw new Error(`找不到歌单中的封面图片：${filePath}`);
	}
	return `/images/${parts.map(encodeURIComponent).join("/")}`;
}

function resolveLocalAudioUrl(rawUrl: string): string {
	if (/^https:\/\/[^\s]+$/i.test(rawUrl)) return rawUrl;
	if (!rawUrl.startsWith("/audio/") || /[?#\\]/.test(rawUrl)) {
		throw new Error(`歌曲路径必须写成 /audio/文件名，例如 /audio/song.mp3：${rawUrl}`);
	}

	let relativePath: string;
	try {
		relativePath = decodeURIComponent(rawUrl.slice("/audio/".length));
	} catch {
		throw new Error(`歌曲路径包含无效的 URL 编码：${rawUrl}`);
	}
	const parts = relativePath.split("/");
	if (parts.some((part) => !part || part === "." || part === ".." || part.includes("\\"))) {
		throw new Error(`歌曲路径只能指向 public/audio/ 内的文件：${rawUrl}`);
	}

	const filePath = resolve(process.cwd(), "public", "audio", ...parts);
	if (!existsSync(filePath) || !statSync(filePath).isFile()) {
		throw new Error(`找不到歌单中的音频文件：${filePath}`);
	}
	return `/audio/${parts.map(encodeURIComponent).join("/")}`;
}

export function parseMusic(source: string): MusicTrack[] {
	const withoutComments = source.replace(/<!--[\s\S]*?-->/g, "");

	return withoutComments
		.split(/^\s*---\s*$/m)
		.map((block, index): MusicTrack | null => {
			const values: Partial<Record<(typeof fields)[number], string>> = {};
			for (const line of block.split(/\r?\n/)) {
				const match = line.match(/^\s*([a-z]+)\s*:\s*(.*?)\s*$/i);
				if (!match) continue;
				const key = match[1].toLowerCase() as (typeof fields)[number];
				if (fields.includes(key)) values[key] = match[2].replace(/^['"]|['"]$/g, "").trim();
			}

			if (!values.title && !values.url) return null;
			if (!values.title || !values.url) {
				throw new Error(`歌单第 ${index + 1} 段缺少 title 或 url。`);
			}
			return {
				id: `track-${index + 1}`,
				title: values.title,
				artist: values.artist || "未知歌手",
				url: resolveLocalAudioUrl(values.url),
				cover: values.cover ? resolveLocalCoverUrl(values.cover) : undefined,
			};
		})
		.filter((track): track is MusicTrack => track !== null);
}
