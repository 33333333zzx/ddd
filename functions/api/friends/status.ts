type Context = {
	request: Request;
	env: { ASSETS?: { fetch(request: Request): Promise<Response> } };
	waitUntil?: (promise: Promise<unknown>) => void;
};

type FriendStatus = { state: "online" | "restricted" | "error" | "offline" | "unknown"; latency?: number; code?: number };

const headers = { "content-type": "application/json; charset=utf-8" };

function reply(data: FriendStatus, status = 200, seconds = 30) {
	return new Response(JSON.stringify(data), {
		status,
		headers: { ...headers, "cache-control": `public, max-age=${Math.min(seconds, 30)}, s-maxage=${seconds}` },
	});
}

async function probe(target: URL): Promise<FriendStatus> {
	const start = performance.now();
	try {
		let response = await fetch(target, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(4500) });
		if ([403, 405, 501].includes(response.status)) {
			response.body?.cancel();
			response = await fetch(target, { method: "GET", redirect: "follow", signal: AbortSignal.timeout(4500) });
		}
		const latency = Math.round(performance.now() - start);
		const code = response.status;
		response.body?.cancel();
		return { state: code < 400 ? "online" : [401, 403, 429].includes(code) ? "restricted" : "error", latency, code };
	} catch {
		return { state: "offline" };
	}
}

export const onRequestGet = async ({ request, env, waitUntil }: Context) => {
	const index = new URL(request.url).searchParams.get("index");
	if (!index || !/^(0|[1-9]\d{0,3})$/.test(index)) return reply({ state: "unknown" }, 400);
	if (!env.ASSETS) return reply({ state: "unknown" }, 503);
	try {
		const listUrl = new URL("/api/friends/targets.json", request.url);
		const listResponse = await env.ASSETS.fetch(new Request(listUrl));
		if (!listResponse.ok) return reply({ state: "unknown" }, 503);
		const targets = await listResponse.json() as { url: string }[];
		const value = targets[Number(index)]?.url;
		if (!value) return reply({ state: "unknown" }, 404);
		const target = new URL(value, request.url);
		const hostname = target.hostname.replace(/^\[|\]$/g, "").toLowerCase();
		const privateHost = hostname === "localhost" || hostname.endsWith(".localhost") || hostname.endsWith(".local") || hostname === "::1"
			|| /^(?:127|10|192\.168|169\.254)\./.test(hostname) || /^172\.(?:1[6-9]|2\d|3[01])\./.test(hostname);
		if (!/^https?:$/.test(target.protocol) || target.username || target.password || privateHost) {
			return reply({ state: "unknown" }, 400);
		}
		const cache = typeof caches !== "undefined" ? caches.default : undefined;
		const cacheKey = new Request(new URL(`/api/friends/status?index=${index}`, request.url));
		const cached = await cache?.match(cacheKey);
		if (cached) return cached;
		const result = await probe(target);
		const response = reply(result, 200, result.state === "online" ? 120 : 30);
		if (cache && waitUntil) waitUntil(cache.put(cacheKey, response.clone()));
		return response;
	} catch {
		return reply({ state: "unknown" }, 503);
	}
};
