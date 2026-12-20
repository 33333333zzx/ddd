import { authenticate } from "../../admin/_shared";
import { databaseOrError, momentJson, momentSlug, ownerName, visitorCookie, visitorId, type MomentContext } from "../_shared";

type LikeRow = { voter_id: string; name: string };
type ProfileRow = { name: string };

async function listLikes(context: MomentContext, slug: string, currentId: string | null) {
	const db = databaseOrError(context.env)!;
	const { results } = await db.prepare("SELECT voter_id, name FROM moment_likes WHERE slug = ? ORDER BY created_at LIMIT 100").bind(slug).all<LikeRow>();
	const total = await db.prepare("SELECT COUNT(*) AS count FROM moment_likes WHERE slug = ?").bind(slug).first<{ count: number }>();
	const ownLike = currentId ? await db.prepare("SELECT voter_id FROM moment_likes WHERE slug = ? AND voter_id = ?").bind(slug, currentId).first<LikeRow>() : null;
	return { names: results.map((row) => row.name), count: total?.count || 0, liked: !!ownLike };
}

export const onRequestGet = async (context: MomentContext) => {
	const slug = momentSlug(context.params.slug);
	if (!slug) return momentJson({ error: "动态不存在。" }, 400);
	if (!databaseOrError(context.env)) return momentJson({ error: "点赞服务尚未配置。" }, 503);
	try {
		const owner = await authenticate(context.request, context.env);
		return momentJson(await listLikes(context, slug, owner ? "owner" : visitorId(context.request)));
	} catch {
		return momentJson({ error: "点赞加载失败。" }, 500);
	}
};

export const onRequestPost = async (context: MomentContext) => {
	const slug = momentSlug(context.params.slug);
	if (!slug) return momentJson({ error: "动态不存在。" }, 400);
	const db = databaseOrError(context.env);
	if (!db) return momentJson({ error: "点赞服务尚未配置。" }, 503);
	const origin = context.request.headers.get("origin");
	if (origin !== new URL(context.request.url).origin) return momentJson({ error: "请求来源无效。" }, 403);
	try {
		const owner = await authenticate(context.request, context.env);
		let id = owner ? "owner" : visitorId(context.request);
		let setCookie = "";
		let name = ownerName;
		if (!owner) {
			const profile = id ? await db.prepare("SELECT name FROM moment_visitors WHERE id = ?").bind(id).first<ProfileRow>() : null;
			if (profile) name = profile.name;
			else {
				const body = await context.request.json() as { name?: unknown; email?: unknown };
				name = typeof body.name === "string" ? body.name.trim() : "";
				const email = typeof body.email === "string" ? body.email.trim() : "";
				if (!name || name.length > 24 || name.toLocaleLowerCase() === ownerName.toLocaleLowerCase() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
					return momentJson({ error: "请输入昵称和有效邮箱；站长昵称仅供站长使用。", identityRequired: true }, 428);
				}
				id = crypto.randomUUID();
				await db.prepare("INSERT INTO moment_visitors (id, name, created_at) VALUES (?, ?, ?)").bind(id, name, Date.now()).run();
				setCookie = visitorCookie(context.request, id);
			}
		}
		const current = await db.prepare("SELECT voter_id FROM moment_likes WHERE slug = ? AND voter_id = ?").bind(slug, id).first<{ voter_id: string }>();
		if (current) await db.prepare("DELETE FROM moment_likes WHERE slug = ? AND voter_id = ?").bind(slug, id).run();
		else await db.prepare("INSERT OR IGNORE INTO moment_likes (slug, voter_id, name, created_at) VALUES (?, ?, ?, ?)").bind(slug, id, name, Date.now()).run();
		return momentJson(await listLikes(context, slug, id), 200, setCookie ? { "set-cookie": setCookie } : {});
	} catch {
		return momentJson({ error: "点赞操作失败。" }, 500);
	}
};
