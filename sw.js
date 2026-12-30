const CACHE='asteria-pwa-v2-6-0';
const ASSETS=['./','./index.html','./styles.css','./app.js','./secure-vault.js','./manifest.webmanifest','./assets/asteria-completa.png','./assets/asteria-identidad.png','./assets/asteria-galaxia.png','./assets/asteria-rostro.png'];
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(ASSETS);await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(key=>key.startsWith('asteria-pwa-')&&key!==CACHE).map(key=>caches.delete(key)));await self.clients.claim();})()));
self.addEventListener('fetch',event=>{if(event.request.method!=='GET')return;event.respondWith((async()=>{const cached=await caches.match(event.request);if(cached)return cached;return fetch(event.request);})());});
