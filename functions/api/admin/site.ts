import { authenticate, corsHeaders, handleError, json, readDataFile, unauthorized, writeDataFile, type Context } from "./_shared";

const text = (value: unknown, fallback = "") => typeof value === "string" ? value.trim() : fallback;

function normalizeSite(value: unknown) {
	if (!value || typeof value !== "object") throw new Error("站点设置格式有误。");
	const input = value as Record<string, unknown>;
	const title = text(input.title, "yyn's Life").slice(0, 80);
	const favicon = text(input.favicon).slice(0, 500);
	if (!title) throw new Error("网站名称不能为空。");
	if (favicon && !/^(\/|https?:\/\/)/i.test(favicon)) throw new Error("网站图标需要填写站内路径或 http(s) 地址。");
	return { title, favicon };
}

export const onRequestGet = async ({ request, env }: Context) => {
	if (!(await authenticate(request, env))) return unauthorized();
	try {
		const file = await readDataFile(env, "site");
		return json({ site: normalizeSite(file ? JSON.parse(file.source) : {}), sha: file?.sha || "" }, 200, corsHeaders);
	} catch (error) { return handleError(error); }
};

export const onRequestPost = async ({ request, env }: Context) => {
	if (!(await authenticate(request, env))) return unauthorized();
	try {
		const body = await request.json() as { site?: unknown; sha?: unknown };
		if (body.sha !== undefined && typeof body.sha !== "string") throw new Error("配置版本格式有误，请刷新后重试。");
		const site = normalizeSite(body.site);
		const result = await writeDataFile(env, "site", `${JSON.stringify(site, null, 2)}\n`, "更新站点设置", typeof body.sha === "string" ? body.sha : undefined);
		return json({ saved: true, site, sha: result.content?.sha || "" }, 200, corsHeaders);
	} catch (error) { return handleError(error); }
};
