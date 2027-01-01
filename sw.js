/* Digital Infohub service worker — installable PWA + offline shell. */
const VERSION = 'dih-v140';
const CORE = [
  '/',
  '/blog',
  '/software',
  '/shop',
  '/coincompass',
  '/offline.html',
  '/site.webmanifest',
  '/assets/site.css',
  '/assets/coincompass-icon.svg',
  '/assets/site.js',
  '/assets/pwa.js',
  '/assets/hub.css',
  '/assets/hub.js',
  '/assets/imnav.css',
  '/assets/imnav.js',
  '/assets/home-lang.js',
  '/assets/hub-data.js',
  '/assets/hub-prefs.js',
  '/assets/community-config.js',
  '/assets/community.js',
  '/assets/hub-lang.js',
  '/assets/hub-feed.js',
  '/assets/hub-feed.css',
  '/assets/dih-reactions.js',
  '/assets/home-stream.css',
  '/assets/home-stream.js',
  '/assets/page-extras.js',
  '/assets/shop/pulse.jpg',
  '/assets/chrome.js',
  '/assets/shop.css',
  '/assets/shop.js',
  '/assets/services.css',
  '/assets/business.css',
  '/assets/techproducts.css',
  '/assets/qrcode.min.js',
  '/assets/home-feed-data.js',
  '/assets/community-pages.js',
  '/assets/community-pages.css',
  '/community/chat',
  '/community/post',
  '/settings',
  '/assets/digi.js',
  '/assets/logo.png',
  '/assets/icon-192.png',
  '/assets/icon-512.png',
  '/assets/favicon-32.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => Promise.allSettled(CORE.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Documents: network first so new posts appear immediately, cache as fallback.
  if (request.mode === 'navigate' || (request.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put(request, copy)).catch(() => {});
          return response;
        })
        .catch(() => caches.match(request).then((hit) => hit || caches.match('/offline.html')))
    );
    return;
  }

  // Static assets: serve from cache instantly, refresh in the background.
  event.respondWith(
    caches.match(request).then((hit) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(VERSION).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => hit);
      return hit || network;
    })
  );
});
