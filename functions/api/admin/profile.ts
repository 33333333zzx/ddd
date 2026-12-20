import { authenticate, corsHeaders, handleError, json, readDataFile, unauthorized, writeDataFile, type Context } from "./_shared";

const text = (value: unknown, fallback = "") => typeof value === "string" ? value.trim() : fallback;
const number = (value: unknown, fallback: number, min: number, max: number) => {
	const parsed = typeof value === "number" ? value : Number(value);
	return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
};

function normalizeProfile(value: unknown) {
	if (!value || typeof value !== "object") throw new Error("个人资料格式有误。");
	const input = value as Record<string, unknown>;
	const name = text(input.name);
	const bio = text(input.bio);
	const avatar = text(input.avatar);
	const avatarFrame = text(input.avatarFrame);
	const avatarFrameScale = number(input.avatarFrameScale, 1, 0.5, 1.8);
	const avatarFrameX = number(input.avatarFrameX, 0, -35, 35);
	const avatarFrameY = number(input.avatarFrameY, 0, -35, 35);
	const role = text(input.role);
	const skills = Array.isArray(input.skills) ? input.skills.map(String).map((item) => item.trim()).filter(Boolean).slice(0, 20) : [];
	const interests = Array.isArray(input.interests) ? input.interests.map(String).map((item) => item.trim()).filter(Boolean).slice(0, 20) : [];
	const links = Array.isArray(input.links) ? input.links.slice(0, 8).map((item) => {
		if (!item || typeof item !== "object") throw new Error("社交链接格式有误。");
		const link = item as Record<string, unknown>;
		const linkName = text(link.name);
		const url = text(link.url);
		const icon = text(link.icon, "material-symbols:link-rounded");
		if (!linkName || !/^https?:\/\//i.test(url)) throw new Error("社交链接必须包含名称和 http(s) 地址。");
		return { name: linkName.slice(0, 40), icon: icon.slice(0, 80), url: url.slice(0, 300) };
	}) : [];
	if (!name || name.length > 80) throw new Error("站主名称不能为空，且不能超过 80 个字符。");
	if (avatar && !/^(\/|https?:\/\/)/i.test(avatar)) throw new Error("头像需要填写站内路径或 http(s) 地址。");
	if (avatarFrame && !/^(\/|https?:\/\/)/i.test(avatarFrame)) throw new Error("头像框需要填写站内路径或 http(s) 地址。");
	return { name, bio: bio.slice(0, 300), avatar, avatarFrame, avatarFrameScale, avatarFrameX, avatarFrameY, role: role.slice(0, 120), skills, interests, links };
}

export const onRequestGet = async ({ request, env }: Context) => {
	if (!(await authenticate(request, env))) return unauthorized();
	try {
		const file = await readDataFile(env, "profile");
		return json({ profile: file ? normalizeProfile(JSON.parse(file.source)) : {}, sha: file?.sha || "" }, 200, corsHeaders);
	} catch (error) { return handleError(error); }
};

export const onRequestPost = async ({ request, env }: Context) => {
	if (!(await authenticate(request, env))) return unauthorized();
	try {
		const body = await request.json() as { profile?: unknown; sha?: unknown };
		if (body.sha !== undefined && typeof body.sha !== "string") throw new Error("配置版本格式有误，请刷新后重试。");
		const profile = normalizeProfile(body.profile);
		const result = await writeDataFile(env, "profile", `${JSON.stringify(profile, null, 2)}\n`, "更新个人资料", typeof body.sha === "string" ? body.sha : undefined);
		return json({ saved: true, profile, sha: result.content?.sha || "" }, 200, corsHeaders);
	} catch (error) { return handleError(error); }
};
