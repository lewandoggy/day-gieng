// Keeps the whole game on the phone: opens at once, plays with no signal, takes a new version for the next start.
const V = "day-gieng-bd50719d309e", HERE = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-mask.png", "icon-180.png"];
addEventListener("install", (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(HERE.map((u) => new Request(u, { cache: "reload" })))).then(() => skipWaiting())); });
addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((L) => Promise.all(L.filter((k) => k.startsWith("day-gieng-") && k !== V).map((k) => caches.delete(k)))).then(() => clients.claim())); });
addEventListener("fetch", (e) => {
  const q = e.request, u = new URL(q.url); if (q.method !== "GET") return;
  if (u.origin === location.origin) { if (!u.href.startsWith(registration.scope)) return; e.respondWith(caches.open(V).then((c) => c.match(q.mode === "navigate" ? "./" : q, { ignoreSearch: true })).then((r) => r ?? fetch(q))); }
});
