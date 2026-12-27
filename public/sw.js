// Always tries the network first, and keeps a copy so the app still opens on a weak connection.
const C = 'loft-2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname === '/ws' || u.pathname.startsWith('/api/') || u.pathname === '/app.webmanifest') return;
  const key = u.origin + u.pathname;
  if (/^\/(human|facemesh)\//.test(u.pathname)) return e.respondWith(caches.match(key).then(r => r || fetch(e.request).then(q => { if (q.ok) { const c = q.clone(); caches.open(C).then(x => x.put(key, c)); } return q; })));
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(C).then(x => x.put(key, c)); } return r; }).catch(() => caches.match(key).then(r => r || Response.error())));
});
