import { DEFAULT_SITE_FONT, isSiteFont, normalizeSiteFont } from "../../../src/utils/content-fonts";
import { authenticate, corsHeaders, handleError, json, readDataFile, unauthorized, writeDataFile, type Context } from "./_shared";

export const onRequestGet = async ({ request, env }: Context) => {
  if (!(await authenticate(request, env))) return unauthorized();
  try {
    const file = await readDataFile(env, "appearance");
    const config = file ? JSON.parse(file.source) : { font: DEFAULT_SITE_FONT };
    return json({ font: normalizeSiteFont(config?.font), sha: file?.sha || "" }, 200, corsHeaders);
  } catch (error) {
    return handleError(error);
  }
};

export const onRequestPost = async ({ request, env }: Context) => {
  if (!(await authenticate(request, env))) return unauthorized();
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || !("font" in body) || !isSiteFont(body.font)) {
      return json({ error: "请选择支持的全站字体。" }, 400, corsHeaders);
    }
    if ("sha" in body && typeof body.sha !== "string") return json({ error: "配置版本格式有误，请刷新后重试。" }, 400, corsHeaders);
    const source = `${JSON.stringify({ font: body.font }, null, 2)}\n`;
    const result = await writeDataFile(env, "appearance", source, "更新全站字体", "sha" in body ? String(body.sha) : undefined);
    return json({ saved: true, font: body.font, sha: result.content?.sha || "" }, 200, corsHeaders);
  } catch (error) {
    return handleError(error);
  }
};
