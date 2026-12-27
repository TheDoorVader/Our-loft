// Always tries the network first, and keeps a copy so the app still opens on a weak connection.
const C = 'loft-3';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname === '/ws' || u.pathname.startsWith('/api/') || u.pathname === '/app.webmanifest') return;
  const key = u.origin + u.pathname;
  if (/^\/(human|facemesh|map)\//.test(u.pathname)) return e.respondWith(caches.match(key).then(r => r || fetch(e.request).then(q => { if (q.ok) { const c = q.clone(); caches.open(C).then(x => x.put(key, c)); } return q; })));
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(C).then(x => x.put(key, c)); } return r; }).catch(() => caches.match(key).then(r => r || Response.error())));
});
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch { }
  e.waitUntil(self.registration.showNotification(d.title || 'Our Loft', { body: d.body || 'Something new is waiting at home', icon: '/icon-192.png', badge: '/icon-192.png', tag: d.kind || 'loft', renotify: true, vibrate: [80, 60, 160], data: { kind: d.kind } }));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { const w = l[0]; return w ? w.focus() : clients.openWindow('/'); })); });
