const CACHE = 'darsy-1798288284';
const ASSETS = ['./','./index.html','./manifest.json','./manifest-light.json','./icon-192.png','./icon-512.png','https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore-compat.js','https://www.gstatic.com/firebasejs/10.12.5/firebase-auth-compat.js'];
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(ASSETS.map(async (u) => { try { await c.add(new Request(u, { cache: 'reload' })); } catch (err) {} }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.includes('firestore.googleapis.com') || url.hostname.includes('googleapis.com')) return;
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        const c = await caches.open(CACHE);
        c.put('./index.html', fresh.clone());
        return fresh;
      } catch (err) {
        const c = await caches.open(CACHE);
        return (await c.match('./index.html')) || (await c.match('./')) || Response.error();
      }
    })());
    return;
  }
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req);
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.status === 200 && (url.origin === location.origin || url.hostname.includes('gstatic'))) c.put(req, res.clone());
      return res;
    } catch (err) {
      const fb = await c.match(req, { ignoreSearch: true });
      if (fb) return fb;
      throw err;
    }
  })());
});
