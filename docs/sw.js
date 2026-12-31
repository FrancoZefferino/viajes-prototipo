/* Belanco · uso sin conexión (service worker)
   Qué guarda en el teléfono:
   · la app (página, código, estilos, MapLibre, tipografía, íconos y páginas legales), para abrirla sin internet;
   · lo que ya miraste: pedacitos del mapa, fotos y los datos de las fichas (solo lo que se abre, nunca descargas masivas).
   Lo que NO guarda: cotizaciones, rutas ni búsquedas de direcciones (van directo a internet), ni scripts o estilos de otros sitios
   que esta versión no haya listado de antemano con su dirección exacta (CDN): cualquier otro va directo a internet y no queda guardado.
   Reglas que sigue:
   · Cada versión se guarda ENTERA o no se guarda: se baja todo a su propio lugar, se revisa archivo por archivo (y que la página
     sea de esa versión) y recién entonces se «marca» como lista y pasa a usarse. Si algo falla en el medio, sigue la versión anterior
     (que queda intacta) y lo a medio bajar se tira.
   · Los nombres de lo guardado llevan la ruta donde vive la app (et:/ruta/:…): dos apps en el mismo dominio no se pisan.
   · Un error del servidor (5xx, 408, 429) NO reemplaza a lo guardado: se muestra lo guardado. Un 404/401/403 se muestra tal cual
     (no se guarda, y tampoco borra nada). Nunca se guarda un error.
   · Las fotos de Wikimedia solo se guardan si se pudo comprobar que llegaron bien (respuesta con CORS y «ok»). Si el pedido que se puede comprobar falla, se deja pasar el
     pedido de la propia página: la foto se ve si llegó, pero esa respuesta no se puede revisar (podría ser un error 429) y NO se guarda.
   · Todo lo que se guarda va atado a event.waitUntil: el teléfono no corta el guardado a la mitad.
   Los tres valores marcados con guiones bajos (versión y listas de archivos) los completa el armado (scripts/build-docs.mjs). */
const VERSION = "58.67";
const ROOT = new URL('./', self.location).pathname;
const NS = 'et:' + ROOT + ':';                       // todo lo guardado por esta app lleva este prefijo (incluye la ruta)
const SHELL = NS + 'shell-' + VERSION;               // lo propio de esta versión
const EXT = NS + 'ext-v1';                           // código de terceros con dirección y versión fijas, listado de antemano en CDN (hoy ninguno): lo único de otro sitio que se sirve de lo guardado
const MAP = NS + 'map-v1', IMG = NS + 'img-v2', API = NS + 'api-v1';
const IMG_V1 = NS + 'img-v1';                        // las fotos que guardaron las versiones hasta la 58.17: podían incluir respuestas de error sin revisar → se sueltan al activar la versión nueva
const CIT = NS + 'ciudades-v1';                      // los datos de cada ciudad (ciudades/<id>.<huella>.js): no cambian con la versión de la app, así que NO se borran con ella
const CITY = ROOT + 'ciudades/';
const CITY_FILE = /^[a-z0-9]+\.[0-9a-f]{8}\.js$/;    // lo que sigue a ciudades/: <id>.<huella de 8 hexadecimales>.js (así los nombra scripts/build-docs.mjs)
const FILES = [
 "./",
 "index.html",
 "logo-96.png",
 "logo-192.png",
 "logo-512.jpg",
 "inicio-coliseo.webp",
 "logo-64.png",
 "logo-32.png",
 "logo-180.png",
 "manifest.webmanifest",
 "logo-splash.png",
 "fonts/plus-jakarta-sans-latin-wght-normal.woff2",
 "style.css?v=58.67",
 "vendor/maplibre-gl.css?v=5.24.2",
 "vendor/maplibre-gl.js?v=5.24.2",
 "app.js?v=58.67",
 "fonts/plus-jakarta-sans-latin-ext-wght-normal.woff2",
 "legal/acerca.html",
 "legal/datos.js",
 "legal/legal.css",
 "legal/legal.js",
 "legal/privacidad.html",
 "legal/terminos.html"
];
const CDN = [];
const MAP_HOSTS = ['tiles.openfreemap.org'];
const IMG_HOSTS = ['upload.wikimedia.org', 'thumb.wikimedia.org'];   // v58.20: desde el 17/12/2026 la API manda las miniaturas desde thumb.wikimedia.org (con ?utm_…); upload queda por lo guardado y los originales
const API_HOSTS = ['en.wikipedia.org'];
const TILE_RE = /\.(pbf|png|jpg|webp|mvt)(\?|$)|\/(fonts|sprites)\//;   // lo que sí se puede soltar del mapa cuando hay demasiado
const LIMIT = { [MAP]: 1200, [IMG]: 300, [API]: 200, [CIT]: 600 };   // cuántas respuestas se guardan como mucho en cada lugar (se van soltando las más viejas)
const WAIT = 4000;                                        // con internet lento (más de 4 s) se muestra lo guardado
const LEGACY = /^et-(shell-[\w.-]+|ext-v1|map-v1|img-v1|api-v1)$/;   // nombres de las versiones anteriores (sin ruta): se pasan al lugar nuevo
const abs = u => new URL(u, self.location).href;
const INDEX = abs('index.html');
const KNOWN = new Set(FILES.map(abs));               // lo que pertenece a ESTA versión
const PINNED = new Set(CDN.map(abs));                // código de otros sitios que esta versión lista de antemano: solo esas direcciones exactas se sirven de lo guardado
const MARK = abs('__listo__');                       // marca de «esta versión está entera» (se guarda al final)

