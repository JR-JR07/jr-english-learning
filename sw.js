/* 在阅读中背单词 · 离线缓存 */
const CACHE = 'jr-english-learning-424-v2';
const LEGACY = new Set(['vocab144-mx5zhhll','vocab225-daily-v1','vocab225-recognition-v1','vocab424-day72-v1']);
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(key => key !== CACHE &&
      (key.startsWith('jr-english-learning-') || LEGACY.has(key))).map(key => caches.delete(key)))
  ).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  if (request.mode === 'navigate') {
    const url = new URL(request.url);
    const scope = new URL(self.registration.scope);
    if (![scope.pathname, scope.pathname + 'index.html'].includes(url.pathname)) return;
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match('./index.html')) || Response.error();
    }));
    return;
  }
  if (!ASSETS.some(asset => new URL(asset,self.registration.scope).href === request.url)) return;
  event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(request)) || fetch(request)));
});
