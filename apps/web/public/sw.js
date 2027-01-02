/**
 * Lattice Offline-Capable Service Worker (V6 — Subpath-Safe White-First Atlas)
 *
 * Freshness Strategy:
 * - Bumped cache key purges older snapshots immediately on activation.
 * - All precache & runtime routes resolve relative to `self.registration.scope`
 *   so the app works identically at `/` and under GitHub Pages subpaths (`/lattice/`).
 * - `<scope>data/*.json` and document navigations use network-first (`cache: "no-cache"`)
 *   with cache fallback; illustrations & static assets use stale-while-revalidate.
 */

const CACHE_NAME = "lattice-atlas-v7-20270102";
const APP_SHELL_RELATIVE_URLS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/favicon.svg",
  "./icons/icon-192.svg",
];

function getScopeBaseUrl() {
  return (self.registration && self.registration.scope) || self.location.href;
}

self.addEventListener("install", (event) => {
  const scopeBase = getScopeBaseUrl();
  const precacheUrls = APP_SHELL_RELATIVE_URLS.map((rel) => new URL(rel, scopeBase).href);
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          precacheUrls.map((url) =>
            fetch(url, { cache: "reload" })
              .then((res) => (res.ok ? cache.put(url, res) : undefined))
              .catch(() => undefined)
          )
        )
      )
      .catch(() => undefined)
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

  const scopeUrl = new URL(getScopeBaseUrl());
  const scopePath = scopeUrl.pathname.endsWith("/")
    ? scopeUrl.pathname
    : `${scopeUrl.pathname}/`;
  const dataPrefix = `${scopePath}data/`;

  // Network-first (bypassing HTTP disk cache) with cache fallback for JSON data & HTML shell
  if (url.pathname.startsWith(dataPrefix) || request.mode === "navigate") {
    event.respondWith(
      fetch(request, { cache: "reload" })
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

  // Stale-while-revalidate for technical editorial plates and static build assets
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
