const TAU = Math.PI * 2;
const CURTAIN_DURATION = 2200;
const LIGHTING_DURATION = 2200;
const STAR_DURATION = 500;
const STAR_START = CURTAIN_DURATION + LIGHTING_DURATION;
const INTRO_DURATION = STAR_START + STAR_DURATION;
const RIBBON_CYCLE_DURATION = 4350;
const RIBBON_SAMPLES = 240;
const REVEAL_DURATION = 930;
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (value: number) => {
	const t = clamp(value);
	return t * t * (3 - 2 * t);
};

function randomGenerator(seed: number) {
	return () => {
		seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
		return seed / 4294967296;
	};
}

function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
	ctx.save();
	ctx.translate(x, y);
	ctx.shadowColor = "#ffd78c";
	ctx.shadowBlur = radius * 1.8;
	ctx.fillStyle = "#ffdf9b";
	ctx.beginPath();
	for (let i = 0; i < 10; i++) {
		const angle = -Math.PI / 2 + i * Math.PI / 5;
		const length = i % 2 ? radius * .43 : radius;
		ctx.lineTo(Math.cos(angle) * length, Math.sin(angle) * length);
	}
	ctx.closePath();
	ctx.fill();
	ctx.restore();
}

function createScene(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, reducedMotion: boolean) {
	const random = randomGenerator(119);
	const theme = getComputedStyle(canvas);
	const skyCore = theme.getPropertyValue("--about-stage-core").trim() || "#28536d";
	const skyMiddle = theme.getPropertyValue("--about-stage-middle").trim() || "#102f45";
	const skyEdge = theme.getPropertyValue("--about-stage-edge").trim() || "#071623";
	const compact = canvas.clientWidth < 650;
	const branches = Array.from({ length: compact ? 1250 : 2250 }, () => {
		const level = Math.pow(random(), 1.45);
		const spread = (1 - level) * (.78 + .22 * Math.sin(level * TAU * 10 + 2));
		return {
			x: Math.cos(random() * TAU) * Math.sqrt(random()) * spread,
			level,
			offset: (random() - .5) * .035,
			radius: .45 + random() * 1.4,
			tone: random(),
		};
	});
	const snow = Array.from({ length: compact ? 95 : 170 }, () => ({
		x: random(),
		y: random(),
		size: .45 + random() * 1.75,
		speed: .018 + random() * .052,
		phase: random() * TAU,
	}));
	const sky = document.createElement("canvas");
	const backdrop = sky.getContext("2d")!;
	let width = 0;
	let height = 0;
	let scale = 1;
	let center = 0;
	let base = 0;
	let treeHeight = 0;
	let treeWidth = 0;
	let ribbonCached = false;
	const ribbonDistance: number[] = [];

	function resize() {
		width = canvas.clientWidth;
		height = canvas.clientHeight;
		scale = Math.min(window.devicePixelRatio || 1, 1.5);
		canvas.width = sky.width = Math.round(width * scale);
		canvas.height = sky.height = Math.round(height * scale);
		center = width / 2;
		base = Math.min(height * .81, height - 76);
		treeHeight = Math.min(height * .65, width * 1.02, Math.max(80, base - 62), 640);
		treeWidth = treeHeight * .38;
		ribbonCached = false;
		ribbonDistance[0] = 0;
		let previous = ribbonPoint(0);
		for (let i = 1; i <= RIBBON_SAMPLES; i++) {
			const point = ribbonPoint(i / RIBBON_SAMPLES);
			ribbonDistance[i] = ribbonDistance[i - 1] + Math.hypot(point.x - previous.x, point.y - previous.y);
			previous = point;
		}
		ctx.setTransform(scale, 0, 0, scale, 0, 0);
		backdrop.setTransform(scale, 0, 0, scale, 0, 0);

		const light = backdrop.createRadialGradient(center, base - treeHeight * .47, 0,
			center, base - treeHeight * .47, Math.max(width * .56, height * .62));
		light.addColorStop(0, skyCore);
		light.addColorStop(.54, skyMiddle);
		light.addColorStop(1, skyEdge);
		backdrop.fillStyle = light;
		backdrop.fillRect(0, 0, width, height);

		backdrop.save();
		backdrop.translate(center, base + treeHeight * .035);
		backdrop.scale(1, .19);
		const floor = backdrop.createRadialGradient(0, 0, 0, 0, 0, treeWidth * 1.6);
		floor.addColorStop(0, "#a6d6ff4d");
		floor.addColorStop(.5, "#548cd531");
		floor.addColorStop(1, "#538cd500");
		backdrop.fillStyle = floor;
		backdrop.fillRect(-treeWidth * 1.6, -treeWidth * 1.6, treeWidth * 3.2, treeWidth * 3.2);
		backdrop.restore();
	}

	function ribbonPoint(progress: number) {
		const angle = progress * TAU * 4.8 + .31;
		const radius = (1 - progress) * treeWidth * 1.13;
		return {
			x: center + Math.cos(angle) * radius,
			y: base - progress * treeHeight + Math.sin(angle) * radius * .125,
		};
	}

	function ribbonProgress(fraction: number) {
		// The wider turns near the base use more of the ribbon's total length.
		const distance = clamp(fraction) * ribbonDistance[RIBBON_SAMPLES];
		let low = 0;
		let high = RIBBON_SAMPLES;
		while (high - low > 1) {
			const mid = (low + high) >>> 1;
			if (ribbonDistance[mid] < distance) low = mid;
			else high = mid;
		}
		const position = (distance - ribbonDistance[low]) / (ribbonDistance[high] - ribbonDistance[low]);
		return (low + position) / RIBBON_SAMPLES;
	}

	function traceRibbon(target: CanvasRenderingContext2D, start: number, end: number) {
		target.beginPath();
		const steps = Math.max(2, Math.ceil((end - start) * 186));
		for (let i = 0; i <= steps; i++) {
			const point = ribbonPoint(start + (end - start) * i / steps);
			target.lineTo(point.x, point.y);
		}
		target.stroke();
	}

	function drawRibbonBase(target: CanvasRenderingContext2D, sweep: number, size: number) {
		target.save();
		target.globalAlpha = .66;
		target.strokeStyle = "#9bccff";
		target.lineWidth = size * 1.8;
		target.shadowColor = "#87bcff";
		target.shadowBlur = 14 * size;
		traceRibbon(target, 0, sweep);
		target.restore();
	}

	function drawRibbonHighlight(start: number, tipProgress: number, brightness: number, size: number) {
		if (brightness <= 0) return;
		ctx.strokeStyle = "#eaf9ff";
		ctx.lineWidth = size * 2.8;
		ctx.lineCap = "round";
		ctx.shadowBlur = 0;
		const length = tipProgress - start;
		for (let segment = 0; segment < 4; segment++) {
			ctx.globalAlpha = brightness * (segment + 1) / 4;
			traceRibbon(ctx, start + length * segment / 4, start + length * (segment + 1) / 4);
		}
		const tip = ribbonPoint(tipProgress);
		ctx.fillStyle = "#f7fcff";
		ctx.shadowBlur = 20 * size;
		ctx.beginPath();
		ctx.arc(tip.x, tip.y, 3.8 * size, 0, TAU);
		ctx.fill();
	}

	function render(time: number) {
		const sweep = clamp((time - CURTAIN_DURATION) / LIGHTING_DURATION);
		const branchSize = Math.max(.65, treeHeight / 545);
		if (sweep === 1 && !ribbonCached) {
			drawRibbonBase(backdrop, sweep, branchSize);
			ribbonCached = true;
		}
		ctx.globalAlpha = 1;
		ctx.drawImage(sky, 0, 0, width, height);
		ctx.fillStyle = "#d4e8ff";
		for (const flake of snow) {
			const x = flake.x * width + 13 * Math.sin(time * .0007 + flake.phase);
			const y = ((flake.y + time * flake.speed / 1000) % 1) * height;
			ctx.globalAlpha = .25 + .24 * Math.sin(time * .001 + flake.phase);
			ctx.fillRect(x, y, flake.size, flake.size);
		}

		const reveal = ease((time - CURTAIN_DURATION) / 400);
		const drift = time * .0024;
		for (const point of branches) {
			const lit = ease((sweep - point.level) * 16 + .25);
			const phase = point.tone * 43 + point.level * 17;
			const pulse = Math.sin(phase + drift * (1 + point.tone));
			const sway = Math.sin(drift - point.level * 8);
			const x = center + treeWidth * point.x + branchSize * (sway * 3 + pulse * 3);
			const y = base - treeHeight * (point.level + point.offset) +
				Math.cos(phase + drift * 1.2) * 2.5 * branchSize;
			const size = (point.radius + lit * (.62 + pulse * .36)) * branchSize;
			ctx.globalAlpha = reveal * (.08 + point.tone * .08 + lit * (.56 + pulse * .22));
			ctx.fillStyle = point.tone > .94 ? "#ffe3ae" : lit > .4 ? "#d5f0ff" : "#7ca8d0";
			ctx.fillRect(x, y, size, size);
		}

		if (sweep > 0) {
			if (!ribbonCached) drawRibbonBase(ctx, sweep, branchSize);
			ctx.save();
			ctx.shadowColor = "#87bcff";
			const afterLighting = Math.max(0, time - STAR_START);
			const handoff = reducedMotion ? 0 : ease(afterLighting / STAR_DURATION);
			drawRibbonHighlight(Math.max(0, sweep - .21), sweep, 1 - handoff, branchSize);
			if (handoff > 0) {
				const travel = (afterLighting % RIBBON_CYCLE_DURATION) / RIBBON_CYCLE_DURATION;
				const brightness = ease(travel * 11) * ease((1 - travel) * 10);
				drawRibbonHighlight(ribbonProgress(travel - .13), ribbonProgress(travel), handoff * brightness, branchSize);
			}
			ctx.restore();
		}

		const glow = ease((time - STAR_START) / STAR_DURATION);
		if (glow > 0) {
			ctx.globalAlpha = glow;
			drawStar(ctx, center, base - treeHeight - 8 * branchSize, 15 * branchSize);
		}
		ctx.globalAlpha = 1;
	}

	return { resize, render };
}

