/* Hält die App am Handy bereit, auch ohne Internet. Spiele und Schlüssel liegen nicht hier. */
const F = 'gameothek-8fd203adb1', B = 'gameothek-cover', MAX = 1200;
const D = ['./', 'manifest.webmanifest', 'zxing.js', 'qrcode.js', 'onest.woff2', 'jersey.woff2', 'chakra.woff2', 'icon-192.png', 'icon-512.png'];
const BILD = /^(images\.igdb\.com|upload\.wikimedia\.org|thumb\.wikimedia\.org)$/;
const ohne = new Set();
self.addEventListener('install', e => e.waitUntil(caches.open(F).then(c => c.addAll(D.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('gameothek') && k !== F && k !== B) await caches.delete(k);
  const c = await caches.open(B), k = await c.keys();
  for (const r of k.slice(0, Math.max(0, k.length - MAX))) await c.delete(r);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin === location.origin) {
    if (!u.pathname.startsWith(new URL('./', location).pathname)) return;
    e.respondWith(caches.open(F).then(async c => await c.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true }) || fetch(r)));
    return;
  }
  if (r.destination === 'image' && r.mode === 'no-cors' && BILD.test(u.hostname) && !ohne.has(u.hostname)) e.respondWith((async () => {
    const c = await caches.open(B), da = await c.match(r.url);
    if (da) return da;
    try {
      const a = await fetch(r.url, { mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (a.ok) await c.put(r.url, a.clone());
      return a;
    } catch (x) { if (navigator.onLine) ohne.add(u.hostname); return fetch(r); }
  })());
});
