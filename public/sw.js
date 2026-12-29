const CACHE_NAME = 'otocetvel-v5';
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
  '/cars/photos/ford-tourneo-courier.jpg',
  '/cars/photos/fiat-egea-cross.jpg',
  '/cars/photos/toyota-corolla-sedan.jpg',
  '/cars/photos/renault-megane-sedan.jpg',
  '/cars/photos/tesla-model-y.jpg',
  '/cars/photos/chery-tiggo-7-pro.jpg',
  '/cars/photos/dacia-duster.jpg',
  '/cars/photos/hyundai-i20.jpg',
  '/cars/photos/vw-golf-8.jpg',
  '/cars/photos/peugeot-2008.jpg',
  '/cars/photos/nissan-qashqai.jpg',
  '/cars/photos/vw-tiguan.jpg',
  '/cars/photos/byd-atto-3.jpg',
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
  if (
    url.pathname.startsWith('/_vercel/') ||
    url.pathname.startsWith('/api/') ||
    url.pathname === '/robots.txt' ||
    url.pathname === '/sitemap.xml' ||
    /^\/google[0-9a-f]+\.html$/i.test(url.pathname)
  ) {
    return;
  }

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
