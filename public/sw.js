const CACHE_VERSION = "sellora-offline-v6";

const PRECACHE_ASSETS = [
  "/",
  "/demo",
  "/dashboard",
  "/sales/pos",
  "/sales/udhar",
  "/inventory",
  "/inventory/products",
  "/inventory/purchases",
  "/analytics",
  "/settings",
  "/privacy",
  "/terms",
  "/contact",
  "/icon.svg?v=6",
  "/favicon.png?v=6",
  "/icon-192.png?v=6",
  "/icon-512.png?v=6",
  "/apple-touch-icon.png?v=6",
  "/manifest.webmanifest",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(async (cache) => {
      await Promise.allSettled(
        PRECACHE_ASSETS.map(async (url) => {
          try {
            const response = await fetch(url, { credentials: "same-origin" });
            if (response && response.ok) {
              await cache.put(url, response.clone());
            }
          } catch {
            // Individual route pre-cache failures should not block SW install
          }
        })
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_VERSION)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Only handle same-origin traffic; keep external auth/CDNs network-only
  if (url.origin !== self.location.origin) return;

  // Server API endpoints (e.g., PDF extraction) require internet
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(
            JSON.stringify({
              offline: true,
              error:
                "You are offline. Connect to the internet to process supplier PDFs.",
            }),
            {
              status: 503,
              headers: { "Content-Type": "application/json" },
            }
          )
      )
    );
    return;
  }

  if (request.method !== "GET") return;

  const isStaticAsset =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icon") ||
    url.pathname === "/favicon.png" ||
    url.pathname === "/apple-touch-icon.png" ||
    url.pathname === "/manifest.webmanifest";

  if (isStaticAsset) {
    // Cache-first for immutable Next build chunks & icons
    event.respondWith(
      caches.match(request).then(async (cached) => {
        if (cached) return cached;
        try {
          const network = await fetch(request);
          if (network && network.ok) {
            const cache = await caches.open(CACHE_VERSION);
            cache.put(request, network.clone());
          }
          return network;
        } catch {
          return new Response("", { status: 504 });
        }
      })
    );
    return;
  }

  const isNavigationOrRsc =
    request.mode === "navigate" ||
    request.headers.get("RSC") === "1" ||
    (request.headers.get("accept") || "").includes("text/html");

  if (isNavigationOrRsc) {
    // Network-first with cache fallback so live updates come first and offline still loads
    event.respondWith(
      fetch(request)
        .then(async (networkResponse) => {
          if (networkResponse && networkResponse.ok) {
            const cache = await caches.open(CACHE_VERSION);
            cache.put(request, networkResponse.clone());
            // Also mirror clean pathname without RSC query for direct reloads
            if (request.mode === "navigate") {
              cache.put(url.pathname, networkResponse.clone());
            }
          }
          return networkResponse;
        })
        .catch(async () => {
          const cachedExact = await caches.match(request);
          if (cachedExact) return cachedExact;

          const cachedPath = await caches.match(url.pathname);
          if (cachedPath) return cachedPath;

          const fallbackRoute =
            url.pathname.startsWith("/sales") ||
            url.pathname.startsWith("/inventory") ||
            url.pathname.startsWith("/analytics") ||
            url.pathname.startsWith("/settings") ||
            url.pathname.startsWith("/dashboard")
              ? "/dashboard"
              : "/";

          const fallback = await caches.match(fallbackRoute);
          if (fallback) return fallback;

          const home = await caches.match("/");
          if (home) return home;

          return new Response(
            "<!doctype html><html><body><h1>Offline</h1><p>This page is not cached yet. Reconnect once to load it offline.</p></body></html>",
            { status: 503, headers: { "Content-Type": "text/html" } }
          );
        })
    );
  }
});
