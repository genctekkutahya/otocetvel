const CACHE_NAME = 'oto-olcu-v7';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
  '/otocetvel-logo.png',
  '/cars/fiat-egea-sedan-side.png',
  '/cars/togg-t10x-side.png',
  '/cars/togg-t10x-front.png',
  '/cars/togg-t10x-top.png',
  '/cars/fiat-fastback-side.svg',
  '/cars/fiat-fastback-front.svg',
  '/cars/fiat-grizzly-side.svg',
  '/cars/fiat-grizzly-front.svg',
  '/cars/renault-clio-5-side.png',
  '/cars/renault-clio-5-front.png',
  '/cars/renault-clio-6-side.png',
  '/cars/renault-clio-6-front.png',
  '/cars/citroen-berlingo-side.png',
  '/cars/citroen-berlingo-front.png',
  '/cars/ford-tourneo-courier-side.png',
  '/cars/ford-tourneo-courier-front.png',
  '/cars/ford-tourneo-courier-top.svg',
  '/cars/toyota-corolla-sedan-side.png',
  '/cars/toyota-corolla-sedan-front.png',
  '/cars/toyota-corolla-sedan-top.png',
  '/cars/renault-megane-sedan-side.png',
  '/cars/renault-megane-sedan-front.png',
  '/cars/renault-megane-sedan-top.png',
  '/cars/tesla-model-y-side.png',
  '/cars/tesla-model-y-front.png',
  '/cars/tesla-model-y-top.png',
  '/cars/photos/togg-t10x.jpg',
  '/cars/photos/fiat-egea-sedan.jpg',
  '/cars/photos/fiat-fastback.jpg',
  '/cars/photos/fiat-grizzly.jpg',
  '/cars/photos/renault-clio-5.jpg',
  '/cars/photos/renault-clio-6.jpg',
  '/cars/photos/citroen-berlingo.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('/')))
  );
});
