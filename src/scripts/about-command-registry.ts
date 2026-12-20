export const terminalTiming = {
	archiveMotion: 270,
	logCadence: [85, 135, 70],
} as const;

export const archives = {
	whoami: {
		file: "identity.json",
		label: "身份与个人简介",
		title: "身份档案",
		steps: [
			"[AUTH] Guest access to public profile granted.",
			"[EXEC] Resolving profile metadata.",
			"[INFO] Checking identity fields.",
		],
	},
	skills: {
		file: "skills.ts",
		label: "技术栈与能力",
		title: "技术栈",
		steps: [
			"[SYS ] Indexing language runtimes.",
			"[EXEC] Mapping tools and frameworks.",
			"[INFO] Skill manifest assembled.",
		],
	},
	honors: {
		file: "honors.md",
		label: "个人荣誉与竞赛",
		title: "个人荣誉",
		steps: [
			"[SYS ] Opening published honors archive.",
			"[EXEC] Sorting awards by date.",
			"[INFO] Reading competition and scholarship records.",
		],
	},
	timeline: {
		file: "timeline.log",
		label: "成长经历与时间线",
		title: "成长时间线",
		steps: [
			"[SYS ] Opening public event stream.",
			"[EXEC] Sorting milestones by date.",
			"[INFO] Indexing public blog milestones.",
		],
	},
	interests: {
		file: "interests.md",
		label: "兴趣爱好",
		title: "兴趣爱好",
		steps: [
			"[SYS ] Loading lifestyle notes.",
			"[EXEC] Parsing topic list.",
			"[INFO] Linking to blog moments.",
		],
	},
	contact: {
		file: "contact.vcf",
		label: "联系方式与社交平台",
		title: "联系方式",
		steps: [
			"[SYS ] Loading public contact card.",
			"[EXEC] Resolving social links.",
			"[INFO] Adding guestbook address.",
		],
	},
} as const;

export type ArchiveCommand = keyof typeof archives;
export type ArchiveView = ArchiveCommand | "all";
export const archiveCommands: ArchiveCommand[] = Object.keys(
	archives,
) as ArchiveCommand[];

export const commandMenu: readonly { command: string; label: string }[] = [
	...archiveCommands.map((command) => ({
		command,
		label: archives[command].label,
	})),
	{ command: "help", label: "显示指令菜单" },
	{ command: "ls", label: "查看档案目录" },
	{ command: "all", label: "阅读完整档案" },
	{ command: "return", label: "关闭当前档案" },
	{ command: "clear", label: "清空终端输出" },
];

export function findArchive(command: string): ArchiveCommand | undefined {
	return archiveCommands.find((key) => {
		const file = archives[key].file;
		return (
			command === key || command === file || command === `/archive/${file}`
		);
	});
}
