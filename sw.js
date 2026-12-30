/* Guarda la app en el teléfono para que abra sin señal.
   Si cambias algún archivo, sube este número y el mismo número en index.html (?v=...). */
const V = '2.1';
const SHELL = 'sellos-' + V, CONF = 'sellos-config';
const FILES = ['./', `store.js?v=${V}`, `copas.js?v=${V}`, `inventario.js?v=${V}`, `app.js?v=${V}`, 'firebase-config.js', 'vendor/firebase-13.4.0.js', 'manifest.webmanifest',
  'fonts/open-sans-400.woff2', 'fonts/open-sans-600.woff2', 'fonts/open-sans-700.woff2', 'fonts/open-sans-800.woff2',
  'icons/logo.png', 'icons/koi.png', 'icons/cosas.webp', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(SHELL).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('sellos-') && k !== SHELL && k !== CONF) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('message', e => {
  if (e.data === 'activar') self.skipWaiting();
  if (e.data === 'version' && e.ports[0]) e.ports[0].postMessage(V);
});

// Primero la red, con poca espera; si no llega, la copia guardada.
async function netFirst(req, key, store) {
  const saved = async () => (store && await (await caches.open(CONF)).match(key)) || (await caches.open(SHELL)).match(key);
  const net = fetch(req, { cache: 'no-cache' }).then(async r => {
    if (!r.ok) throw new Error('http ' + r.status);
    if (store) await (await caches.open(CONF)).put(key, r.clone());
    return r;
  });
  net.catch(() => {});
  const first = await Promise.race([net.catch(() => null), new Promise(ok => setTimeout(ok, 2500, null))]);
  return first || await saved() || net;
}
async function cacheFirst(req) {
  const c = await caches.open(SHELL), hit = await c.match(req);
  if (hit) return hit;
  try { return await fetch(req); }
  catch (e) { const old = await c.match(req, { ignoreSearch: true }); if (old) return old; throw e; }
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const inside = u.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (e.request.mode === 'navigate') { if (inside === '' || inside === 'index.html') e.respondWith(netFirst(u.href, './', false)); }
  else if (inside === 'firebase-config.js') e.respondWith(netFirst(u.href, 'firebase-config.js', true));
  else if (inside !== 'sw.js') e.respondWith(cacheFirst(e.request));
});
