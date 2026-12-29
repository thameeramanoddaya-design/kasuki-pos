/* Kasuki POS — Service Worker for Offline-First PWA Support
 * Hosted cleanly on GitHub Pages using relative paths.
 */

const CACHE_NAME = 'kasuki-pos-v3.0.0';
const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(APP_SHELL);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  // Never intercept non-GET requests (Google Sheets POST sync goes straight to network)
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Bypass service worker cache for Google Apps Script / Sheets API calls
  if (
    url.hostname.includes('script.google.com') ||
    url.hostname.includes('script.googleusercontent.com') ||
    url.hostname.includes('sheets.googleapis.com')
  ) {
    return;
  }

  // Runtime cache for Google Fonts (Sinhala + Inter) so offline KOT printing looks great after 1 online visit
  if (
    url.hostname.includes('fonts.googleapis.com') ||
    url.hostname.includes('fonts.gstatic.com')
  ) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;
        try {
          const fresh = await fetch(req);
          if (fresh && fresh.ok) cache.put(req, fresh.clone());
          return fresh;
        } catch {
          return new Response('', { status: 503 });
        }
      })
    );
    return;
  }

  // Same-origin App Shell: Stale-While-Revalidate for instant launch + seamless updates
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const networkFetch = fetch(req)
          .then((response) => {
            if (response && response.ok && response.type === 'basic') {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
            }
            return response;
          })
          .catch(() => {
            // If offline and requesting a navigation page, serve cached index.html
            if (req.mode === 'navigate') {
              return caches.match('./index.html');
            }
            return cached;
          });

        return cached || networkFetch;
      })
    );
  }
});

// Listen for skipWaiting message from app update banner
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