const later = ms => new Promise((_, no) => setTimeout(() => no(new Error('tarde')), ms));
const quiet = p => Promise.resolve(p).then(() => {}, () => {});
const bad = r => r.status >= 500 || r.status === 408 || r.status === 429;   // errores pasajeros: se prefiere lo guardado
const verOf = t => (/app\.js\?v=([^"'\s>]+)/.exec(t) || [])[1];

// Baja un archivo propio y comprueba que sirve (y que la página es de esta versión)
async function grab(u) {
  const r = await fetch(new Request(abs(u), { cache: 'reload' }));
  if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + u);
  const a = abs(u);
  if (a === INDEX || a === abs('./')) { if (verOf(await r.clone().text()) !== VERSION) throw new Error('página de otra versión: ' + u); }
  return r;
}
async function missing(c) {
  const out = [];
  for (const u of FILES) if (!(await c.match(abs(u)))) out.push(u);
  return out;
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    await caches.delete(SHELL);                      // restos de un intento anterior que se cortó
    const c = await caches.open(SHELL);
    try {
      // lo propio tiene que entrar completo: si falta algo, esta versión no se instala y sigue la anterior
      await Promise.all(FILES.map(async u => c.put(abs(u), await grab(u))));
      const falta = await missing(c);
      if (falta.length) throw new Error('faltan ' + falta.join(', '));
      // lo de afuera: si ahora falla, se guarda la primera vez que se usa
      const x = await caches.open(EXT);
      await Promise.all(CDN.map(u => fetch(new Request(u, { mode: 'no-cors' })).then(r => x.put(u, r)).catch(() => {})));
      await c.put(MARK, new Response(JSON.stringify({ version: VERSION, files: FILES.length }), { headers: { 'content-type': 'application/json' } }));
    } catch (err) {
      await caches.delete(SHELL);                    // nunca queda una versión a medias
      throw err;
    }
    await self.skipWaiting();
  })());
});

// Lo que dejaron las versiones anteriores (nombres sin ruta): lo visto del mapa y de las fichas pasa al lugar nuevo y lo viejo se borra (las fotos no pasan: ver más abajo)
async function migrate(keys) {
  const old = keys.filter(k => LEGACY.test(k));
  const to = { 'et-map-v1': MAP, 'et-api-v1': API };   // las fotos de los nombres sin ruta (et-img-v1) no pasan: se guardaban sin revisar y pudieron guardar errores; se vuelven a ver cuando se abran
  for (const k of old) {
    const dest = to[k];
    if (!dest) continue;
    try {
      const src = await caches.open(k), dst = await caches.open(dest);
      if ((await dst.keys()).length) continue;       // ya hay lo nuevo: no se mezcla
      for (const rq of await src.keys()) { const r = await src.match(rq); if (r) await dst.put(rq, r); }
    } catch (err) { /* lo que no se pudo pasar se vuelve a ver cuando se use */ }
  }
  for (const k of old) await caches.delete(k);
}
// Código de otros sitios: queda solo lo que esta versión lista (CDN). Lo que dejó una versión anterior (guardaba cualquier script o estilo de afuera) se suelta.
async function sueltaTerceros() {
  if (!PINNED.size) { await caches.delete(EXT); return; }
  const x = await caches.open(EXT);
  for (const rq of await x.keys()) if (!PINNED.has(rq.url)) await x.delete(rq);
}
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    const listo = !!(await (await caches.open(SHELL)).match(MARK));
    // la versión anterior se suelta solo cuando esta está entera
    if (listo) for (const k of keys) if (k.startsWith(NS + 'shell-') && k !== SHELL) await caches.delete(k);
    await migrate(keys);
    await quiet(caches.delete(IMG_V1));              // las fotos guardadas hasta la 58.17 (algunas pudieron ser un error): se vuelven a bajar cuando se abran
    await quiet(sueltaTerceros());                   // si esto fallara, no frena la activación: lo que sobre ya no se sirve (solo se sirve lo listado)
    await self.clients.claim();
  })());
});

