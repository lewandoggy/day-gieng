// Keeps the whole game on the phone: opens at once, plays with no signal, takes a new version for the next start.
const V = "day-gieng-d98154d7b2bb", HERE = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-mask.png", "icon-180.png"];
const FONT = "https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&display=swap&subset=vietnamese";
addEventListener("install", (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(HERE.map((u) => new Request(u, { cache: "reload" })))).then(() => skipWaiting())); });
addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((L) => Promise.all(L.filter((k) => k.startsWith("day-gieng-") && k !== V && k !== "day-gieng-chu").map((k) => caches.delete(k)))).then(() => clients.claim()).then(() => { fonts(); })); });
// the lettering is a nicety: when it can't be had, the phone's own font does
async function fonts() { try { const c = await caches.open("day-gieng-chu"); if (await c.match(FONT)) return; const r = await fetch(FONT); if (!r.ok) return; const t = await r.clone().text(), L = [...new Set([...t.matchAll(/url\((https:\/\/fonts\.gstatic\.com[^)]+)\)/g)].map((m) => m[1]))]; await Promise.all(L.map(async (u) => { const f = await fetch(u); if (f.ok) await c.put(u, f); })); await c.put(FONT, r); } catch { /* next time */ } }
addEventListener("fetch", (e) => {
  const q = e.request, u = new URL(q.url); if (q.method !== "GET") return;
  if (u.origin === location.origin) { if (!u.href.startsWith(registration.scope)) return; e.respondWith(caches.open(V).then((c) => c.match(q.mode === "navigate" ? "./" : q, { ignoreSearch: true })).then((r) => r ?? fetch(q))); }
  else if (/^fonts\.g(oogleapis|static)\.com$/.test(u.hostname)) e.respondWith(caches.match(q.url).then((r) => r ?? fetch(q)));
});
