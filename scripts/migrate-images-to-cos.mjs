import { createHash, createHmac } from "node:crypto";
import { mkdir, readFile, readdir, stat, writeFile, cp, rm } from "node:fs/promises";
import { basename, dirname, extname, join, relative, sep } from "node:path";

const root = process.cwd();
const imageRoot = join(root, "public", "images");
const backupRoot = join(root, ".cos-migration-backup", String(Date.now()));
const apply = process.argv.includes("--apply");
const removeLocal = process.argv.includes("--delete-local");

try {
	const envSource = await readFile(join(root, ".env"), "utf8");
	for (const line of envSource.split(/\r?\n/)) {
		const match = line.match(/^\s*([A-Z][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
		if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, "");
	}
} catch {
	// Environment variables may be supplied by the shell instead of a .env file.
}

const required = ["COS_SECRET_ID", "COS_SECRET_KEY", "COS_BUCKET", "COS_REGION"];
const missing = required.filter((name) => !process.env[name]);
if (missing.length) {
	console.error(`缺少环境变量：${missing.join(", ")}`);
	console.error("请先设置 COS_SECRET_ID、COS_SECRET_KEY、COS_BUCKET、COS_REGION，以及可选的 COS_DOMAIN。");
	process.exit(1);
}

const bucket = process.env.COS_BUCKET;
const region = process.env.COS_REGION;
const secretId = process.env.COS_SECRET_ID;
const secretKey = process.env.COS_SECRET_KEY;
const prefix = (process.env.COS_PREFIX || "").replace(/^\/+|\/+$/g, "");
const defaultDomain = `${bucket}.cos.${region}.myqcloud.com`;
const domain = (process.env.COS_DOMAIN || defaultDomain).replace(/^https?:\/\//, "").replace(/\/$/, "");

const mimeTypes = {
	".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".gif": "image/gif",
	".webp": "image/webp", ".svg": "image/svg+xml", ".avif": "image/avif", ".ico": "image/x-icon",
};

function sha1(value) {
	return createHash("sha1").update(value).digest("hex");
}

function hmacSha1(key, value) {
	return createHmac("sha1", key).update(value).digest("hex");
}

function encodeKey(key) {
	return key.split("/").map((part) => encodeURIComponent(part)).join("/");
}

function authorization(method, key, expiresIn = 3600) {
	const now = Math.floor(Date.now() / 1000);
	const keyTime = `${now};${now + expiresIn}`;
	// COS signs the raw object path. The request URL is encoded separately below.
	const httpPath = `/${key}`;
	const httpString = `${method.toLowerCase()}\n${httpPath}\n\nhost=${domain}\n`;
	const signKey = hmacSha1(secretKey, keyTime);
	const stringToSign = `sha1\n${keyTime}\n${sha1(httpString)}\n`;
	const signature = hmacSha1(signKey, stringToSign);
	return `q-sign-algorithm=sha1&q-ak=${secretId}&q-sign-time=${keyTime}&q-key-time=${keyTime}&q-header-list=host&q-url-param-list=&q-signature=${signature}`;
}

async function collectFiles(directory) {
	const entries = await readdir(directory, { withFileTypes: true });
	const files = [];
	for (const entry of entries) {
		const path = join(directory, entry.name);
		if (entry.isDirectory()) files.push(...await collectFiles(path));
		else files.push(path);
	}
	return files;
}

function assetKey(filePath) {
	const relativePath = relative(imageRoot, filePath).split(sep).join("/");
	return [prefix, "images", relativePath].filter(Boolean).join("/");
}

function publicUrl(key) {
	return `https://${domain}/${key.split("/").map(encodeURIComponent).join("/")}`;
}

function escapeRegex(value) {
	return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function replaceLocalAsset(source, localPath, remoteUrl) {
	const pattern = new RegExp(`(?<!${escapeRegex(`https://${domain}`)})${escapeRegex(localPath)}`, "g");
	return source.replace(pattern, remoteUrl);
}

async function upload(filePath, key) {
	const body = await readFile(filePath);
	const response = await fetch(`https://${domain}/${encodeKey(key)}`, {
		method: "PUT",
		headers: {
			Authorization: authorization("put", key),
			"Content-Type": mimeTypes[extname(filePath).toLowerCase()] || "application/octet-stream",
		},
		body,
	});
	if (!response.ok) throw new Error(`上传 ${key} 失败：${response.status} ${await response.text()}`);
}

async function textFiles(directory) {
	const allowed = new Set([".astro", ".ts", ".js", ".mjs", ".css", ".scss", ".styl", ".md", ".json", ".html", ".txt"]);
	const files = await collectFiles(directory);
	return files.filter((file) => allowed.has(extname(file).toLowerCase()));
}

const imageFiles = await collectFiles(imageRoot);
const mapping = imageFiles.map((file) => {
	const relativePath = relative(imageRoot, file).split(sep).join("/");
	const oldPath = `/images/${relativePath}`;
	const key = assetKey(file);
	return { file, relativePath, oldPath, key, url: publicUrl(key) };
});

const totalBytes = (await Promise.all(imageFiles.map(async (file) => (await stat(file)).size))).reduce((sum, size) => sum + size, 0);
console.log(`发现 ${mapping.length} 个图片文件，共 ${(totalBytes / 1024 / 1024).toFixed(2)} MB。`);
console.log(`COS 地址：https://${domain}`);
if (!apply) {
	console.log("当前为预览模式。确认配置无误后运行：pnpm migrate:images -- --apply");
	process.exit(0);
}

await mkdir(backupRoot, { recursive: true });
for (const item of mapping) {
	const backup = join(backupRoot, item.relativePath);
	await mkdir(dirname(backup), { recursive: true });
	await cp(item.file, backup);
	console.log(`上传 ${item.relativePath}`);
	await upload(item.file, item.key);
}

const sourceFiles = await textFiles(join(root, "src"));
let replacedCount = 0;
for (const file of sourceFiles) {
	let source = await readFile(file, "utf8");
	const original = source;
	for (const item of mapping) {
		const encodedOldPath = item.oldPath.split("/").map((part, index) => index === 0 ? part : encodeURIComponent(part)).join("/");
		source = replaceLocalAsset(source, item.oldPath, item.url);
		if (encodedOldPath !== item.oldPath) source = replaceLocalAsset(source, encodedOldPath, item.url);
	}
	if (source !== original) {
		const sourceBackup = join(backupRoot, "source", relative(root, file));
		await mkdir(dirname(sourceBackup), { recursive: true });
		await cp(file, sourceBackup);
		await writeFile(file, source, "utf8");
		replacedCount += 1;
	}
}

if (removeLocal) {
	await rm(imageRoot, { recursive: true, force: true });
	console.log("已删除 public/images。备份仍保存在：", backupRoot);
} else {
	console.log("未删除 public/images。备份仍保存在：", backupRoot);
}
console.log(`已替换 ${replacedCount} 个源码文件。请先运行 pnpm build 验证，再提交修改。`);
