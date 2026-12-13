// ULTRON v2.0 service worker
// Cache versioning: bump CACHE_VERSION on every release that changes any
// cached file. The old cache is deleted on activate, so a version bump is
// the only step needed to force clients onto the new asset set.
const CACHE_VERSION = "v2.0.0";
const CACHE_NAME = "ultron-" + CACHE_VERSION;

const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./js/utils.js",
  "./js/intents.js",
  "./js/actions.js",
  "./js/voice.js",
  "./js/speech.js",
  "./js/history.js",
  "./js/settings.js",
  "./js/ui.js",
  "./manifest.webmanifest",
  "./icon.svg"
];

self.addEventListener("install", event => {
  // Activate the new service worker as soon as it finishes installing,
  // rather than waiting for every open tab to be closed first.
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      // Fall back to cache (possibly undefined) if the network fails too,
      // instead of letting an unhandled rejection break the page offline.
      return fetch(event.request).catch(() => cached);
    })
  );
});
