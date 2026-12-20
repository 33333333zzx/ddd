import {
	type ArchiveCommand,
	type ArchiveView,
	archiveCommands,
	archives,
	commandMenu,
	findArchive,
	terminalTiming,
} from "./about-command-registry";
import { playSiteBoot } from "./site-boot";

const sessionKey = "yyn:about-terminal:v2";
const tones = ["dim", "good", "code", "warn", "command"] as const;
type Tone = (typeof tones)[number];
type Entry =
	| { kind: "welcome" | "menu" }
	| { kind: "line"; text: string; tone: Tone };
type Session = {
	entries: Entry[];
	history: string[];
	read: ArchiveCommand[];
	last?: ArchiveView;
};
const menuKeys = [...commandMenu.map((item) => item.command), "secret"];

function isEntry(value: unknown): value is Entry {
	if (!value || typeof value !== "object" || !("kind" in value)) return false;
	return (
		value.kind === "welcome" ||
		value.kind === "menu" ||
		(value.kind === "line" &&
			"text" in value &&
			typeof value.text === "string" &&
			"tone" in value &&
			tones.some((tone) => tone === value.tone))
	);
}

function restore(): Session {
	try {
		const saved = JSON.parse(sessionStorage.getItem(sessionKey) || "null");
		if (
			saved &&
			Array.isArray(saved.entries) &&
			Array.isArray(saved.history) &&
			Array.isArray(saved.read)
		) {
			return {
				entries: saved.entries.filter(isEntry).slice(-360),
				history: saved.history
					.filter((entry: unknown) => typeof entry === "string")
					.slice(-80),
				read: archiveCommands.filter((command) => saved.read.includes(command)),
				last:
					saved.last === "all"
						? "all"
						: archiveCommands.find((command) => command === saved.last),
			};
		}
	} catch {
		/* Private browsing may disable storage. */
	}
	return { entries: [], history: [], read: [] };
}

function wait(ms: number, signal: AbortSignal): Promise<void> {
	if (!ms || signal.aborted) return Promise.resolve();
	return new Promise((resolve) => {
		const timer = window.setTimeout(done, ms);
		function done() {
			window.clearTimeout(timer);
			signal.removeEventListener("abort", done);
			resolve();
		}
		signal.addEventListener("abort", done, { once: true });
	});
}

function element<K extends keyof HTMLElementTagNameMap>(
	tag: K,
	text: string,
	className?: string,
) {
	const node = document.createElement(tag);
	node.textContent = text;
	if (className) node.className = className;
	return node;
}

function required<T extends Element = HTMLElement>(
	parent: ParentNode,
	selector: string,
): T {
	const node = parent.querySelector<T>(selector);
	if (!node) throw new Error(`About terminal is missing ${selector}`);
	return node;
}

