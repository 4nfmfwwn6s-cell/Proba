#!/usr/bin/env python3
"""A webes alkalmazás (docs/) adatfájljának és service workerének előállítása.

Használat (a repó gyökeréből): python3 vezerfonal2027/tools/build_web.py
"""
import hashlib
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, "vezerfonal2027")
WEB = os.path.join(ROOT, "docs")

igek = json.load(open(os.path.join(SRC, "vezerfonal_data.json"), encoding="utf-8"))["napok"]
cim = json.load(open(os.path.join(SRC, "cimlista.json"), encoding="utf-8"))
js = ("window.VEZERFONAL_IGEK=" + json.dumps(igek, ensure_ascii=False, separators=(",", ":")) + ";\n"
      "window.VEZERFONAL_CIMLISTA=" + json.dumps(cim, ensure_ascii=False, separators=(",", ":")) + ";\n")
open(os.path.join(WEB, "data.js"), "w", encoding="utf-8").write(js)

FILES = ["./", "index.html", "style.css", "app.js", "data.js", "manifest.webmanifest",
         "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png"]
h = hashlib.sha256()
for f in FILES[1:]:
    h.update(open(os.path.join(WEB, f), "rb").read())
version = h.hexdigest()[:10]

sw = """// Vezérfonal 2027 – service worker: minden fájl a telefonon tárolódik, így internet nélkül is működik.
const CACHE = "vezerfonal2027-%s";
const FILES = %s;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("vezerfonal2027-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Először a tárolt példány (gyors, offline is megy); a háttérben frissít, ha van net.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then((c) =>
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
""" % (version, json.dumps(FILES))
open(os.path.join(WEB, "sw.js"), "w", encoding="utf-8").write(sw)
print("data.js:", len(js.encode()) // 1024, "KB, cache verzió:", version)
