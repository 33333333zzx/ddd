let dispose: (() => void) | undefined;
let mountedHost: HTMLElement | null = null;

async function mountAboutOcean() {
	const host = document.querySelector<HTMLElement>("#about-ocean-host");
	if (host === mountedHost) return;
	dispose?.();
	dispose = undefined;
	mountedHost = host;
	if (!host) return;

	const template = document.querySelector<HTMLTemplateElement>("#about-ocean-template");
	if (!template) return;
	const shadow = host.attachShadow({ mode: "open" });
	shadow.append(template.content.cloneNode(true));
	const { mountOcean } = await import("./about-ocean");
	if (!host.isConnected) return;
	dispose = mountOcean(shadow, JSON.parse(host.dataset.config ?? "{}"));
}

mountAboutOcean();
document.addEventListener("astro:after-swap", mountAboutOcean);
document.addEventListener("astro:page-load", mountAboutOcean);
