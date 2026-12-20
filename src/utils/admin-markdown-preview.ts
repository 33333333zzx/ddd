import MarkdownIt from "markdown-it";

// Preview is local to the editor. Raw HTML stays text rather than running in the admin page.
const markdown = new MarkdownIt({ html: false, linkify: true });
const defaultLink = markdown.renderer.rules.link_open;
markdown.renderer.rules.link_open = (tokens, index, options, env, renderer) => {
	tokens[index].attrSet("target", "_blank");
	tokens[index].attrSet("rel", "noopener noreferrer");
	return defaultLink
		? defaultLink(tokens, index, options, env, renderer)
		: renderer.renderToken(tokens, index, options);
};

export function renderMarkdownPreview(source: string): { html: string; warnings: string[] } {
	const tokens = markdown.parse(source, {});
	const lines = source.split(/\r?\n/);
	const warnings: string[] = [];
	for (const token of tokens) {
		// Nested quotes/lists have their own prefixes; only diagnose top-level fences.
		if (token.type !== "fence" || token.level !== 0 || !token.map) continue;
		const [start, end] = token.map;
		const lastLine = lines[end - 1] || "";
		const closing = new RegExp(`^ {0,3}${token.markup[0]}{${token.markup.length},}\\s*$`);
		if (end <= start + 1 || !closing.test(lastLine)) {
			warnings.push(`第 ${start + 1} 行的代码块尚未闭合，请在末尾补上 ${token.markup}。`);
		}
	}
	return { html: markdown.renderer.render(tokens, markdown.options, {}), warnings };
}
