/* VNDC Media Service Worker
   Pha gioi han Cache-Control: max-age=600 cua GitHub Pages rieng cho thu muc /media/:
   tra anh tu cache ngay; ban cu hon 1 ngay duoc kiem tra lai ngam, de anh thay cung ten van cap nhat. */
const CACHE_NAME = "vndc-media-v2";
const REVALIDATE_AFTER_MS = 24 * 60 * 60 * 1000;
const MAX_ENTRIES = 500;

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith("vndc-media-") && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

async function store(cache, req, resp) {
  try {
    await cache.put(req, resp);
    const keys = await cache.keys();
    await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_ENTRIES)).map((k) => cache.delete(k)));
  } catch (e) {
    // Het dung luong luu tru: van phuc vu anh tu mang binh thuong
  }
}

function isStale(resp) {
  const date = Date.parse(resp.headers.get("date") || "");
  return !date || Date.now() - date > REVALIDATE_AFTER_MS;
}

async function handleMedia(event) {
  const req = event.request;
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(req);

  if (cached) {
    if (isStale(cached)) {
      event.waitUntil(
        fetch(req.url, { cache: "no-cache" })
          .then((resp) => (resp.status === 200 ? store(cache, req, resp) : undefined))
          .catch(() => {})
      );
    }
    return cached;
  }

  const resp = await fetch(req);
  if (resp.status === 200) event.waitUntil(store(cache, req, resp.clone()));
  return resp;
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.pathname.includes("/media/")) return;
  event.respondWith(handleMedia(event));
});
