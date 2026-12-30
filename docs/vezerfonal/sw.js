// Baptista Iránytű – service worker: minden fájl a telefonon tárolódik, így internet nélkül is működik.
const CACHE = "iranytu-v53";
const BIBLIA = "karoli-biblia-v1";
const ENEK = "hithangjai-enekek-v1";
const FILES = ["./", "index.html", "style.css", "app.js", "data.js", "en.js", "geo.js", "esemenyek.js", "biblia.js", "enekjavaslat.js", "enekek.js", "kozvetitesek.html", "kozvetites-data.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png", "icons/compass.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => (k.startsWith("vezerfonal-app-") || k.startsWith("iranytu-v")) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Ha van internet, mindig a legfrissebb változat töltődik be (és el is mentődik);
// internet nélkül, vagy ha a hálózat 3 mp-en belül nem válaszol, a tárolt példány.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  // A Biblia szövege (4 MB) külön tárolóba kerül, ami frissítéskor sem törlődik: elsőként a tárolt példány.
  if (/enekszoveg\.json|\/midi\//.test(e.request.url)) {
    e.respondWith(caches.open(ENEK).then((c) => c.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => { if (res.ok) c.put(e.request, res.clone()); return res; }))));
    return;
  }
  if (/biblia-karoli\.json|bible-kjv\.json/.test(e.request.url)) {
    e.respondWith(caches.open(BIBLIA).then((c) => c.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => { if (res.ok) c.put(e.request, res.clone()); return res; }))));
    return;
  }
  e.respondWith(
    caches.open(CACHE).then((c) => {
      const net = fetch(e.request, { cache: "no-cache" }).then((res) => {
        if (res.ok) c.put(e.request, res.clone());
        return res;
      });
      const cached = () => c.match(e.request, { ignoreSearch: true }).then((hit) => hit || c.match("index.html"));
      const timeout = new Promise((res) => setTimeout(res, 3000)).then(cached);
      return Promise.race([net.catch(cached), timeout.then((r) => r || net)]);
    })
  );
});
