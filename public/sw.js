// Offline support: pages are fetched fresh when there is data, and from the phone when there isn't.
const CACHE = "academy-v6";
const PAGES = ["/", "/home", "/check", "/courses", "/courses/find-your-path", "/opportunities", "/opportunities/about", "/opportunities/saved", "/work", "/profile", "/certificate", "/privacy", "/learn/1", "/learn/2", "/learn/3", "/learn/4", "/learn/5", "/project/1", "/project/2", "/courses/first-internship", "/internship/1", "/internship/2", "/internship/3", "/internship/project-1", "/internship/4", "/internship/5", "/internship/project-2", "/internship/cv", "/internship/certificate"];

// Save each page together with the scripts, styles and fonts it needs.
async function savePage(cache, url) {
  const res = await fetch(url, { cache: "reload" });
  if (!res.ok) return;
  const html = await res.clone().text();
  await cache.put(url, res);
  const files = new Set([...html.matchAll(/["'(](\/_next\/static\/[^"'()\\\s]+)/g)].map((m) => m[1]));
  await Promise.all([...files].map(async (f) => {
    if (await cache.match(f)) return;
    const r = await fetch(f).catch(() => null);
    if (!r || !r.ok) return;
    if (f.includes(".css")) {
      const css = await r.clone().text();
      await Promise.all([...css.matchAll(/url\(([^)]+?latin[^)]+?\.woff2)\)/g)].map((m) => cache.add(new URL(m[1].replace(/["']/g, ""), new URL(f, location.origin))).catch(() => {})));
    }
    await cache.put(f, r);
  }));
}

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(["/logo.png", "/photos/library.jpg"]);
    for (const p of PAGES) await savePage(cache, p).catch(() => {});
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/photos/") || url.pathname.startsWith("/icons/") || url.pathname === "/logo.png") {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return r; })));
    return;
  }
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then((r) => { if (r.ok && !r.redirected) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(url.pathname, copy)); } return r; })
      .catch(async () => (await caches.match(url.pathname)) || (await caches.match("/home")) || Response.error()));
  }
});
