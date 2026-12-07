// GitHub Pages projects share an origin. Keep each project's cache isolated.
const CACHE_PREFIX = `iro-shell:${new URL('./', self.location.href).pathname}:`;
const CACHE = `${CACHE_PREFIX}v3`;
const ASSETS = [
  './', './index.html', './styles.css', './manifest.webmanifest',
  './src/app.js', './src/color.js', './src/camera-errors.js', './src/sources/camera.js',
  './src/color-matching.js', './src/wada.js', './src/palettes.js',
  './data/wada-colors.json', './data/wada-LICENSE.txt', './data/wada-CREDITS.txt',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
];
const assetUrls = new Set(ASSETS.map(path => new URL(path, self.location.href).href));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !assetUrls.has(event.request.url)) return;
  // Only the named app files are cached. Camera frames never enter this worker.
  event.respondWith(fetch(event.request).then(response => {
    if (response.ok && response.type === 'basic') {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE).then(cache => cache.put(event.request, copy)));
    }
    return response;
  }).catch(() => caches.open(CACHE).then(cache => cache.match(event.request))));
});
