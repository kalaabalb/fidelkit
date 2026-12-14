const CACHE = "fidelkit-v1";
self.addEventListener("install", (e) => {
  e.waitUntil(fetch("./precache.json").then((r) => r.json()).then((list) => caches.open(CACHE).then((c) => c.addAll(list))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));
});
