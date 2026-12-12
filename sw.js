/* Phonetics Trainer — tiny offline cache. Upload next to index.html. */
const CACHE = "phonetics-trainer-v4";   // bump on every release so installed copies pick up the new index.html
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(["./", "index.html"].map(u => c.add(new Request(u, { cache: "reload" }))))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Serve from the cache first (instant, works offline) and refresh the copy in the background.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.open(CACHE).then(cache => cache.match(e.request, { ignoreSearch: new URL(e.request.url).origin === self.location.origin, ignoreVary: true }).then(hit => {
    const net = fetch(e.request).then(res => { if (res && res.ok) cache.put(e.request, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  })));
});
// The page sends the font URLs it already loaded, so they are available offline after the first visit.
self.addEventListener("message", e => {
  const urls = (e.data && e.data.cache) || [];
  e.waitUntil(caches.open(CACHE).then(cache => Promise.all(urls.map(u =>
    cache.match(u, { ignoreVary: true }).then(hit => hit || cache.add(u).catch(() => {}))))));
});
