// Atelier — fonctionne hors ligne. En ligne, la version la plus récente est chargée en priorité,
// sauf si une mise à jour par fichier a été installée depuis l'application (cache « atelier-override »).
const V = 'atelier-v2';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== V && k !== 'atelier-override').map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const netFirst = req =>
  fetch(req, { cache: 'no-cache' })
    .then(res => {
      const copy = res.clone();
      caches.open(V).then(c => c.put(req, copy));
      return res;
    })
    .catch(() => caches.match(req).then(m => m || caches.match('index.html')));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(
      caches.open('atelier-override').then(c => c.match('./override')).then(o => o || netFirst(req))
    );
    return;
  }
  e.respondWith(netFirst(req));
});
