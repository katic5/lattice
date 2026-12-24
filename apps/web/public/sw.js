/**
 * Lattice Stage-1 Offline-Capable Service Worker (Phase 5 — Complete NIFTY 500 Atlas)
 *
 * Freshness Strategy (Part IV §11 Change Handling):
 * - Bumped cache key purges stale pre-500 snapshots immediately on activation.
 * - /data/*.json and document navigations use network-first (`cache: "no-cache"`)
 *   with cache fallback so returning clients always see the current NIFTY 500 snapshot
 *   after reconnecting, while remaining readable offline.
 * - Illustrations & hashed assets use stale-while-revalidate for effortless speed.
 */

const CACHE_NAME = "lattice-atlas-v5-20261224";
const APP_SHELL_URLS = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/icons/favicon.svg",
  "/icons/icon-192.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL_URLS)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first with cache fallback for JSON data snapshots & HTML shell
  if (url.pathname.startsWith("/data/") || request.mode === "navigate") {
    event.respondWith(
      fetch(request, { cache: "no-cache" })
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Stale-while-revalidate for technical sketches and static build assets
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
