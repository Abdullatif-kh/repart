// Offline cache. Everything the site uses is stored on the first visit, so it keeps working
// without a connection. VERSION is the number of the release (see VERSIONING.md); a new one replaces the cache.

const VERSION = "repart-1.3.0";
const FILES = [
  "./",
  "index.html",
  "image-sources.html",
  "assets/css/fonts.css",
  "assets/css/styles.css",
  "assets/js/catalogue.js",
  "assets/js/motion.js",
  "assets/js/app.js",
  "assets/vendor/photoswipe/photoswipe.umd.min.js",
  "assets/vendor/photoswipe/photoswipe.css",
  "assets/brand/logo.webp",
  "assets/brand/app-icon.png",
  "assets/brand/favicon.svg",
  "assets/brand/favicon-32.png",
  "assets/fonts/almarai-400.woff2",
  "assets/fonts/almarai-700.woff2",
  "assets/fonts/almarai-800.woff2",
];
const PHOTOS = [
  "alternator", "caliper", "clutch", "compressor", "connector", "control-arm", "ecu-2", "ecu", "engine-new",
  "fuel-pump", "headlight", "camry", "camry-front", "elantra", "hilux", "hilux-front", "hilux-rear", "kia-headlamp", "mirror", "oil-filter", "radiator", "spark-plugs", "starter",
  "steering-rack", "suspension", "thermostat", "throttle", "timing-belt", "wheel-2", "wheel", "yard-lane", "hero-car",
].flatMap((n) => [`assets/parts/${n}-small.webp`, `assets/parts/${n}.webp`]);

self.addEventListener("install", (e) => {
  // The page files must be cached; the photos are fetched too but do not block installation.
  e.waitUntil(
    caches.open(VERSION).then(async (cache) => {
      await cache.addAll(FILES.map((f) => new Request(f, { cache: "reload" })));
      await Promise.allSettled(PHOTOS.map((p) => cache.add(p)));
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    (async () => {
      const old = (await caches.keys()).filter((k) => k.startsWith("repart-") && k !== VERSION);
      await Promise.all(old.map((k) => caches.delete(k)));
      await self.clients.claim();
      // Someone returning with an older copy open gets the new one at once.
      if (old.length)
        for (const c of await self.clients.matchAll({ type: "window" })) c.navigate(c.url).catch(() => {});
    })()
  );
});

// Pages, scripts and styles come from the network first, so an update shows on the first visit; the
// cached copy is used without a connection. Photos and fonts come from the cache first.
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || e.request.headers.has("range")) return;
  const still = /\.(webp|png|svg|woff2)$/.test(url.pathname);
  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const hit = await cache.match(e.request, { ignoreSearch: true });
      if (still && hit) return hit;
      try {
        const res = await fetch(e.request, still ? {} : { cache: "no-cache" });
        if (res.ok) cache.put(e.request, res.clone());
        return res;
      } catch (err) {
        if (hit) return hit;
        throw err;
      }
    })
  );
});
