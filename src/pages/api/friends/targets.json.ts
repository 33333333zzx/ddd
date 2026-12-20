import type { APIRoute } from "astro";
import friendsSource from "../../../data/friends.md?raw";
import { parseFriends } from "../../../utils/friends";

export const prerender = true;

export const GET: APIRoute = () => new Response(
	JSON.stringify(parseFriends(friendsSource).map(({ url }) => ({ url }))),
	{ headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600" } },
);
