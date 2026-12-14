// Gestión Escolar: guarda la aplicación en el dispositivo para que abra rápido y sin internet.
// Para publicar una versión nueva, cambia el número de VERSION.
const VERSION = 'v1';
const CACHE = 'gestion-escolar-' + VERSION;
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Responde con lo guardado y actualiza en segundo plano (también el lector de QR y las letras).
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  e.respondWith(
    caches.match(r, { ignoreSearch: true }).then(hit => {
      const red = fetch(r).then(res => {
        if (res && (res.ok || res.type === 'opaque')) {
          const copia = res.clone();
          caches.open(CACHE).then(c => c.put(r, copia));
        }
        return res;
      }).catch(() => hit || caches.match('index.html'));
      return hit || red;
    })
  );
});
