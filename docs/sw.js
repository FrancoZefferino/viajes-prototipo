/* Easy Tripsy · uso sin conexión (service worker)
   Qué guarda en el teléfono:
   · la app (página, código, estilos, tipografía, íconos y páginas legales), para abrirla sin internet;
   · lo que ya miraste: pedacitos del mapa, fotos y los datos de las fichas (solo lo que se abre, nunca descargas masivas).
   Lo que NO guarda: cotizaciones, rutas ni búsquedas de direcciones (van directo a internet).
   Los tres valores marcados con guiones bajos (versión y listas de archivos) los completa el armado (scripts/build-docs.mjs). */
const VERSION = "42";
const SHELL = 'et-shell-' + VERSION;                 // lo propio de esta versión
const EXT = 'et-ext-v1';                             // código de terceros con versión fija (MapLibre)
const MAP = 'et-map-v1', IMG = 'et-img-v1', API = 'et-api-v1';
const FILES = [
 "./",
 "index.html",
 "logo-96.png",
 "logo-192.png",
 "logo-64.png",
 "logo-32.png",
 "logo-180.png",
 "manifest.webmanifest",
 "logo-512.jpg",
 "fonts/plus-jakarta-sans-latin-wght-normal.woff2",
 "style.css?v=42",
 "app.js?v=42",
 "fonts/plus-jakarta-sans-latin-ext-wght-normal.woff2",
 "legal/acerca.html",
 "legal/datos.js",
 "legal/legal.css",
 "legal/legal.js",
 "legal/privacidad.html",
 "legal/terminos.html"
];
const CDN = [
 "https://unpkg.com/maplibre-gl@5.6.0/dist/maplibre-gl.css",
 "https://unpkg.com/maplibre-gl@5.6.0/dist/maplibre-gl.js"
];
const MAP_HOSTS = ['tiles.openfreemap.org'];
const IMG_HOSTS = ['upload.wikimedia.org'];
const API_HOSTS = ['en.wikipedia.org'];
const TILE_RE = /\.(pbf|png|jpg|webp|mvt)(\?|$)|\/(fonts|sprites)\//;   // lo que sí se puede soltar del mapa cuando hay demasiado
const LIMIT = { [MAP]: 1200, [IMG]: 300, [API]: 200 };   // cuántas respuestas se guardan como mucho en cada lugar (se van soltando las más viejas)
const WAIT = 4000;                                        // con internet lento (más de 4 s) se muestra lo guardado
const ROOT = new URL('./', self.location).pathname;
const INDEX = new URL('index.html', self.location).href;

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    // lo propio tiene que entrar completo: si falta algo, esta versión no se instala y sigue la anterior
    await Promise.all(FILES.map(u => c.add(new Request(u, { cache: 'reload' }))));
    // lo de afuera: si ahora falla, se guarda la primera vez que se usa
    const x = await caches.open(EXT);
    await Promise.all(CDN.map(u => fetch(new Request(u, { mode: 'no-cors' })).then(r => x.put(u, r)).catch(() => {})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('et-shell-') && k !== SHELL) await caches.delete(k);
    await self.clients.claim();
  })());
});

const later = ms => new Promise((_, no) => setTimeout(() => no(new Error('tarde')), ms));
const puts = {};
async function trim(name) {
  puts[name] = (puts[name] || 0) + 1;
  if (puts[name] % 25) return;                           // se revisa cada tanto, no en cada respuesta
  const c = await caches.open(name), all = await c.keys();
  // en el mapa nunca se suelta el estilo ni el índice de pedacitos (son pocos y sin ellos el mapa no abre): solo los pedacitos viejos
  const ks = name === MAP ? all.filter(r => TILE_RE.test(new URL(r.url).pathname)) : all, extra = ks.length - (LIMIT[name] || 300);
  for (let i = 0; i < extra; i++) await c.delete(ks[i]);
}
async function keep(name, req, res) {
  if (!res || !(res.ok || res.type === 'opaque')) return;
  try { const c = await caches.open(name); await c.put(req, res); trim(name); } catch (e) { /* sin lugar: no pasa nada */ }
}

// La página de la app: primero internet (así llegan las versiones nuevas) y, si no hay o tarda, lo guardado
async function page(req) {
  const net = fetch(req).then(r => { if (r.ok) keep(SHELL, INDEX, r.clone()); return r; });
  net.catch(() => {});
  try { return await Promise.race([net, later(WAIT)]); }
  catch (e) { const c = await caches.open(SHELL); return (await c.match(INDEX)) || net; }
}
// Archivos propios: los que llevan versión (?v=), la tipografía y los íconos no cambian → primero lo guardado. El resto, primero internet.
const fixed = u => u.searchParams.has('v') || /\/(fonts|splash)\/|\/logo-[^/]+$/.test(u.pathname);
async function own(req, u) {
  const c = await caches.open(SHELL);
  if (fixed(u)) {
    const hit = await c.match(req);
    if (hit) return hit;
    const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r;
  }
  try { const r = await Promise.race([fetch(req), later(WAIT)]); if (r.ok) c.put(req, r.clone()); return r; }
  catch (e) { return (await c.match(req)) || (await c.match(req, { ignoreSearch: true })) || Response.error(); }
}
// Primero internet, y si no hay (o tarda), lo último que se guardó
async function netFirst(req, name) {
  const net = fetch(req).then(r => { keep(name, req, r.clone()); return r; });
  net.catch(() => {});
  try { return await Promise.race([net, later(WAIT)]); }
  catch (e) { const c = await caches.open(name); return (await c.match(req)) || net; }
}
// Lo que no cambia (pedacitos del mapa, tipografías del mapa): primero lo guardado
async function cacheFirst(req, name, refetch) {
  const c = await caches.open(name), hit = await c.match(req);
  if (hit) return hit;
  const r = await (refetch ? refetch(req) : fetch(req));
  keep(name, req, r.clone());
  return r;
}
// Fotos de Wikimedia: se piden con CORS para que se guarden con su tamaño real (una respuesta «opaca» ocupa mucho más lugar)
const corsFetch = req => fetch(req.url, { mode: 'cors', credentials: 'omit' }).catch(() => fetch(req));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === self.location.origin) {
    if (req.mode === 'navigate' && (u.pathname === ROOT || u.pathname === ROOT + 'index.html')) return e.respondWith(page(req));
    return e.respondWith(own(req, u));
  }
  if (MAP_HOSTS.includes(u.host)) {
    // el estilo y el índice de pedacitos cambian de vez en cuando; los pedacitos y las tipografías, no
    return e.respondWith(TILE_RE.test(u.pathname) ? cacheFirst(req, MAP) : netFirst(req, MAP));
  }
  if (IMG_HOSTS.includes(u.host)) return e.respondWith(cacheFirst(req, IMG, corsFetch));
  if (API_HOSTS.includes(u.host)) return e.respondWith(netFirst(req, API));
  if (req.destination === 'script' || req.destination === 'style') return e.respondWith(cacheFirst(req, EXT));
  // lo demás (cotización, rutas a pie, buscador de direcciones) va directo a internet
});
