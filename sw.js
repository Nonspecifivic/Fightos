// Pankra service worker: shows the coach's notifications and opens the chat.
// It caches nothing, so the app always loads fresh from the server.
// The fetch handler below passes everything straight through; Chrome requires one before it offers "Install app".
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', () => {});

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Pankra coach', {
    body: d.body || 'Your coach has a new message.',
    icon: 'pankra-icon-192.png',
    badge: 'pankra-badge-96.png',
    tag: d.tag || 'coach',
    data: { url: d.url || './#coach' },
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data && e.notification.data.url || './#coach', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(wins => {
    const open = wins.find(w => w.url.startsWith(self.registration.scope));
    if (open) return open.focus().then(w => (w || open).navigate(url));
    return self.clients.openWindow(url);
  }));
});
