import type { ExpressiveCodeConfig, LicenseConfig, NavBarConfig, ProfileConfig, SiteConfig } from "./types/config";
import { LinkPreset } from "./types/config";
import profileData from "./data/profile.json";
import siteData from "./data/site.json";

const siteTitle = typeof siteData.title === "string" && siteData.title.trim() ? siteData.title.trim() : "My Little Blog";
const siteFavicon = typeof siteData.favicon === "string" && siteData.favicon.trim() ? siteData.favicon.trim() : "/images/avatar.svg";

// 公开站点信息；部署前替换为你自己的内容。
export const siteConfig: SiteConfig = {
	title: siteTitle,
	subtitle: "",
	siteStartedAt: "2026-01-01",
	lang: "zh_CN",
	themeColor: { hue: 345, fixed: false },
	banner: {
		enable: false,
		src: "/images/demo-banner.png",
		position: "center",
		credit: { enable: false, text: "", url: "" },
	},
	toc: { enable: true, depth: 2 },
	favicon: [{ src: "/images/avatar.svg", sizes: "any" }],
};

export const navBarConfig: NavBarConfig = {
	links: [
		LinkPreset.Home,
		{ name: "文章总览", url: "/archive/" },
		{ name: "日记", url: "/diary/" },
		{ name: "音乐", url: "/music/" },
		{ name: "相册", url: "/albums/" },
		{ name: "友链", url: "/friends/" },
		{ name: "留言板", url: "/guestbook/" },
		LinkPreset.About,
	],
};

// 留空时显示配置提示，不会访问外部留言服务。
export const twikooConfig = { envId: "" };

export const profileConfig: ProfileConfig = {
	avatar: profileData.avatar,
	avatarFrame: profileData.avatarFrame,
	avatarFrameScale: profileData.avatarFrameScale,
	avatarFrameX: profileData.avatarFrameX,
	avatarFrameY: profileData.avatarFrameY,
	name: profileData.name,
	bio: profileData.bio,
	links: profileData.links,
};

export const licenseConfig: LicenseConfig = {
	enable: true,
	name: "CC BY-NC-SA 4.0",
	url: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
};

export const expressiveCodeConfig: ExpressiveCodeConfig = { theme: "github-dark" };
