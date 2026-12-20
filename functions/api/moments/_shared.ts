import { profileConfig } from "../../../src/config";
import { json } from "../admin/_shared";

export interface MomentDatabase {
	prepare(query: string): {
		bind(...values: unknown[]): {
			first<T>(): Promise<T | null>;
			all<T>(): Promise<{ results: T[] }>;
			run(): Promise<unknown>;
		};
	};
}

export type MomentContext = {
	request: Request;
	env: {
		MOMENTS_DB?: MomentDatabase;
		ADMIN_EMAIL?: string;
		ADMIN_PASSWORD?: string;
		ADMIN_SESSION_SECRET?: string;
	};
	params: { slug?: string };
};

export const ownerName = profileConfig.name;
export const ownerAvatar = profileConfig.avatar || "/images/avatar.svg";

export function momentSlug(value: string | undefined): string | null {
	if (!value) return null;
	try {
		const slug = decodeURIComponent(value);
		return /^[\p{L}\p{N}][\p{L}\p{N}._-]{0,119}$/u.test(slug) ? slug : null;
	} catch {
		return null;
	}
}

export function momentJson(data: unknown, status = 200, extraHeaders: HeadersInit = {}) {
	return json(data, status, { "cache-control": "no-store", ...extraHeaders });
}

export function databaseOrError(env: MomentContext["env"]) {
	return env.MOMENTS_DB || null;
}

export function visitorId(request: Request) {
	const value = request.headers.get("cookie")?.match(/(?:^|;\s*)yyn_moment_visitor=([a-f0-9-]{36})(?:;|$)/i)?.[1];
	return value && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(value) ? value : null;
}

export function visitorCookie(request: Request, id: string) {
	const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
	return `yyn_moment_visitor=${id}; Max-Age=31536000; Path=/api/moments/; HttpOnly; SameSite=Lax${secure}`;
}
