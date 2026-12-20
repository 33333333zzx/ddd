import { authenticate } from "../../admin/_shared";
import { databaseOrError, momentJson, momentSlug, type MomentContext } from "../_shared";

type OwnerRow = { comment_id: string };

export const onRequestGet = async (context: MomentContext) => {
	const slug = momentSlug(context.params.slug);
	if (!slug) return momentJson({ error: "动态不存在。" }, 400);
	const db = databaseOrError(context.env);
	if (!db) return momentJson({ error: "评论身份服务尚未配置。" }, 503);
	try {
		const { results } = await db.prepare("SELECT comment_id FROM moment_owner_comments WHERE slug = ? AND comment_id IS NOT NULL").bind(slug).all<OwnerRow>();
		return momentJson({ ids: results.map((row) => row.comment_id) });
	} catch {
		return momentJson({ error: "站长身份读取失败。" }, 500);
	}
};

export const onRequestPost = async (context: MomentContext) => {
	const slug = momentSlug(context.params.slug);
	if (!slug) return momentJson({ error: "动态不存在。" }, 400);
	const db = databaseOrError(context.env);
	if (!db) return momentJson({ error: "评论身份服务尚未配置。" }, 503);
	const user = await authenticate(context.request, context.env);
	if (!user) return momentJson({ error: "请先登录博客后台。" }, 401);
	if (context.request.headers.get("origin") !== new URL(context.request.url).origin) return momentJson({ error: "请求来源无效。" }, 403);
	try {
		const body = await context.request.json() as { action?: string; token?: string; commentId?: string };
		if (body.action === "issue") {
			if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) return momentJson({ error: "请先在后台环境变量中配置有效的 ADMIN_EMAIL。" }, 400);
			const token = crypto.randomUUID();
			await db.prepare("INSERT INTO moment_owner_comments (token, slug, created_at) VALUES (?, ?, ?)").bind(token, slug, Date.now()).run();
			return momentJson({ token, email: user.email });
		}
		if (body.action === "claim" && /^[a-f0-9-]{36}$/i.test(body.token || "") && /^[\w-]{1,120}$/.test(body.commentId || "")) {
			const result = await db.prepare("UPDATE moment_owner_comments SET comment_id = ? WHERE token = ? AND slug = ? AND comment_id IS NULL AND created_at > ?").bind(body.commentId, body.token, slug, Date.now() - 24 * 60 * 60 * 1000).run() as { meta?: { changes?: number } };
			return momentJson({ claimed: (result.meta?.changes || 0) > 0 });
		}
		if (body.action === "adopt" && /^[\w-]{1,120}$/.test(body.commentId || "")) {
			const result = await db.prepare("INSERT OR IGNORE INTO moment_owner_comments (token, slug, comment_id, created_at) VALUES (?, ?, ?, ?)").bind(crypto.randomUUID(), slug, body.commentId, Date.now()).run() as { meta?: { changes?: number } };
			return momentJson({ claimed: (result.meta?.changes || 0) > 0 });
		}
		return momentJson({ error: "无效的站长回复操作。" }, 400);
	} catch {
		return momentJson({ error: "站长回复认证失败。" }, 500);
	}
};
