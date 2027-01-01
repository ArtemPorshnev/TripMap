/**
 * sw.js — Phase 6 Offline PWA Service Worker
 * Uses Network-First for app files & trips.json (so GitHub Pages deploys show up immediately
 * when online, while still working offline in low-signal desert/hiking areas).
 */
const SHELL_CACHE = "tripmap-shell-v6";
const RUNTIME_CACHE = "tripmap-runtime-v6";

const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./css/styles.css",
  "./js/config.js",
  "./js/i18n.js",
  "./js/map.js",
  "./js/gallery.js",
  "./js/overpass.js",
  "./js/radar.js",
  "./js/extras.js",
  "./js/builder.js",
  "./js/assistant.js",
  "./js/app.js",
  "./data/trips.json",
  "./favicon.svg",
  "./manifest.webmanifest"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== SHELL_CACHE && k !== RUNTIME_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // 1. Same-origin app shell & data/trips.json -> Network-First, fallback to cache offline
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match("./index.html")))
    );
    return;
  }

  // 2. Map tiles, CDN scripts/fonts & trip images -> Network with runtime cache fallback for offline
  if (
    url.hostname.includes("unpkg.com") ||
    url.hostname.includes("arcgisonline.com") ||
    url.hostname.includes("openfreemap.org") ||
    url.hostname.includes("wikimedia.org") ||
    url.hostname.includes("fonts.googleapis.com") ||
    url.hostname.includes("fonts.gstatic.com")
  ) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && (res.status === 200 || res.type === "opaque")) {
            const copy = res.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
  }
});
