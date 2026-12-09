const CACHE = 'photobooth-v12';
const LOCAL = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];
const EXTERNAL = [
  'https://cdn.tailwindcss.com',
  'https://cdnjs.cloudflare.com/ajax/libs/tone/14.8.49/Tone.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(LOCAL);
    await Promise.allSettled(EXTERNAL.map(async u => c.put(u, await fetch(u, { mode: 'no-cors' }))));
  }));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k.startsWith('photobooth-') && k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

// Întâi rețeaua (ca să primești actualizările), apoi cache-ul dacă nu e internet
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok || res.type === 'opaque') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request))
  );
});