// La página pregunta cómo está lo guardado (y puede pedir que se complete lo que falte)
async function estado(reparar) {
  const c = await caches.open(SHELL);
  let falta = await missing(c), reparados = 0;
  if (reparar && falta.length) {
    for (const u of falta) { try { await c.put(abs(u), await grab(u)); reparados++; } catch (err) { /* sigue faltando */ } }
    falta = await missing(c);
  }
  const marca = !!(await c.match(MARK));
  return { version: VERSION, total: FILES.length, falta: falta.length, reparados, listo: marca && !falta.length };
}
self.addEventListener('message', e => {
  const m = e.data || {}, port = e.ports && e.ports[0];
  if (m.t === 'estado' && port) e.waitUntil(estado(!!m.reparar).then(r => port.postMessage(r), () => port.postMessage(null)));
  if (m.t === 'ciudades') e.waitUntil(warm(m.urls).then(r => { if (port) port.postMessage(r); }, () => { if (port) port.postMessage(null); }));
});
// ¿Es un archivo de ciudad de ESTA app? Exactamente ciudades/<id>.<huella>.js, del mismo origen, sin credenciales, sin «?» ni «#» (aunque vengan vacíos) y sin subcarpetas.
const esCiudad = a => a.href === a.origin + a.pathname && a.origin === self.location.origin && a.pathname.startsWith(CITY) && CITY_FILE.test(a.pathname.slice(CITY.length));
// Guarda de antemano los archivos de ciudad de los viajes de la persona (para abrirlos sin internet). Solo archivos de ciudad de esta app.
async function warm(urls) {
  const out = { guardadas: 0, ya: 0, fallaron: 0, omitidas: 0 };
  const c = await caches.open(CIT);
  for (const u of (Array.isArray(urls) ? urls : []).slice(0, 400)) {
    let a = null;
    try { a = typeof u === 'string' ? new URL(u, self.location) : null; } catch (err) { /* no es una dirección */ }
    if (!a || !esCiudad(a)) { out.omitidas++; continue; }
    if (await c.match(a.href)) { out.ya++; continue; }
    try {
      const r = await fetch(a.href);
      if (r.ok) { await c.put(a.href, r); await trim(CIT); out.guardadas++; } else out.fallaron++;
    } catch (err) { out.fallaron++; }
  }
  return out;
}

const puts = {};
async function trim(name) {
  if (name === SHELL) return;                         // lo propio de la versión nunca se recorta
  puts[name] = (puts[name] || 0) + 1;
  if (puts[name] % 25) return;                       // se revisa cada tanto, no en cada respuesta
  const c = await caches.open(name), all = await c.keys();
  // en el mapa nunca se suelta el estilo ni el índice de pedacitos (son pocos y sin ellos el mapa no abre): solo los pedacitos viejos
  const ks = name === MAP ? all.filter(r => TILE_RE.test(new URL(r.url).pathname)) : all, extra = ks.length - (LIMIT[name] || 300);
  for (let i = 0; i < extra; i++) await c.delete(ks[i]);
}
// Guarda una copia sin demorar la respuesta; el guardado queda atado al evento (el teléfono no lo corta). Los errores no se guardan.
// Con «comprobada», una respuesta opaca (que no deja ver si es una foto o un error) tampoco se guarda: solo lo que llegó «ok».
function store(e, name, req, res, comprobada) {
  if (!res || !(res.ok || (res.type === 'opaque' && !comprobada))) return;
  const copy = res.clone();                          // se copia ya, antes de que la página consuma la respuesta
  e.waitUntil(quiet((async () => { const c = await caches.open(name); await c.put(req, copy); await trim(name); })()));
}
// Pide a internet, y deja la copia lista para guardar
const ask = req => fetch(req).then(r => ({ r, copy: r.ok || r.type === 'opaque' ? r.clone() : null }));