export function playAboutOpening(dialog: HTMLDialogElement): (() => void) | undefined {
	if (typeof dialog.showModal !== "function") return;

	const canvas = dialog.querySelector("canvas");
	const context = canvas?.getContext("2d", { alpha: false });
	const skip = dialog.querySelector<HTMLButtonElement>("[data-opening-skip]");
	const enter = dialog.querySelector<HTMLButtonElement>("[data-opening-enter]");
	const wash = dialog.querySelector<HTMLElement>("[data-opening-wash]");
	const profile = dialog.closest("main")?.querySelector<HTMLElement>(".about-page");
	if (!canvas || !context || !skip || !enter || !wash) return;

	const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const controller = new AbortController();
	const { signal } = controller;
	const previousFocus = document.activeElement;
	let frame = 0;
	const exitAnimations: Animation[] = [];
	let finishing = false;
	let elapsed = reducedMotion ? INTRO_DURATION : 0;

	dialog.dataset.phase = reducedMotion ? "ready" : "opening";
	skip.hidden = reducedMotion;
	enter.hidden = !reducedMotion;
	dialog.showModal();
	const scene = createScene(canvas, context, reducedMotion);
	function redraw() {
		scene.resize();
		scene.render(elapsed);
	}
	redraw();
	const observer = new ResizeObserver(redraw);
	observer.observe(canvas);

	function dispose() {
		controller.abort();
		observer.disconnect();
		cancelAnimationFrame(frame);
		exitAnimations.forEach(animation => animation.cancel());
		if (dialog.open) dialog.close();
	}

	function closeOpening() {
		dispose();
		if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
			previousFocus.focus({ preventScroll: true });
		}
	}

	const finish = (revealProfile: boolean) => {
		if (finishing) return;
		finishing = true;
		cancelAnimationFrame(frame);
		if (reducedMotion) {
			closeOpening();
			return;
		}
		const duration = revealProfile ? REVEAL_DURATION : 300;
		const fade = dialog.animate([
			{ opacity: 1 },
			{ opacity: 1, offset: revealProfile ? .32 : 0 },
			{ opacity: 0 },
		], {
			duration,
			easing: "ease-in-out",
			fill: "forwards",
		});
		exitAnimations.push(fade);
		if (revealProfile) {
			exitAnimations.push(wash.animate([{ opacity: 0 }, { opacity: .92 }], {
				duration: duration * .62,
				easing: "ease-in-out",
				fill: "forwards",
			}));
			profile?.querySelectorAll("[data-about-reveal]").forEach((element, index) => {
				exitAnimations.push(element.animate([
					{ opacity: 0, translate: "0 16px" },
					{ opacity: 1, translate: "0 0" },
				], {
					duration: 410,
					delay: 340 + index * 62,
					easing: "cubic-bezier(.22,1,.36,1)",
					fill: "backwards",
				}));
			});
		}
		void fade.finished.then(closeOpening, () => { /* The dialog may leave the DOM during its fade. */ });
	};

	skip.addEventListener("click", () => finish(false), { signal });
	enter.addEventListener("click", () => finish(true), { signal });
	dialog.addEventListener("cancel", event => {
		event.preventDefault();
		finish(false);
	}, { signal });

	const start = performance.now();
	const tick = (now: number) => {
		const ready = dialog.dataset.phase === "ready";
		elapsed = now - start;
		if (elapsed >= CURTAIN_DURATION && dialog.dataset.phase === "opening") {
			dialog.dataset.phase = "lighting";
		}
		scene.render(elapsed);
		if (!ready && elapsed >= INTRO_DURATION) {
			dialog.dataset.phase = "ready";
			enter.hidden = false;
			enter.focus({ preventScroll: true });
			skip.hidden = true;
		}
		frame = requestAnimationFrame(tick);
	};
	if (!reducedMotion) frame = requestAnimationFrame(tick);
	return dispose;
}
