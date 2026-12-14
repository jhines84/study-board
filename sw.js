/* Study Board Elementary offline support. Change VERSION whenever you upload new files. */
const APP = 'study-board-elementary';               /* different for each of the three apps; never change */
const VERSION = APP + '-2026-12-14';
const FILES = [
  './', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png',
  './fonts/baloo-2-latin-600-normal.woff2', './fonts/baloo-2-latin-700-normal.woff2', './fonts/baloo-2-latin-800-normal.woff2',
  './fonts/atkinson-hyperlegible-latin-400-normal.woff2', './fonts/atkinson-hyperlegible-latin-700-normal.woff2'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
/* The three apps share one website, so each one deletes only its OWN old caches
   (the Elementary app also clears the old one-app caches named study-board-2026-…). */
const OLD = k => k.startsWith(APP + '-') ? k !== VERSION : (true && /^study-board-\d/.test(k));
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(OLD).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // Page: try the network first so updates show up, fall back to the saved copy offline.
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); return res; })
      .catch(() => caches.match('./index.html', { cacheName: VERSION })));
    return;
  }
  // Fonts and icons: use this app's saved copy, fetch if missing.
  e.respondWith(caches.match(req, { cacheName: VERSION }).then(hit => hit || fetch(req)));
});
