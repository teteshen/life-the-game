// LIFE THE GAME: modo sin conexión. Solo guarda los archivos de la app, nunca tus datos (esos viven en el navegador).
// Cambia VERSION cada vez que publiques una versión nueva para que el teléfono la descargue.
const VERSION = 'life-v0.2.7';
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png',
  './avatar3d.js', './habitacion3d.js', './avatar-prueba.html', './vendor/three.module.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Red primero (para recibir cambios) y, si no hay conexión, la copia guardada.
// cache: 'no-cache' le pregunta siempre al servidor si hay versión nueva (si no la hay, responde rápido sin bajar todo),
// así una actualización llega al abrir la app y no hasta 10 minutos después.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }))
      .then(r => { const copia = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
