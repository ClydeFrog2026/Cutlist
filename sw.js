const CACHE_NAME = 'cutlist-app-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  // Network-first for the PDF library CDN call (needs freshness / online only feature)
  if (req.url.includes('cdnjs.cloudflare.com')) {
    event.respondWith(
      fetch(req).catch(() => caches.match(req))
    );
    return;
  }
  // Cache-first for the app shell so it works offline
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req))
  );
});
