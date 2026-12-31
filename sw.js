// Service worker aislado para la publicación de pruebas de ASTERIA 2.6.0.
// No elimina cachés de otras instalaciones de ASTERIA alojadas en el mismo origen.
const CACHE = 'asteria-test-v260-r1';
const CACHE_PREFIX = 'asteria-test-v260-';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './secure-vault.js',
  './manifest.webmanifest',
  './assets/asteria-completa.png',
  './assets/asteria-identidad.png',
  './assets/asteria-galaxia.png',
  './assets/asteria-rostro.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE)
        .map(key => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith((async () => {
    const cached = await caches.match(event.request);
    if (cached) return cached;
    return fetch(event.request);
  })());
});