// La página de la app: primero internet (así llegan las versiones nuevas) y, si no hay, tarda o falla el servidor, lo guardado.
// Solo se guarda la página si es de ESTA versión: así lo guardado nunca mezcla una página nueva con archivos viejos.
async function page(e, req) {
  const net = ask(req); net.catch(() => {});
  e.waitUntil(quiet(net.then(async ({ copy }) => {
    if (!copy) return;
    if (verOf(await copy.clone().text()) === VERSION) await (await caches.open(SHELL)).put(INDEX, copy);
  })));
  let back = null;
  try { const { r } = await Promise.race([net, later(WAIT)]); if (!bad(r)) return r; back = r; } catch (err) { /* sin internet o lento */ }
  const hit = await (await caches.open(SHELL)).match(INDEX);
  return hit || back || (await net).r;
}
// Archivos propios: los que llevan versión (?v=), la tipografía y los íconos no cambian → primero lo guardado. El resto, primero internet.
const fixed = u => u.searchParams.has('v') || /\/(fonts|splash)\/|\/logo-[^/]+$/.test(u.pathname);
async function own(e, req, u) {
  if (fixed(u)) {
    const c = await caches.open(SHELL), hit = await c.match(req);
    if (hit) return hit;
    const r = await fetch(req);
    if (KNOWN.has(req.url)) store(e, SHELL, req, r);   // solo lo que es de esta versión (lo de una versión nueva no se mezcla)
    return r;
  }
  return netFirst(e, req, SHELL, true);
}
// Primero internet, y si no hay (o tarda, o el servidor falla), lo último que se guardó
async function netFirst(e, req, name, loose) {
  const net = ask(req); net.catch(() => {});
  e.waitUntil(quiet(net.then(async ({ copy }) => { if (copy) { await (await caches.open(name)).put(req, copy); await trim(name); } })));
  let back = null;
  try { const { r } = await Promise.race([net, later(WAIT)]); if (!bad(r)) { return r; } back = r; } catch (err) { /* sin internet o lento */ }
  const c = await caches.open(name);
  const hit = (await c.match(req)) || (loose ? await c.match(req, { ignoreSearch: true }) : null);
  if (hit) return hit;
  if (back) return back;
  try { return (await net).r; } catch (err) { return loose ? Response.error() : Promise.reject(err); }
}
// Lo que no cambia (pedacitos del mapa, tipografías del mapa): primero lo guardado
async function cacheFirst(e, req, name, refetch, comprobada) {
  const c = await caches.open(name), hit = await c.match(req);
  if (hit) return hit;
  const r = await (refetch ? refetch(req) : fetch(req));
  store(e, name, req, r, comprobada);
  return r;
}
// Datos de una ciudad: el nombre lleva la huella de su contenido, así que lo guardado nunca queda viejo → primero lo guardado.
// Sin copia y sin internet: error de red (el cargador de la página lo ve como «no bajó» y avisa; nunca una página falsa).
async function cityFile(e, req) {
  const c = await caches.open(CIT), hit = await c.match(req);
  if (hit) return hit;
  try { const r = await fetch(req); store(e, CIT, req, r); return r; } catch (err) { return Response.error(); }
}
// Fotos de Wikimedia: se piden con CORS para poder comprobar que llegaron bien y guardarlas con su tamaño real (una respuesta «opaca» ocupa mucho más lugar).
// Si ese pedido falla (un error de Wikimedia a veces viene sin los permisos de CORS), se deja pasar el pedido de la propia página: la foto se ve si llegó, pero esa respuesta
// no se puede revisar (podría ser un error 429) y por eso no se guarda (cacheFirst con «comprobada»). Hasta la v58.17 sí se guardaba y, como las fotos salen primero de lo
// guardado, un error pasajero dejaba esa foto rota para siempre.
const corsFetch = req => fetch(req.url, { mode: 'cors', credentials: 'omit' }).catch(() => fetch(req));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === self.location.origin) {
    if (!u.pathname.startsWith(ROOT)) return;        // lo que no es de esta app (otra ruta del mismo dominio) no se toca
    if (req.mode === 'navigate' && (u.pathname === ROOT || u.pathname === ROOT + 'index.html')) return e.respondWith(page(e, req));
    if (u.pathname.startsWith(CITY)) return e.respondWith(cityFile(e, req));
    return e.respondWith(own(e, req, u));
  }
  if (MAP_HOSTS.includes(u.host)) {
    // el estilo y el índice de pedacitos cambian de vez en cuando; los pedacitos y las tipografías, no
    return e.respondWith(TILE_RE.test(u.pathname) ? cacheFirst(e, req, MAP) : netFirst(e, req, MAP));
  }
  if (IMG_HOSTS.includes(u.host)) return e.respondWith(cacheFirst(e, req, IMG, corsFetch, true));
  if (API_HOSTS.includes(u.host)) return e.respondWith(netFirst(e, req, API));
  // Las cuentas (Supabase: ingreso, datos de cada persona, archivos): jamás se guardan ni se sirven de un caché; siempre directo a internet
  if (u.hostname.endsWith('.supabase.co')) return;
  // Código de otro sitio: solo lo que esta versión listó de antemano (dirección exacta). Cualquier otro script o estilo va directo a internet y no se guarda.
  if (PINNED.has(req.url) && (req.destination === 'script' || req.destination === 'style')) return e.respondWith(cacheFirst(e, req, EXT));
  // lo demás (cotización, rutas a pie, buscador de direcciones) va directo a internet
});
