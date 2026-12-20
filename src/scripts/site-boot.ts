export const bootTiming = { duration: 3000, fade: 320 } as const;

const aboutStages = [
	["INITIALIZING", "正在初始化工作台…"],
	["LOADING ARCHIVE", "正在挂载公开档案…"],
	["PREPARING SESSION", "正在准备访客会话…"],
	["SYSTEM READY", "启动完成。"],
] as const;

export function playSiteBoot(
	screen: HTMLElement,
	signal: AbortSignal,
	onReady?: () => void,
): void {
	const stage = screen.querySelector("[data-boot-stage]");
	const percent = screen.querySelector("[data-boot-percent]");
	const progress = screen.querySelector<HTMLElement>("[data-boot-progress]");
	const log = screen.querySelector("[data-boot-log]");
	if (!stage || !percent || !progress || !log || signal.aborted) return;

	let frame = 0;
	let fadeTimer: number | undefined;
	let start: number | undefined;
	let lastStage = -1;
	let lastPercent = -1;

	function cleanup() {
		cancelAnimationFrame(frame);
		window.clearTimeout(fadeTimer);
		screen.hidden = true;
		signal.removeEventListener("abort", cleanup);
	}

	screen.hidden = false;
	delete screen.dataset.finished;
	screen.removeAttribute("aria-hidden");

	const update = (fraction: number) => {
		const count = Math.floor(fraction * 100);
		const stageIndex = count >= 100 ? 3 : count >= 57 ? 2 : count >= 22 ? 1 : 0;
		if (stageIndex !== lastStage) {
			[stage.textContent, log.textContent] = aboutStages[stageIndex];
			lastStage = stageIndex;
		}
		if (count !== lastPercent) {
			percent.textContent = `${String(count).padStart(2, "0")}%`;
			progress.setAttribute("aria-valuenow", String(count));
			lastPercent = count;
		}
		progress.style.setProperty("--boot-progress", `${fraction * 100}%`);
		progress.style.setProperty("--boot-fraction", String(fraction));
	};

	const tick = (now: number) => {
		start ??= now;
		const fraction = Math.min(1, (now - start) / bootTiming.duration);
		update(fraction);
		if (fraction < 1) {
			frame = requestAnimationFrame(tick);
			return;
		}
		screen.dataset.finished = "";
		screen.setAttribute("aria-hidden", "true");
		onReady?.();
		fadeTimer = window.setTimeout(cleanup, bootTiming.fade);
	};
	signal.addEventListener("abort", cleanup, { once: true });
	update(0);
	frame = requestAnimationFrame(tick);
}
