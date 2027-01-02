// Stand-ins for Next.js routing, so the same screens run as one page for sharing and testing.
import { useSyncExternalStore, type ComponentProps } from "react";
// Addresses become plain names: /learn/1 is #learn-1, and the front page is #start.
const toHash = (to: string) => `#${to.slice(1).replace("/", "-") || "start"}`;
const path = () => { const h = location.hash.slice(1); return !h || h === "start" ? "/" : `/${h.replace(/^(learn|project|courses|opportunities|team|internship)-/, "$1/")}`; };
const sub = (f: () => void) => { addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); };
export const usePathname = () => useSyncExternalStore(sub, path, () => "/");
const go = (to: string) => { location.hash = toHash(to); };
const router = { push: go, replace: (to: string) => location.replace(toHash(to)) };
export const useRouter = () => router;
export default function Link({ href, ...p }: ComponentProps<"a"> & { href: string }) { return <a {...p} href={toHash(href)} />; }
