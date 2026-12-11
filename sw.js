const CACHE = 'vkusno-v2';
const files = ['./','index.html','manifest.webmanifest','styles.css','app.js','art.js','catalog.js','data.js','planner.js','screens.js','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install', event => event.waitUntil(
 caches.open(CACHE).then(cache => cache.addAll(files)).then(() => self.skipWaiting())
));
self.addEventListener('activate', event => event.waitUntil(
 caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('vkusno-') && k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim())
));
self.addEventListener('fetch', event => {
 if(event.request.method !== 'GET' || new URL(event.request.url).origin !== location.origin)return;
 event.respondWith((async () => {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(event.request);
  if(cached)return cached;
  try {
   const response = await fetch(event.request);
   if(response.ok)await cache.put(event.request,response.clone());
   return response;
  } catch(error){
   if(event.request.mode === 'navigate') return await cache.match('./');
   throw error;
  }
 })());
});
