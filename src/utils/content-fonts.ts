// Stable identifiers shared by Markdown metadata, the admin API and the editor.
// Font names never come from arbitrary CSS or remote font URLs.
export const CONTENT_FONT_IDS = ["default", "sans", "stkaiti", "wenkai", "mashanzheng", "longcang"] as const;
export type ContentFont = (typeof CONTENT_FONT_IDS)[number];
export type SiteFont = Exclude<ContentFont, "default">;
export const DEFAULT_SITE_FONT: SiteFont = "stkaiti";

export const CONTENT_FONT_OPTIONS: ReadonlyArray<{ value: ContentFont; label: string }> = [
  { value: "default", label: "跟随主题" },
  { value: "sans", label: "思源黑体 · 清晰" },
  { value: "stkaiti", label: "华文楷体 · 书写" },
  { value: "wenkai", label: "霞鹜文楷 · 温柔" },
  { value: "mashanzheng", label: "马善政楷书 · 毛笔" },
  { value: "longcang", label: "龙藏手书 · 行草" },
];

export const SITE_FONT_OPTIONS = CONTENT_FONT_OPTIONS.filter((font): font is { value: SiteFont; label: string } => font.value !== "default");

export function isSiteFont(value: unknown): value is SiteFont {
  return value !== "default" && isContentFont(value);
}

export function normalizeSiteFont(value: unknown): SiteFont {
  return isSiteFont(value) ? value : DEFAULT_SITE_FONT;
}

export function isContentFont(value: unknown): value is ContentFont {
  return typeof value === "string" && CONTENT_FONT_IDS.some((id) => id === value);
}

export function normalizeContentFont(value: unknown): ContentFont {
  return isContentFont(value) ? value : "default";
}
