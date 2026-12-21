// A hit hangjai – service worker.
// Az alkalmazás és az énekjegyzék rögtön a telefonra mentődik; a kották az első megnyitáskor
// (vagy az „Összes kotta letöltése” gombbal egyszerre), utána internet nélkül is működnek.
const SHELL = "hithangjai-shell-v9";
const KOTTA = "hithangjai-kotta-v1";
const MIDI = "hithangjai-midi-v1";
const FILES = ["./", "index.html", "enekek.json", "szoveg.json", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("hithangjai-") && k !== SHELL && k !== KOTTA && k !== MIDI).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;

  // Kottafájlok: mindig az egész fájl, tárolva (a Range-kérést is egész fájllal szolgáljuk ki).
  if (url.pathname.includes("/kotta/") || url.pathname.endsWith(".mid")) {
    const key = url.origin + url.pathname;
    e.respondWith(
      caches.open(url.pathname.endsWith(".mid") ? MIDI : KOTTA).then((c) =>
        c.match(key).then((hit) => hit || fetch(key).then((res) => {
          if (res.ok) c.put(key, res.clone());
          return res;
        }))
      )
    );
    return;
  }

  // Minden más: először a tárolt példány, a háttérben frissít, ha van net.
  e.respondWith(
    caches.open(SHELL).then((c) =>
      c.match(e.request, { ignoreSearch: true }).then((hit) => {
        const net = fetch(e.request).then((res) => {
          if (res.ok) c.put(e.request, res.clone());
          return res;
        }).catch(() => hit || c.match("index.html"));
        return hit || net;
      })
    )
  );
});