export function mountAboutTerminal(root: HTMLElement): () => void {
	const lifetime = new AbortController();
	const { signal } = lifetime;
	const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const app = required(root, "[data-terminal-app]");
	const screen = required(root, "[data-boot]");
	const output = required(root, "[data-terminal-output]");
	const form = required<HTMLFormElement>(root, "[data-terminal-form]");
	const input = required<HTMLInputElement>(root, "[data-terminal-input]");
	const keys = required(root, "[data-terminal-keys]");
	const status = required(root, "[data-terminal-status]");
	const count = required(root, "[data-terminal-count]");
	const background = required(root, "[data-terminal-background]");
	const chrome = root.querySelectorAll<HTMLElement>("[data-terminal-chrome]");
	const layer = required(root, "[data-archive-layer]");
	const windowPanel = required(root, "[data-archive-window]");
	const body = required(root, "[data-archive-body]");
	const path = required(root, "[data-archive-path]");
	const reopen = required<HTMLButtonElement>(root, "[data-reopen]");
	const saved = restore();
	const read = new Set(saved.read);
	let entries = saved.entries;
	let history = saved.history;
	let historyIndex = history.length;
	let draft = "";
	let last = saved.last;
	let activeRun: AbortController | undefined;
	let boot: AbortController | undefined;
	let busy = false;
	let archiveClosingUntil = 0;

	function persist() {
		const session: Session = { entries, history, read: [...read], last };
		try {
			sessionStorage.setItem(sessionKey, JSON.stringify(session));
		} catch {
			/* Storage is optional. */
		}
	}
	function focusInput() {
		input.focus({ preventScroll: true });
	}
	function scrollOutput() {
		output.scrollTop = output.scrollHeight;
	}

	function updateRead() {
		count.textContent = `${read.size} / ${archiveCommands.length} 份档案已读`;
		output
			.querySelectorAll<HTMLButtonElement>("[data-command]")
			.forEach((button) => {
				const done = archiveCommands.some(
					(command) => command === button.dataset.command && read.has(command),
				);
				button.toggleAttribute("data-read", done);
				const mark = button.querySelector("[data-command-mark]");
				if (mark) mark.textContent = done ? "✓" : "›";
			});
	}

	function renderEntry(entry: Entry) {
		if (entry.kind === "line")
			return element(
				"div",
				entry.text,
				`about-log-line about-log-${entry.tone}`,
			);
		if (entry.kind === "welcome") {
			const welcome = element("div", "", "about-terminal-welcome");
			welcome.append(
				element("h1", "Hello, visitor."),
				element("p", "欢迎来到我的个人终端。"),
			);
			return welcome;
		}
		const menu = element("section", "", "about-command-menu");
		menu.append(element("h2", "指令菜单"));
		for (const item of commandMenu) {
			const button = element("button", "");
			button.type = "button";
			button.dataset.command = item.command;
			const mark = element("span", "›", "about-command-mark");
			mark.dataset.commandMark = "";
			mark.setAttribute("aria-hidden", "true");
			button.append(
				mark,
				element("code", item.command),
				element("span", item.label, "about-command-description"),
			);
			menu.append(button);
		}
		return menu;
	}
	function append(entry: Entry) {
		entries.push(entry);
		output.append(renderEntry(entry));
		if (entries.length > 360) {
			entries.shift();
			output.firstElementChild?.remove();
		}
		if (entry.kind === "menu") updateRead();
		scrollOutput();
	}
	function line(text: string, tone: Tone = "dim") {
		append({ kind: "line", text, tone });
	}
	function welcome() {
		output.replaceChildren();
		entries = [];
		append({ kind: "welcome" });
		line("[ OK ] Guest session initialized.", "good");
		line(
			`[ OK ] ${archiveCommands.length} public archive files mounted.`,
			"good",
		);
		append({ kind: "menu" });
		output.scrollTop = 0;
	}

	function setReading(reading: boolean) {
		if (!reading && root.hasAttribute("data-reading")) {
			archiveClosingUntil = performance.now() + motion;
		}
		if (!reading && layer.contains(document.activeElement)) focusInput();
		root.toggleAttribute("data-reading", reading);
		background.inert = reading;
		chrome.forEach((part) => {
			part.inert = reading;
		});
		layer.inert = !reading;
		layer.setAttribute("aria-hidden", String(!reading));
		reopen.hidden = reading || !last;
		input.placeholder = reading ? "输入 return 返回终端…" : "输入指令…";
		keys.textContent = reading
			? "return 返回终端 · Esc 关闭档案"
			: "Tab 补全 · ↑ ↓ 历史 · Ctrl+L 清屏";
	}
	function openArchive(view: ArchiveView) {
		last = view;
		path.textContent =
			view === "all" ? "~/archive/*" : `~/archive/${archives[view].file}`;
		body.replaceChildren();
		const commands = view === "all" ? archiveCommands : [view];
		for (const command of commands) {
			const template = root.querySelector<HTMLTemplateElement>(
				`template[data-file="${command}"]`,
			);
			if (!template) continue;
			const section = element("section", "", "about-file-section");
			section.append(template.content.cloneNode(true));
			body.append(section);
		}
		setReading(true);
		body.scrollTop = 0;
		if (document.activeElement !== input)
			windowPanel.focus({ preventScroll: true });
	}
	function setBusy(value: boolean) {
		busy = value;
		status.textContent = value ? "running…" : "ready";
	}

	async function run(raw: string) {
		const text = raw.trim().slice(0, 180);
		if (!text || signal.aborted) return;
		activeRun?.abort();
		const task = new AbortController();
		activeRun = task;
		const command = text.toLowerCase().replace(/^cat\s+/, "");
		const wasReading = root.hasAttribute("data-reading");
		const wasBusy = busy;
		input.value = "";
		history = [...history.slice(-79), text];
		historyIndex = history.length;
		draft = "";

		try {
			setReading(false);
			if (wasReading || command === "return") focusInput();
			if (command === "clear") {
				entries = [];
				output.replaceChildren();
				line("已清屏。输入 help 查看指令。");
				return;
			}
			if (wasBusy) line("[ SYS ] Previous command interrupted.");
			line(`guest@about:~ $ ${text}`, "command");

			if (command === "return") {
				line(
					wasReading
						? "[ OK ] Returned to terminal."
						: "[ INFO] 当前没有打开的档案。",
					"good",
				);
				return;
			}
			if (command === "help") {
				append({ kind: "menu" });
				return;
			}
			if (command === "ls") {
				for (const key of archiveCommands) {
					line(
						`${read.has(key) ? "[READ  ]" : "[UNREAD]"} ${archives[key].file}`,
					);
				}
				return;
			}
			if (command === "secret" || command === ".secret") {
				line(root.dataset.secret || "彩蛋已找到。", "good");
				return;
			}

			const view = command === "all" ? "all" : findArchive(command);
			if (!view) {
				line(`zsh: command not found: ${text}`, "warn");
				line("输入 help 查看可用指令。");
				return;
			}
			setBusy(true);
			// A replacement command waits for the outgoing archive to finish sliding out.
			await wait(
				Math.max(0, archiveClosingUntil - performance.now()),
				task.signal,
			);
			if (task.signal.aborted) return;

			const file = view === "all" ? "*" : archives[view].file;
			const steps =
				view === "all"
					? [
							"[ SYS ] Enumerating public archive files.",
							"[EXEC] Resolving all archive entries.",
							"[INFO] Assembling the full profile.",
						]
					: archives[view].steps;
			const cached =
				view === "all" ? read.size === archiveCommands.length : read.has(view);
			if (cached) line(`[CACHE] /archive/${file}`, "good");
			else {
				line(`[LOAD] Reading /archive/${file}`, "code");
				for (const [index, step] of steps.entries()) {
					await wait(
						reduced
							? 0
							: terminalTiming.logCadence[
									index % terminalTiming.logCadence.length
								],
						task.signal,
					);
					if (task.signal.aborted) return;
					line(step, index === 1 ? "code" : "dim");
				}
				line("[DONE] Archive successfully loaded.", "good");
			}
			if (view === "all") {
				for (const key of archiveCommands) read.add(key);
			} else read.add(view);
			updateRead();
			if (!cached && read.size === archiveCommands.length)
				line("全部档案已读完。试试 secret。", "good");
			openArchive(view);
		} finally {
			if (activeRun === task) {
				activeRun = undefined;
				setBusy(false);
				persist();
			}
		}
	}

	const motion = reduced ? 0 : terminalTiming.archiveMotion;
	const viewport = window.visualViewport;
	const navbar = document.getElementById("navbar");
	const shell = root.closest<HTMLElement>("#page-shell");
	const resizeViewport = () => {
		const navHeight = navbar?.offsetHeight ?? 64;
		const viewportTop = viewport?.offsetTop ?? 0;
		const viewportHeight = viewport?.height ?? window.innerHeight;
		const terminalTop = Math.max(navHeight, viewportTop);
		shell?.style.setProperty("--terminal-nav-height", `${navHeight}px`);
		root.style.setProperty(
			"--terminal-height",
			`${Math.max(0, viewportHeight + viewportTop - terminalTop)}px`,
		);
		root.style.setProperty("--terminal-top", `${terminalTop - navHeight}px`);
	};
	const navbarObserver = new ResizeObserver(resizeViewport);
	if (navbar) navbarObserver.observe(navbar);
	window.addEventListener("resize", resizeViewport, { signal });
	viewport?.addEventListener("resize", resizeViewport, { signal });
	viewport?.addEventListener("scroll", resizeViewport, { signal });
	resizeViewport();

	if (entries.length) {
		output.replaceChildren(...entries.map(renderEntry));
		scrollOutput();
	} else welcome();
	layer.hidden = false;
	setReading(false);
	updateRead();
	const startBoot = () => {
		boot?.abort();
		if (reduced) {
			screen.hidden = true;
			app.inert = false;
			return;
		}
		boot = new AbortController();
		app.inert = true;
		playSiteBoot(screen, boot.signal, () => {
			app.inert = false;
		});
	};
	startBoot();
	document.addEventListener("swup:link:self", startBoot, { signal });

	form.addEventListener(
		"submit",
		(event) => {
			event.preventDefault();
			if (app.inert) return;
			void run(input.value);
		},
		{ signal },
	);

	root.addEventListener(
		"click",
		(event) => {
			if (app.inert || !(event.target instanceof Element)) return;
			const button = event.target.closest<HTMLButtonElement>("button");
			if (!button) return;
			if (button.dataset.command) void run(button.dataset.command);
			if (button.hasAttribute("data-close-archive")) void run("return");
			if (button.hasAttribute("data-reopen") && last) void run(last);
			if (button.hasAttribute("data-terminal-reset")) {
				activeRun?.abort();
				activeRun = undefined;
				last = undefined;
				setReading(false);
				setBusy(false);
				read.clear();
				history = [];
				historyIndex = 0;
				draft = "";
				input.value = "";
				welcome();
				updateRead();
				persist();
			}
		},
		{ signal },
	);

	root.addEventListener(
		"keydown",
		(event) => {
			if (event.isComposing || app.inert) return;
			if (
				event.key === "Escape" &&
				(root.hasAttribute("data-reading") || busy)
			) {
				event.preventDefault();
				void run("return");
			} else if (event.ctrlKey && event.key.toLowerCase() === "l") {
				event.preventDefault();
				void run("clear");
				focusInput();
			}
		},
		{ signal },
	);

	input.addEventListener(
		"keydown",
		(event) => {
			if (event.isComposing) return;
			if (event.key === "ArrowUp" || event.key === "ArrowDown") {
				event.preventDefault();
				if (historyIndex === history.length) draft = input.value;
				const direction = event.key === "ArrowUp" ? -1 : 1;
				historyIndex = Math.min(
					history.length,
					Math.max(0, historyIndex + direction),
				);
				input.value = history[historyIndex] ?? draft;
				input.setSelectionRange(input.value.length, input.value.length);
			} else if (event.key === "Tab" && !event.shiftKey && input.value.trim()) {
				const fragment = input.value.trim().toLowerCase();
				const matches = menuKeys.filter((key) => key.startsWith(fragment));
				if (matches.length === 1 && matches[0] !== fragment) {
					event.preventDefault();
					input.value = matches[0];
				}
			}
		},
		{ signal },
	);

	window.addEventListener("pagehide", persist, { signal });
	return () => {
		if (signal.aborted) return;
		boot?.abort();
		activeRun?.abort();
		activeRun = undefined;
		persist();
		navbarObserver.disconnect();
		shell?.style.removeProperty("--terminal-nav-height");
		lifetime.abort();
	};
}
