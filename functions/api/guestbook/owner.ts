import { onRequestGet as getOwner, onRequestPost as postOwner } from "../moments/[slug]/owner";
import type { MomentContext } from "../moments/_shared";

const guestbookContext = (context: MomentContext): MomentContext => ({
	...context,
	params: { slug: "site-guestbook-comments" },
});

export const onRequestGet = (context: MomentContext) => getOwner(guestbookContext(context));
export const onRequestPost = (context: MomentContext) => postOwner(guestbookContext(context));
