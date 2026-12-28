// Offline cache. Everything the site uses is stored on the first visit, so later visits open
// instantly and keep working without a connection. Files are refreshed in the background on
// every visit; change VERSION to drop the whole cache.

const VERSION = "repart-v3";
const FILES = [
  "./",
  "index.html",
  "image-sources.html",
  "assets/css/fonts.css",
  "assets/css/styles.css",
  "assets/js/catalogue.js",
  "assets/js/app.js",
  "assets/brand/logo.png",
  "assets/brand/logo-reversed.png",
  "assets/brand/app-icon.png",
  "assets/fonts/inter-400.woff2",
  "assets/fonts/inter-500.woff2",
  "assets/fonts/inter-600.woff2",
  "assets/fonts/inter-700.woff2",
  "assets/fonts/inter-800.woff2",
  "assets/fonts/archivo-600.woff2",
  "assets/fonts/archivo-700.woff2",
  "assets/fonts/almarai-400.woff2",
  "assets/fonts/almarai-700.woff2",
  "assets/fonts/almarai-800.woff2",
];
const PHOTOS = [
  "alternator", "caliper", "caprice", "caprice-rear", "clutch", "compressor", "connector", "control-arm", "ecu-2", "ecu", "engine-new",
  "fuel-pump", "headlight", "kia-headlamp", "mirror", "oil-filter", "radiator", "spark-plugs", "starter",
  "steering-rack", "suspension", "thermostat", "throttle", "timing-belt", "wheel-2", "wheel",
].map((n) => `assets/parts/${n}.webp`);

self.addEventListener("install", (e) => {
  // The page files must be cached; the photos are fetched too but do not block installation.
  e.waitUntil(
    caches.open(VERSION).then(async (cache) => {
      await cache.addAll(FILES);
      await Promise.allSettled(PHOTOS.map((p) => cache.add(p)));
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Serve the cached copy at once and refresh it in the background.
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || e.request.headers.has("range")) return;
  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const hit = await cache.match(e.request, { ignoreSearch: true });
      const refresh = fetch(e.request)
        .then((res) => { if (res.ok) cache.put(e.request, res.clone()); return res; })
        .catch(() => hit);
      return hit || refresh;
    })
  );
});
