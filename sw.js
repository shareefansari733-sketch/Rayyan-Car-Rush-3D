const CACHE = 'rayyan-rush-v9';
const SHELL = ['/', '/index.html', '/manifest.webmanifest', '/scripts/install.js',
  '/assets/scorpio.js', '/assets/cities.js', '/assets/cities.css', '/assets/coins.js', '/assets/road.js', '/assets/garage.js', '/assets/garage.css', '/assets/index-Goi4hdMd.js', '/assets/index-DlTBKvdL.css',
  '/icons/car-192.png?v=2', '/icons/car-512.png?v=2', '/icons/car-180.png?v=2'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('rayyan-rush-') && key !== CACHE).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (new URL(event.request.url).pathname.startsWith('/api/')) return;
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.match('/index.html')));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
});
