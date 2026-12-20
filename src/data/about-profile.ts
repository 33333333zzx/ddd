import { profileConfig } from "../config";
import { url } from "../utils/url-utils";
import profileData from "./profile.json";

export const aboutProfile = {
	name: profileConfig.name,
	avatar: profileConfig.avatar || "/images/avatar.svg",
	avatarFrame: profileConfig.avatarFrame || "",
	avatarFrameScale: profileConfig.avatarFrameScale ?? 1,
	avatarFrameX: profileConfig.avatarFrameX ?? 0,
	avatarFrameY: profileConfig.avatarFrameY ?? 0,
	role: profileData.role,
	bio: profileConfig.bio || "",
	skills: profileData.skills,
	interests: profileData.interests,
	contact: [
		...profileConfig.links.map(({ name, url: href }) => ({ name, href })),
		{ name: "博客留言板", href: url("/guestbook/") },
	],
	secret: "彩蛋已找到。愿你一直对喜欢的事保持好奇。",
};
