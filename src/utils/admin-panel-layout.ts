type Panel = "rail" | "sidebar" | "composer";
type Sizes = Record<Panel, number>;

const defaults: Sizes = { rail: 72, sidebar: 288, composer: 50 };
const storageKey = "blog-admin-panel-layout-v1";
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const isPanel = (value: string | undefined): value is Panel => value === "rail" || value === "sidebar" || value === "composer";

/** Resize only the layout: changing views or dragging never rebuilds the form. */
export function createAdminPanelLayout(root: HTMLElement) {
	const sizes = { ...defaults };
	let drag: { panel: Panel; pointer: number; startX: number; initial: number; handle: HTMLElement } | undefined;
	try {
		const saved: unknown = JSON.parse(localStorage.getItem(storageKey) || "null");
		if (saved && typeof saved === "object") {
			for (const key of Object.keys(defaults) as Panel[]) {
				const value = (saved as Partial<Sizes>)[key];
				if (typeof value === "number" && Number.isFinite(value)) sizes[key] = value;
			}
		}
	} catch { /* Storage can be disabled; resizing still works for this session. */ }

	const bounds = (panel: Panel): [number, number] => {
		if (panel === "rail") return [56, 112];
		if (panel === "composer") return [25, 75];
		const width = root.querySelector<HTMLElement>(".admin-workspace")?.clientWidth || 1000;
		return [160, Math.max(160, Math.min(480, width - clamp(sizes.rail, 56, 112) - 16 - 320))];
	};
	const apply = () => {
		const workspace = root.querySelector<HTMLElement>(".admin-workspace");
		if (!workspace) return;
		workspace.style.setProperty("--admin-rail-width", `${clamp(sizes.rail, ...bounds("rail"))}px`);
		workspace.style.setProperty("--admin-sidebar-width", `${clamp(sizes.sidebar, ...bounds("sidebar"))}px`);
		const composer = root.querySelector<HTMLElement>("[data-composer]");
		const share = clamp(sizes.composer, ...bounds("composer"));
		composer?.style.setProperty("--admin-source-share", `${share}fr`);
		composer?.style.setProperty("--admin-preview-share", `${100 - share}fr`);
		for (const handle of root.querySelectorAll<HTMLElement>("[data-resize-panel]")) {
			const panel = handle.dataset.resizePanel;
			if (!isPanel(panel)) continue;
			const [min, max] = bounds(panel);
			const value = Math.round(clamp(sizes[panel], min, max));
			handle.setAttribute("aria-valuemin", String(min));
			handle.setAttribute("aria-valuemax", String(max));
			handle.setAttribute("aria-valuenow", String(value));
			handle.setAttribute("aria-valuetext", panel === "composer" ? `编辑区占 ${value}%` : `${value} 像素`);
		}
	};
	const persist = () => {
		try { localStorage.setItem(storageKey, JSON.stringify(sizes)); } catch { /* Optional preference. */ }
	};
	const finish = () => {
		const active = drag;
		drag = undefined;
		root.classList.remove("is-resizing-panels");
		if (active?.handle.hasPointerCapture(active.pointer)) active.handle.releasePointerCapture(active.pointer);
	};
	const getHandle = (event: Event) => event.target instanceof Element
		? event.target.closest<HTMLElement>("[data-resize-panel]") : null;
	const pointerDown = (event: PointerEvent) => {
		const handle = getHandle(event);
		const panel = handle?.dataset.resizePanel;
		if (!handle || !isPanel(panel) || !event.isPrimary || event.button !== 0 || !handle.getClientRects().length) return;
		event.preventDefault();
		sizes[panel] = clamp(sizes[panel], ...bounds(panel));
		drag = { panel, pointer: event.pointerId, startX: event.clientX, initial: sizes[panel], handle };
		handle.focus({ preventScroll: true });
		handle.setPointerCapture(event.pointerId);
		root.classList.add("is-resizing-panels");
	};
	const pointerMove = (event: PointerEvent) => {
		if (!drag || event.pointerId !== drag.pointer) return;
		const width = root.querySelector<HTMLElement>("[data-composer]")?.clientWidth || 1;
		const delta = (event.clientX - drag.startX) * (drag.panel === "composer" ? 100 / Math.max(1, width - 12) : 1);
		sizes[drag.panel] = clamp(drag.initial + delta, ...bounds(drag.panel));
		apply();
	};
	const pointerUp = (event: PointerEvent) => {
		if (!drag || event.pointerId !== drag.pointer) return;
		finish();
		persist();
	};
	const keyDown = (event: KeyboardEvent) => {
		const handle = getHandle(event);
		const panel = handle?.dataset.resizePanel;
		if (!isPanel(panel)) return;
		const [min, max] = bounds(panel);
		const step = panel === "composer" ? 2 : 16;
		const current = clamp(sizes[panel], min, max);
		if (event.key === "ArrowLeft") sizes[panel] = clamp(current - step, min, max);
		else if (event.key === "ArrowRight") sizes[panel] = clamp(current + step, min, max);
		else if (event.key === "Home") sizes[panel] = min;
		else if (event.key === "End") sizes[panel] = max;
		else return;
		event.preventDefault();
		apply();
		persist();
	};
	const reset = (event: MouseEvent) => {
		const panel = getHandle(event)?.dataset.resizePanel;
		if (!isPanel(panel)) return;
		sizes[panel] = defaults[panel];
		apply();
		persist();
	};
	const observer = new ResizeObserver(apply);
	root.addEventListener("pointerdown", pointerDown);
	root.addEventListener("pointermove", pointerMove);
	root.addEventListener("pointerup", pointerUp);
	root.addEventListener("pointercancel", pointerUp);
	root.addEventListener("lostpointercapture", pointerUp);
	root.addEventListener("keydown", keyDown);
	root.addEventListener("dblclick", reset);

	return {
		refresh() {
			finish();
			observer.disconnect();
			for (const element of root.querySelectorAll<HTMLElement>(".admin-workspace, [data-composer]")) observer.observe(element);
			apply();
		},
		destroy() {
			finish();
			observer.disconnect();
			root.removeEventListener("pointerdown", pointerDown);
			root.removeEventListener("pointermove", pointerMove);
			root.removeEventListener("pointerup", pointerUp);
			root.removeEventListener("pointercancel", pointerUp);
			root.removeEventListener("lostpointercapture", pointerUp);
			root.removeEventListener("keydown", keyDown);
			root.removeEventListener("dblclick", reset);
		},
	};
}
