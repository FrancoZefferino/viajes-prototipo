// Service worker (incidencias 22, 23, 24): se carga public/sw.js en un entorno falso (cachés, fetch y eventos controlados)
import { t, done } from './fakeenv.mjs';
import fs from 'node:fs';
import vm from 'node:vm';

const SRC = fs.readFileSync(process.env.SW_SRC || new URL('../../public/sw.js', import.meta.url), 'utf8');
const ORIGIN = 'https://x.test';
const norm = r => (typeof r === 'string' ? r : r.url);
const noQ = u => u.split('?')[0];

class FakeCache {
  constructor() { this.m = new Map(); }
  async match(req, o = {}) {
    const u = norm(req);
    if (this.m.has(u)) return this.m.get(u).clone();
    if (o.ignoreSearch) for (const [k, v] of this.m) if (noQ(k) === noQ(u)) return v.clone();
    return undefined;
  }
  async put(req, res) { if (res.status === 206) throw new TypeError('206'); this.m.set(norm(req), res.clone()); }
  async add(req) { const r = await FakeCache.fetch(req); if (!r.ok) throw new TypeError('add ' + r.status); await this.put(req, r); }   // (solo lo usan versiones anteriores del worker)
  async keys() { return [...this.m.keys()].map(u => new Request(u)); }
  async delete(req) { return this.m.delete(norm(req)); }
}
function mkCaches() {
  const maps = new Map();
  return {
    maps,
    async open(n) { if (!maps.has(n)) maps.set(n, new FakeCache()); return maps.get(n); },
    async has(n) { return maps.has(n); },
    async keys() { return [...maps.keys()]; },
    async delete(n) { return maps.delete(n); },
  };
}
const html = v => `<html><script src="app.js?v=${v}"></script></html>`;

// Arma un entorno: { run(type) , fetchEv(url, init), caches, net (rutas), sw (el contexto) }
function env({ root = '/app/', version = '9', files, net = {}, cdn = [] } = {}) {
  files = files || ['./', 'index.html', 'manifest.webmanifest', 'app.js?v=' + version, 'style.css?v=' + version, 'vendor/ml.js?v=1'];
  const src = SRC.replace("'__VERSION__'", JSON.stringify(version)).replace('= __FILES__;', '= ' + JSON.stringify(files) + ';').replace('= __CDN__;', '= ' + JSON.stringify(cdn) + ';');
  const listeners = {}, caches = mkCaches(), log = [];
  const e = { caches, net, log, calls: { skip: 0, claim: 0 }, listeners };
  const routes = { ...net };
  e.routes = routes;
  const doFetch = async (input, init) => {
    const url = norm(input); log.push(url);
    const r = routes[url] !== undefined ? routes[url] : routes[url.replace(ORIGIN, '')];
    const res = typeof r === 'function' ? await r(url, init) : r;   // v58.18: la función recibe también las opciones del pedido (por ejemplo mode: 'cors')
    if (res === undefined) return new Response('no', { status: 404 });
    if (res instanceof Error) throw res;
    if (res && res.raw) return res.raw();                              // v58.18: una respuesta ya armada (una «opaca», que un Response de verdad no puede imitar)
    if (res && res.delay) await new Promise(ok => setTimeout(ok, res.delay));
    if (res && res.err) throw new TypeError('Failed to fetch');
    return new Response(res.body !== undefined ? res.body : 'ok', { status: res.status || 200, headers: res.headers || {} });
  };
  FakeCache.fetch = doFetch;
  const self = {
    location: new URL(ORIGIN + root + 'sw.js'),
    addEventListener: (type, fn) => { (listeners[type] = listeners[type] || []).push(fn); },
    skipWaiting: async () => { e.calls.skip++; },
    clients: { claim: async () => { e.calls.claim++; } },
  };
  const ctx = vm.createContext({ self, caches, fetch: doFetch, Request, Response, URL, setTimeout: (f, ms) => setTimeout(f, ms >= 4000 ? 60 : ms), clearTimeout, console, Promise, JSON, Set, Map, Error, TypeError, Object, Math });
  vm.runInContext(src, ctx);
  e.dispatch = async (type, extra = {}) => {
    const ev = { waits: [], ...extra, waitUntil(p) { this.waits.push(p); }, respondWith(p) { this.p = Promise.resolve(p); this.responded = true; } };
    for (const fn of listeners[type] || []) fn(ev);
    return ev;
  };
  e.install = async () => { const ev = await e.dispatch('install'); await Promise.all(ev.waits); };
  e.activate = async () => { const ev = await e.dispatch('activate'); await Promise.all(ev.waits); };
  e.fetchEv = async (path, init = {}) => {
    const url = path.startsWith('http') ? path : ORIGIN + root + path;
    const ev = await e.dispatch('fetch', { request: { url, method: 'GET', mode: init.mode || 'cors', destination: init.destination || '' } });
    if (!ev.responded) return { ev, ignored: true };
    let res, err = null;
    try { res = await ev.p; } catch (x) { err = x; }
    await Promise.all(ev.waits);
    return { ev, res, err, text: res && res.body !== undefined ? await res.clone().text().catch(() => null) : null };
  };
  e.msg = async data => {
    let out; const ev = await e.dispatch('message', { data, ports: [{ postMessage: v => { out = v; } }] });
    await Promise.all(ev.waits); return out;
  };
  return e;
}
const A = v => ({ [ORIGIN + '/app/']: { body: html(v) }, [ORIGIN + '/app/index.html']: { body: html(v) }, [ORIGIN + '/app/manifest.webmanifest']: { body: '{}' }, [ORIGIN + '/app/app.js?v=' + v]: { body: 'js' + v }, [ORIGIN + '/app/style.css?v=' + v]: { body: 'css' }, [ORIGIN + '/app/vendor/ml.js?v=1']: { body: 'ml' } });
const SH = v => 'et:/app/:shell-' + v;
const names = e => e.caches.keys();
const ents = async (e, n) => (await (await e.caches.open(n)).keys()).map(r => r.url.replace(ORIGIN, ''));
const nFotos = async e => { let n = 0; for (const k of await names(e)) if (/:img-v\d+$/.test(k)) n += (await ents(e, k)).length; return n; };   // v58.18: cuántas fotos hay guardadas (en la caché de fotos que sea)
const txt = async (e, n, p) => { const r = await (await e.caches.open(n)).match(ORIGIN + p); return r ? r.text() : null; };

// ======================= 24: instalación entera o nada =======================
{
  const e = env({ net: A('9') });
  await e.install();
  const ks = await names(e);
  t(ks.includes(SH('9')), '24: la versión se guarda en su propio lugar (et:/ruta/:shell-9)', ks);
  const en = await ents(e, SH('9'));
  t(en.length === 7 && en.includes('/app/__listo__'), '24: 6 archivos + la marca «versión entera»', en);
  t(e.calls.skip === 1, '24: recién entera se pide pasar a usarla');
}
{
  const e = env({ net: A('9') });
  // había una versión anterior entera
  const old = await e.caches.open(SH('8')); await old.put(ORIGIN + '/app/index.html', new Response(html('8'))); await old.put(ORIGIN + '/app/__listo__', new Response('{}'));
  e.routes[ORIGIN + '/app/app.js?v=9'] = { status: 500 };
  let err = null; try { await e.install(); } catch (x) { err = x; }
  t(!!err, '24: si un archivo falla, la instalación de la versión nueva falla', err && err.message);
  t(!(await names(e)).includes(SH('9')), '24: no queda la versión nueva a medias', await names(e));
  t((await ents(e, SH('8'))).length === 2 && e.calls.skip === 0, '24: la versión anterior queda intacta y no se reemplaza');
  // una conexión que se corta en el medio
  e.routes[ORIGIN + '/app/app.js?v=9'] = { err: true }; err = null; try { await e.install(); } catch (x) { err = x; }
  t(!!err && !(await names(e)).includes(SH('9')), '24: conexión cortada a la mitad: tampoco queda a medias');
}
{
  const e = env({ net: { ...A('9'), [ORIGIN + '/app/index.html']: { body: html('8') }, [ORIGIN + '/app/']: { body: html('8') } } });
  let err = null; try { await e.install(); } catch (x) { err = x; }
  t(!!err && !(await names(e)).includes(SH('9')), '24: si la página que baja es de otra versión (despliegue a medias), no se instala', err && err.message);
}
{
  // restos de un intento viejo que se cortó: se descartan al reintentar
  const e = env({ net: A('9') });
  const half = await e.caches.open(SH('9')); await half.put(ORIGIN + '/app/app.js?v=9', new Response('viejo'));
  await e.install();
  t((await txt(e, SH('9'), '/app/app.js?v=9')) === 'js9', '24: se reintenta desde cero (no se aprovecha lo que quedó a medias)');
}
// activar: la anterior se suelta solo si la nueva está entera
{
  const e = env({ net: A('9') });
  const old = await e.caches.open(SH('8')); await old.put(ORIGIN + '/app/index.html', new Response(html('8'))); await old.put(ORIGIN + '/app/__listo__', new Response('{}'));
  await e.install(); await e.activate();
  const ks = await names(e);
  t(!ks.includes(SH('8')) && ks.includes(SH('9')) && e.calls.claim === 1, '24: al activar, se suelta la versión anterior y se toma el control', ks);
}
{
  const e = env({ net: A('9') });
  const old = await e.caches.open(SH('8')); await old.put(ORIGIN + '/app/index.html', new Response(html('8'))); await old.put(ORIGIN + '/app/__listo__', new Response('{}'));
  const half = await e.caches.open(SH('9')); await half.put(ORIGIN + '/app/index.html', new Response(html('9')));   // sin marca
  await e.activate();
  t((await names(e)).includes(SH('8')), '24: si la nueva NO está entera, la anterior no se borra');
}

// ======================= 23: nombres con la ruta, migración de los viejos =======================
{
  const e = env({ net: A('9') });
  const mk = async (n, ...u) => { const c = await e.caches.open(n); for (const x of u) await c.put(ORIGIN + x, new Response('v:' + x)); };
  await mk('et-shell-8', '/index.html'); await mk('et-ext-v1', '/x.js');
  await mk('et-map-v1', '/9/1/1.pbf', '/9/1/2.pbf'); await mk('et-img-v1', '/a.jpg'); await mk('et-api-v1', '/w/api.php?x=1');
  await mk('otro-sitio-cache', '/z'); await mk('et-algo-propio', '/z'); await mk('et:/otra-app/:map-v1', '/9/9/9.pbf'); await mk(SH('7'), '/viejo');
  await e.install(); await e.activate();
  const ks = await names(e);
  t(!ks.some(k => /^et-(shell-|ext-v1$|map-v1$|img-v1$|api-v1$)/.test(k)), '23: los cachés viejos sin ruta se retiran', ks);
  t(ks.includes('otro-sitio-cache') && ks.includes('et-algo-propio') && ks.includes('et:/otra-app/:map-v1'), '23: lo de otros sitios/apps no se toca', ks);
  t((await ents(e, 'et:/app/:map-v1')).length === 2 && (await ents(e, 'et:/app/:api-v1')).length === 1, '23: lo que ya habías visto (mapa y fichas) pasa al lugar nuevo', await names(e));
  // v58.18: antes pasaban también las fotos. Las de las versiones sin ruta se guardaban sin revisar (una respuesta «opaca» podía ser un error) y no se puede saber cuáles lo eran: se sueltan y se vuelven a ver cuando se abran
  t((await nFotos(e)) === 0, 'v58.18: 23: las fotos guardadas con los nombres viejos NO pasan al lugar nuevo (pudieron guardar errores)', await names(e));
  t(!ks.includes(SH('7')), '23: sus propias versiones anteriores sí se sueltan');
  t((await ents(e, 'et:/otra-app/:map-v1')).length === 1, '23: el mapa guardado de otra ruta queda como estaba');
}
{
  // dos apps en el mismo dominio, cada una en su ruta: los nombres no se pisan
  const a = env({ root: '/a/', net: Object.fromEntries(Object.entries(A('9')).map(([k, v]) => [k.replace('/app/', '/a/'), v])) });
  await a.install();
  t((await names(a)).every(k => k.startsWith('et:/a/:')), '23: todo lo que guarda lleva la ruta de la app', await names(a));
  const r = await a.fetchEv(ORIGIN + '/b/app.js?v=9');
  t(r.ignored === true, '23: pedidos de otra ruta del mismo dominio no se atienden');
}

// ======================= 22: errores del servidor =======================
async function ready(extra = {}) {
  const e = env({ net: { ...A('9'), ...extra } });
  await e.install(); await e.activate();
  return e;
}
{
  const e = await ready();
  const idx0 = await txt(e, SH('9'), '/app/index.html');
  // la página: 503 → lo guardado
  e.routes[ORIGIN + '/app/'] = { status: 503, body: 'Service Unavailable' };
  let r = await e.fetchEv('', { mode: 'navigate' });
  t(r.res.status === 200 && r.text === html('9'), '22: página con HTTP 503 → se muestra lo guardado', r.text);
  t((await txt(e, SH('9'), '/app/index.html')) === idx0, '22: el 503 no se guarda ni pisa lo guardado');
  for (const code of [500, 502, 504, 408, 429]) { e.routes[ORIGIN + '/app/'] = { status: code, body: 'x' }; r = await e.fetchEv('', { mode: 'navigate' }); t(r.res.status === 200 && r.text === html('9'), `22: página con HTTP ${code} → lo guardado`); }
  e.routes[ORIGIN + '/app/'] = { err: true }; r = await e.fetchEv('', { mode: 'navigate' });
  t(r.res.status === 200 && r.text === html('9'), '22: página sin internet → lo guardado');
  e.routes[ORIGIN + '/app/'] = { delay: 400, body: html('9') }; r = await e.fetchEv('', { mode: 'navigate' });
  t(r.res.status === 200 && r.text === html('9'), '22: página con internet lenta → lo guardado');
  // 404: tal cual, sin guardar ni borrar
  e.routes[ORIGIN + '/app/'] = { status: 404, body: 'nada' }; r = await e.fetchEv('', { mode: 'navigate' });
  t(r.res.status === 404 && (await txt(e, SH('9'), '/app/index.html')) === idx0, '22: 404 se muestra tal cual, no se guarda y no borra lo guardado', r.res.status);
  // página de una versión nueva: se muestra pero NO se mezcla con lo guardado
  e.routes[ORIGIN + '/app/'] = { body: html('10') }; r = await e.fetchEv('', { mode: 'navigate' });
  t(r.text === html('10') && (await txt(e, SH('9'), '/app/index.html')) === idx0, '22/24: la página de una versión nueva se muestra pero no pisa la guardada (no mezcla versiones)');
  // misma versión: se refresca y queda atado al evento
  e.routes[ORIGIN + '/app/'] = { body: html('9') + '<!--n-->' }; r = await e.fetchEv('', { mode: 'navigate' });
  t(r.ev.waits.length >= 1 && (await txt(e, SH('9'), '/app/index.html')) === html('9') + '<!--n-->', '22: guardar la página va atado a waitUntil', r.ev.waits.length);
  // sin nada guardado y con 503: se devuelve el 503 (no se inventa)
  const f = env({ net: { [ORIGIN + '/app/']: { status: 503, body: 'caído' } } });
  r = await f.fetchEv('', { mode: 'navigate' });
  t(r.res.status === 503, '22: sin nada guardado y con 503, se devuelve el 503 real', r.res && r.res.status);
}
{
  const e = await ready();
  // archivos propios sin versión (manifest)
  e.routes[ORIGIN + '/app/manifest.webmanifest'] = { status: 503, body: 'err' };
  let r = await e.fetchEv('manifest.webmanifest');
  t(r.res.status === 200 && r.text === '{}', '22: archivo propio con 503 → lo guardado', r.res.status);
  t((await txt(e, SH('9'), '/app/manifest.webmanifest')) === '{}', '22: el error no se guarda');
  e.routes[ORIGIN + '/app/manifest.webmanifest'] = { body: '{"n":1}' }; r = await e.fetchEv('manifest.webmanifest');
  t(r.ev.waits.length >= 1 && (await txt(e, SH('9'), '/app/manifest.webmanifest')) === '{"n":1}', '22: lo nuevo que llega se guarda atado a waitUntil');
  e.routes[ORIGIN + '/app/legal/x.html'] = { status: 404, body: 'no' }; r = await e.fetchEv('legal/x.html');
  t(r.res.status === 404 && !(await ents(e, SH('9'))).includes('/app/legal/x.html'), '22: 404 de un archivo: se muestra y no se guarda');
  e.routes[ORIGIN + '/app/legal/y.html'] = { status: 403, body: 'no' }; r = await e.fetchEv('legal/y.html');
  t(r.res.status === 403 && !(await ents(e, SH('9'))).includes('/app/legal/y.html'), '22: 401/403 (sin permiso): se muestra y no se guarda');
  e.routes[ORIGIN + '/app/legal/z.html'] = { status: 503, body: 'no' }; r = await e.fetchEv('legal/z.html');
  t(r.res.status === 503 && !(await ents(e, SH('9'))).includes('/app/legal/z.html'), '22: 503 de algo que nunca se guardó: se devuelve el 503 y no se guarda');
  // archivos con versión: primero lo guardado; los de otra versión no se mezclan
  e.log.length = 0; r = await e.fetchEv('app.js?v=9');
  t(r.text === 'js9' && e.log.length === 0, '22: archivo con versión: sale de lo guardado sin pedir nada');
  e.routes[ORIGIN + '/app/app.js?v=10'] = { body: 'js10' }; r = await e.fetchEv('app.js?v=10');
  t(r.text === 'js10' && !(await ents(e, SH('9'))).includes('/app/app.js?v=10'), '22/24: un archivo de otra versión se sirve pero no se guarda junto a los de esta');
  await (await e.caches.open(SH('9'))).delete(ORIGIN + '/app/style.css?v=9');
  r = await e.fetchEv('style.css?v=9');
  t(r.text === 'css' && (await ents(e, SH('9'))).includes('/app/style.css?v=9') && r.ev.waits.length >= 1, '22: si falta uno de esta versión, se baja y se completa lo guardado');
  e.routes[ORIGIN + '/app/style.css?v=9'] = { status: 503, body: 'x' }; await (await e.caches.open(SH('9'))).delete(ORIGIN + '/app/style.css?v=9');
  r = await e.fetchEv('style.css?v=9');
  t(r.res.status === 503 && !(await ents(e, SH('9'))).includes('/app/style.css?v=9'), '22: 503 de uno que falta: no se guarda el error');
}
{
  const e = await ready();
  const MAPH = 'https://tiles.openfreemap.org';
  // pedacitos del mapa: primero lo guardado; errores no se guardan
  e.routes[MAPH + '/t/1.pbf'] = { status: 503, body: 'x' };
  let r = await e.fetchEv(MAPH + '/t/1.pbf');
  t(r.res.status === 503 && (await ents(e, 'et:/app/:map-v1')).length === 0, '22: pedacito de mapa con 503: se devuelve y NO se guarda');
  e.routes[MAPH + '/t/1.pbf'] = { body: 'tile' }; r = await e.fetchEv(MAPH + '/t/1.pbf');
  t(r.ev.waits.length >= 1 && (await ents(e, 'et:/app/:map-v1')).length === 1, '22: pedacito bueno se guarda atado a waitUntil');
  e.log.length = 0; r = await e.fetchEv(MAPH + '/t/1.pbf'); t(e.log.length === 0 && r.text === 'tile', '22: la segunda vez sale de lo guardado');
  // estilo: network-first
  e.routes[MAPH + '/styles/liberty'] = { body: '{"s":1}' }; await e.fetchEv(MAPH + '/styles/liberty');
  e.routes[MAPH + '/styles/liberty'] = { status: 503, body: 'x' }; r = await e.fetchEv(MAPH + '/styles/liberty');
  t(r.res.status === 200 && r.text === '{"s":1}', '22: estilo del mapa con 503 → el último guardado', r.text);
  e.routes[MAPH + '/styles/liberty'] = { err: true }; r = await e.fetchEv(MAPH + '/styles/liberty');
  t(r.text === '{"s":1}', '22: estilo del mapa sin internet → el último guardado');
  e.routes['https://en.wikipedia.org/w'] = { status: 503, body: 'x' }; r = await e.fetchEv('https://en.wikipedia.org/w');
  t(r.res.status === 503 && (await ents(e, 'et:/app/:api-v1')).length === 0, '22: ficha con 503 y sin guardado: se devuelve el error, no se guarda');
  e.routes['https://en.wikipedia.org/w'] = { body: '{"a":1}' }; await e.fetchEv('https://en.wikipedia.org/w');
  e.routes['https://en.wikipedia.org/w'] = { status: 502, body: 'x' }; r = await e.fetchEv('https://en.wikipedia.org/w');
  t(r.text === '{"a":1}', '22: ficha con 502 → la última guardada');
  e.routes['https://upload.wikimedia.org/a.jpg'] = { status: 500, body: 'x' }; r = await e.fetchEv('https://upload.wikimedia.org/a.jpg');
  t((await nFotos(e)) === 0, '22: foto con error no se guarda (en ninguna caché de fotos)', await names(e));   // v58.18: antes miraba img-v1, que desde esta versión siempre está vacía; nFotos mira todas las de fotos
}

// ======================= v58.18: fotos de Wikimedia =======================
// Un error pasajero de Wikimedia no puede quedar guardado como si fuera la foto. El pedido con CORS (el que se puede revisar) se guarda solo si llegó bien. Si ese pedido falla (un error
// de Wikimedia a veces viene sin los permisos de CORS), se deja pasar el pedido de la propia página: la foto se ve si llegó, pero esa respuesta «opaca» no se puede revisar (puede ser
// un error 429) y por eso nunca se guarda: hasta la v58.17 quedaba guardada y, como las fotos salen primero de lo guardado, la foto no volvía a bajar nunca.
{
  const F = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/X.jpg/960px-X.jpg', IMGC = 'et:/app/:img-v2';
  const opaca = () => ({ type: 'opaque', ok: false, status: 0, clone: () => opaca() });
  const e = await ready();
  let pedidos = [];
  e.routes[F] = (u, init) => { pedidos.push(init && init.mode ? init.mode : 'de la página'); return init && init.mode === 'cors' ? { err: true } : { raw: opaca }; };   // sin CORS falla; el pedido de la página llega «opaco»
  let r = await e.fetchEv(F);
  t(r.res && r.res.type === 'opaque' && pedidos.join() === 'cors,de la página', 'v58.18: foto de Wikimedia: pide con CORS y, si falla, deja pasar el pedido de la página (la foto se ve si llegó)', [pedidos, r.res && r.res.type]);
  t((await nFotos(e)) === 0, 'v58.18: …pero esa respuesta «opaca» (puede ser un error 429 que no se puede revisar) NO se guarda', await names(e));
  e.routes[F] = { body: 'jpg', headers: { 'content-type': 'image/jpeg' } }; e.log.length = 0;
  r = await e.fetchEv(F);
  t(r.text === 'jpg' && e.log.includes(F), 'v58.18: la próxima vez la pide de nuevo a internet (el error pasajero no quedó pegado) y llega la foto', [r.text, e.log]);
  t((await ents(e, IMGC)).length === 1, 'v58.18: la foto que llegó bien se guarda, en la caché de fotos nueva (img-v2)', await names(e));
  e.log.length = 0; r = await e.fetchEv(F);
  t(e.log.length === 0 && r.text === 'jpg', 'v58.18: y la segunda vez sale de lo guardado, sin pedirla otra vez');
  for (const st of [429, 403, 500, 503]) {
    const G = 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Y.jpg/960px-Y' + st + '.jpg';
    e.routes[G] = { status: st, body: 'x' }; r = await e.fetchEv(G);
    t(r.res.status === st && !(await ents(e, IMGC)).includes(G) && (await ents(e, IMGC)).length === 1, `v58.18: foto con error ${st}: se devuelve tal cual y NO se guarda`, await ents(e, IMGC));
  }
}
// v58.20: desde el 17/12/2026 la API de Wikipedia manda las miniaturas desde thumb.wikimedia.org, con «?utm_…» al final. El service worker las trata igual que las de
// upload.wikimedia.org: las pide con CORS, guarda solo las que llegaron bien (en img-v2, con su consulta) y la vez siguiente salen de lo guardado (se ven sin conexión).
{
  const F = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Colosseo_2020.jpg/250px-Colosseo_2020.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail', IMGC = 'et:/app/:img-v2';
  const e = await ready();
  const modos = [];
  e.routes[F] = (u, init) => { modos.push(init && init.mode ? init.mode : 'de la página'); return { body: 'webp', headers: { 'content-type': 'image/webp' } }; };
  let r = await e.fetchEv(F, { destination: 'image', mode: 'no-cors' });
  t(!r.ignored && r.text === 'webp' && modos[0] === 'cors', 'v58.20: una miniatura de thumb.wikimedia.org la atiende el service worker y la pide con CORS', [r.ignored, r.text, modos]);
  t((await ents(e, IMGC)).includes(F), 'v58.20: …y queda guardada en la caché de fotos (img-v2), con su ?utm_…', await ents(e, IMGC));
  e.log.length = 0; r = await e.fetchEv(F, { destination: 'image', mode: 'no-cors' });
  t(e.log.length === 0 && r.text === 'webp', 'v58.20: la vez siguiente sale de lo guardado, sin pedirla otra vez (se ve sin conexión)', e.log);
  for (const st of [400, 429, 403]) {
    const G = F.replace('250px-', st + '-250px-');
    e.routes[G] = { status: st, body: 'x' }; r = await e.fetchEv(G, { destination: 'image', mode: 'no-cors' });
    t(r.res && r.res.status === st && !(await ents(e, IMGC)).includes(G), `v58.20: una miniatura de thumb.wikimedia.org con error ${st} se devuelve tal cual y NO se guarda`, await ents(e, IMGC));
  }
}
{
  // la caché de fotos de las versiones hasta la 58.17 (img-v1) se suelta al activar la nueva: pudo haber guardado errores
  const e = env({ net: A('9') });
  const c = await e.caches.open('et:/app/:img-v1'); await c.put(ORIGIN + '/roto.jpg', new Response('error 429')); await c.put(ORIGIN + '/otra.jpg', new Response('jpg'));
  await e.install(); await e.activate();
  const ks = await names(e);
  t(!ks.includes('et:/app/:img-v1') && (await nFotos(e)) === 0, 'v58.18: al activar la versión nueva se suelta la caché de fotos de antes (img-v1), con lo que hubiera guardado mal', ks);
  const o = env({ root: '/otra-app/', net: Object.fromEntries(Object.entries(A('9')).map(([k, v]) => [k.replace('/app/', '/otra-app/'), v])) });
  const co = await o.caches.open('et:/app/:img-v1'); await co.put(ORIGIN + '/x.jpg', new Response('jpg'));
  await o.install(); await o.activate();
  t((await names(o)).includes('et:/app/:img-v1'), 'v58.18: …y solo la de esta app: lo que guardó otra ruta del mismo dominio no se toca');
}

// ======================= 21: estado verificable =======================
{
  const e = await ready();
  let s = await e.msg({ t: 'estado' });
  t(s && s.version === '9' && s.listo === true && s.falta === 0 && s.total === 6, '21: el service worker informa versión y que está entero', JSON.stringify(s));
  await (await e.caches.open(SH('9'))).delete(ORIGIN + '/app/vendor/ml.js?v=1');
  s = await e.msg({ t: 'estado' });
  t(s.listo === false && s.falta === 1, '21: si falta un archivo esencial (MapLibre), NO está listo', JSON.stringify(s));
  s = await e.msg({ t: 'estado', reparar: true });
  t(s.listo === true && s.reparados === 1, '21: se puede completar lo que falta', JSON.stringify(s));
  await (await e.caches.open(SH('9'))).delete(ORIGIN + '/app/index.html');
  e.routes[ORIGIN + '/app/index.html'] = { body: html('10') };
  s = await e.msg({ t: 'estado', reparar: true });
  t(s.listo === false && s.falta === 1, '21/24: completar no trae una página de otra versión', JSON.stringify(s));
  await (await e.caches.open(SH('9'))).delete(ORIGIN + '/app/__listo__');
  e.routes[ORIGIN + '/app/index.html'] = { body: html('9') };
  s = await e.msg({ t: 'estado', reparar: true });
  t(s.listo === false, '21: sin la marca de versión entera no está lista', JSON.stringify(s));
}
// ======================= v58: las cuentas (Supabase) nunca pasan por el service worker =======================
{
  // Sesiones, códigos y datos de cada persona jamás se guardan en un caché del dispositivo ni se sirven de uno:
  // van siempre directo a internet, aunque el pedido sea de tipo «script» o «style» (lo que antes se guardaba de terceros).
  const e = await ready();
  const H = 'https://tqdwdufcxlhxepeftgao.supabase.co';
  e.routes[H + '/auth/v1/user'] = { body: '{"id":"x"}' };
  for (const [u, dest] of [[H + '/auth/v1/user', ''], [H + '/auth/v1/user', 'script'], [H + '/functions/v1/walk-route', 'style'], ['https://otro.supabase.co/rest/v1/trips?select=*', ''], [H + '/storage/v1/object/sign/attachments/x', 'image'], ['https://x.supabase.co/a.js', 'script']]) {
    const r = await e.fetchEv(u, { destination: dest });
    t(r.ignored === true, `v58: ${u.replace('https://', '')} (${dest || 'fetch'}) va directo a internet, sin pasar por el service worker`);
  }
  const todo = [];
  for (const n of await names(e)) for (const u of await ents(e, n)) todo.push(u);
  t(!todo.some(u => /supabase/.test(u)), 'v58: nada de Supabase queda guardado en ningún caché del dispositivo', todo.filter(u => /supabase/.test(u)));
  // v58.17 (A5): CAMBIÓ A PROPÓSITO. Hasta la v58.16 el resto de los scripts y estilos de terceros se «seguía atendiendo como antes»: se guardaban y se servían primero de la caché
  // (la prueba pedía c.ignored !== true). Era el agujero: un script inyectado de cualquier sitio quedaba guardado para siempre. Ahora van directo a internet y no se guardan.
  e.routes['https://cdn.otro.test/lib.js'] = { body: 'js' }; e.routes['https://cdn.otro.test/lib.css'] = { body: 'css' };
  for (const [u, dest] of [['https://cdn.otro.test/lib.js', 'script'], ['https://cdn.otro.test/lib.css', 'style']]) {
    const c = await e.fetchEv(u, { destination: dest });
    t(c.ignored === true, `v58.17 (A5): ${u.replace('https://', '')} (${dest}), de otro sitio, va directo a internet, sin pasar por el service worker`);
  }
  const afuera = [];
  for (const n of await names(e)) for (const u of await ents(e, n)) if (/otro\.test/.test(u)) afuera.push(u);
  t(afuera.length === 0, 'v58.17 (A5): nada de otro sitio queda guardado en ningún caché', afuera);
}
// ======================= v58.8: los archivos de ciudad (docs/ciudades/…) tienen su propia caché y sobreviven a las versiones =======================
{
  const C1 = 'ciudades/paris.1a2b3c4d.js', C2 = 'ciudades/roma.5e6f7a8b.js', U1 = ORIGIN + '/app/' + C1, U2 = ORIGIN + '/app/' + C2, CIT = 'et:/app/:ciudades-v1';
  const e = env({ net: { ...A('9'), [U1]: { body: 'self.__BC=1' }, [U2]: { body: 'self.__BC=2' } } });
  await e.install(); await e.activate();
  e.log.length = 0;
  const a = await e.fetchEv(C1), b = await e.fetchEv(C1);
  t(a.res && a.res.status === 200 && b.res && b.res.status === 200 && b.text === 'self.__BC=1', 'v58.8: el archivo de una ciudad se sirve (y la segunda vez, igual)', [a.err && a.err.message, b.text]);
  t(e.log.filter(u => u === U1).length === 1, 'v58.8: pedido dos veces va una sola vez a internet', e.log);
  t((await ents(e, CIT)).includes('/app/' + C1), 'v58.8: queda en su propia caché (et:/ruta/:ciudades-v1)', await names(e));
  t(!(await ents(e, SH('9'))).some(u => u.includes('ciudades/')), 'v58.8: no entra en la caché de la versión (la precarga sigue siendo solo la app)', await ents(e, SH('9')));
  // sin internet: lo guardado se sirve; lo que nunca se guardó da error de red (el cargador lo ve como «no bajó»)
  e.routes[U1] = { err: true }; e.routes[U2] = { err: true };
  const off = await e.fetchEv(C1);
  t(off.res && off.res.status === 200 && off.text === 'self.__BC=1', 'v58.8: sin internet, la ciudad ya guardada se abre igual', [off.err && off.err.message, off.text]);
  const no = await e.fetchEv(C2);
  t(!!no.err || (no.res && (no.res.type === 'error' || no.res.status === 0)), 'v58.8: sin internet y sin copia: error de red (no una página falsa)', [no.res && no.res.status, no.err && no.err.message]);
  t(!(await ents(e, CIT)).includes('/app/' + C2), 'v58.8: lo que falló no se guarda');
  // una versión nueva de la app: se suelta la versión vieja, pero las ciudades guardadas quedan
  const e2 = env({ version: '10', net: A('10') });
  e2.caches.maps.set(CIT, e.caches.maps.get(CIT)); e2.caches.maps.set(SH('9'), e.caches.maps.get(SH('9')));
  await e2.install(); await e2.activate();
  const ks = await names(e2);
  t(!ks.includes(SH('9')) && ks.includes(SH('10')), 'v58.8: la versión vieja se suelta al activarse la nueva', ks);
  t((await ents(e2, CIT)).includes('/app/' + C1), 'v58.8: el archivo de ciudad sigue guardado después de activarse la versión nueva', ks);
  // un archivo de ciudad con error del servidor no se guarda
  const e3 = env({ net: { ...A('9'), [U1]: { status: 500, body: 'x' } } });
  await e3.install(); await e3.activate();
  const f = await e3.fetchEv(C1);
  t(f.res && f.res.status === 500 && !(await ents(e3, CIT)).includes('/app/' + C1), 'v58.8: una respuesta de error del servidor no se guarda como ciudad');
}
{
  // la precarga que arma el build no incluye los archivos de ciudad
  const built = fs.readFileSync(new URL('../../docs/sw.js', import.meta.url), 'utf8');
  const m = /const FILES = (\[[\s\S]*?\]);/.exec(built);
  const files = m ? JSON.parse(m[1]) : null;
  t(Array.isArray(files) && files.length > 5, 'v58.8: el sw.js armado trae la lista de la app', files && files.length);
  t(files && !files.some(u => /ciudades\//.test(u)), 'v58.8: la precarga (FILES) no incluye ciudades/', files && files.filter(u => /ciudades\//.test(u)));
}
{
  // más de 600 entradas: se sueltan las más viejas (se revisa cada 25 respuestas guardadas)
  const net = { ...A('9') }; for (let i = 0; i < 650; i++) net[ORIGIN + '/app/ciudades/c' + i + '.js'] = { body: 'c' + i };
  const e = env({ net }); await e.install(); await e.activate();
  for (let i = 0; i < 650; i++) await e.fetchEv('ciudades/c' + i + '.js');
  const en = await ents(e, 'et:/app/:ciudades-v1');
  t(en.length === 600, 'v58.8: la caché de ciudades se recorta a 600 entradas', en.length);
  t(!en.includes('/app/ciudades/c0.js') && !en.includes('/app/ciudades/c49.js') && en.includes('/app/ciudades/c50.js') && en.includes('/app/ciudades/c649.js'), 'v58.8: se sueltan las más viejas y quedan las últimas');
}
{
  // la página puede pedir que se guarden de antemano las ciudades de sus viajes (para abrirlas sin internet)
  const C1 = 'ciudades/paris.1a2b3c4d.js', C2 = 'ciudades/roma.5e6f7a8b.js', C3 = 'ciudades/lima.9c9c9c9c.js', U1 = ORIGIN + '/app/' + C1, U2 = ORIGIN + '/app/' + C2, CIT = 'et:/app/:ciudades-v1';
  const e = env({ net: { ...A('9'), [U1]: { body: 'p' }, [U2]: { body: 'r' }, [ORIGIN + '/app/' + C3]: { status: 404 }, 'https://otro.test/ciudades/x.js': { body: 'x' } } });
  await e.install(); await e.activate();
  const r = await e.msg({ t: 'ciudades', urls: [C1, C2, C3, 'https://otro.test/ciudades/x.js', 'ciudades/../index.html', '../fuera.js', 'app.js?v=9', 42, null, C1] });
  t(r && r.guardadas === 2 && r.fallaron === 1, 'v58.8: «ciudades»: guarda las que bajan y cuenta las que no', r);
  t(r && r.omitidas >= 5, 'v58.8: «ciudades»: lo que no es un archivo de ciudad de esta app se ignora', r);
  const en = await ents(e, CIT);
  t(en.length === 2 && en.includes('/app/' + C1) && en.includes('/app/' + C2), 'v58.8: «ciudades»: quedan guardadas solo las dos válidas', en);
  e.log.length = 0;
  const r2 = await e.msg({ t: 'ciudades', urls: [C1, C2] });
  t(r2 && r2.ya === 2 && r2.guardadas === 0 && !e.log.some(u => u.includes('ciudades/')), 'v58.8: «ciudades»: lo que ya estaba guardado no se vuelve a pedir', [r2, e.log]);
  const r3 = await e.msg({ t: 'ciudades' });
  t(r3 && r3.guardadas === 0, 'v58.8: «ciudades» sin lista no rompe', r3);
}
// ======================= v58.17 (A5): el service worker no guarda ni sirve código de terceros que nadie listó =======================
{
  // Antes se guardaba (y se servía primero de la caché) CUALQUIER script o estilo de otro sitio: uno inyectado quedaba guardado para siempre.
  // Ahora solo se sirve de la caché lo que esta versión lista de antemano (CDN, con dirección exacta); todo lo demás va directo a internet.
  const EXTN = 'et:/app/:ext-v1', PIN = 'https://cdn.fijo.test/lib@1.2.3.js';
  const e = env({ cdn: [PIN], net: { ...A('9'), [PIN]: { body: 'js-fijo' }, 'https://cdn.fijo.test/otro.js': { body: 'otro' }, 'https://evil.test/x.js': { body: 'evil' }, 'https://evil.test/x.css': { body: 'evil-css' } } });
  await e.install(); await e.activate();
  t((await ents(e, EXTN)).includes(PIN), 'v58.17 (A5): lo que la versión lista en CDN se baja al instalar', await names(e));
  e.log.length = 0;
  const a = await e.fetchEv(PIN, { destination: 'script' });
  t(a.ignored !== true && a.text === 'js-fijo' && !e.log.includes(PIN), 'v58.17 (A5): lo listado se sirve de la caché, sin ir a internet', [a.ignored, a.text, e.log]);
  e.routes[PIN] = { err: true };
  const off = await e.fetchEv(PIN, { destination: 'script' });
  t(off.ignored !== true && off.text === 'js-fijo', 'v58.17 (A5): …y sin internet también', off.text);
  for (const [u, dest] of [['https://cdn.fijo.test/otro.js', 'script'], ['https://evil.test/x.js', 'script'], ['https://evil.test/x.css', 'style'], [PIN + '?v=2', 'script']]) {
    const r = await e.fetchEv(u, { destination: dest });
    t(r.ignored === true, `v58.17 (A5): ${u.replace('https://', '')} (${dest}) no está en la lista: va directo a internet, sin pasar por el service worker`);
  }
  const todo = [];
  for (const n of await names(e)) for (const u of await ents(e, n)) todo.push(u);
  t(!todo.some(u => /evil\.test|fijo\.test\/otro/.test(u)), 'v58.17 (A5): lo que no estaba en la lista no queda guardado en ningún caché', todo.filter(u => /evil\.test|fijo\.test\/otro/.test(u)));
}
{
  // Lo que dejó una versión anterior en la caché de terceros se suelta al activarse esta (si no, un script guardado antes seguiría sirviéndose)
  const EXTN = 'et:/app/:ext-v1', PIN = 'https://cdn.fijo.test/lib@1.2.3.js';
  const sucia = e => e.caches.open(EXTN).then(async c => { await c.put('https://evil.test/x.js', new Response('evil')); await c.put(PIN, new Response('js-fijo')); });
  const e0 = env({ net: A('9') }); await sucia(e0);
  await e0.install(); await e0.activate();
  t(!(await names(e0)).includes(EXTN), 'v58.17 (A5): sin lista de terceros, se suelta toda la caché de terceros que dejó una versión anterior', await names(e0));
  const e1 = env({ cdn: [PIN], net: { ...A('9'), [PIN]: { body: 'js-fijo' } } }); await sucia(e1);
  await e1.install(); await e1.activate();
  const en = await ents(e1, EXTN);
  t(en.length === 1 && en[0] === PIN, 'v58.17 (A5): con lista, queda solo lo listado (lo demás que había se suelta)', en);
}
{
  // «ciudades» solo acepta ciudades/<id>.<huella>.js de esta misma app (id en minúsculas y dígitos, huella de 8 hexadecimales), sin «?» ni «#», y hasta 400 por pedido
  const BUENO = 'ciudades/paris.1a2b3c4d.js', U = ORIGIN + '/app/', CIT = 'et:/app/:ciudades-v1';
  const raros = ['ciudades/paris.1a2b3c4d.js?x=1', 'ciudades/paris.1a2b3c4d.js#f', 'ciudades/otra/paris.1a2b3c4d.js', 'ciudades/sinhuella.js', 'ciudades/PARIS.1a2b3c4d.js', 'ciudades/paris.1A2B3C4D.js',
    'ciudades/paris.1a2b3c4.js', 'ciudades/paris.1a2b3c4d5.js', 'ciudades/pa%2fris.1a2b3c4d.js', 'ciudades/.1a2b3c4d.js', 'ciudades/paris.1a2b3c4d.json', 'ciudades/paris.1a2b3c4d.js.map',
    'ciudades/paris..js', 'ciudades/paris.1a2b3c4d.js/', 'ciudades/paris.1a2b3c4d.js?', 'ciudades/paris.1a2b3c4d.js#', 'ciudades/', 'ciudades', '//otro.test/app/ciudades/paris.1a2b3c4d.js', 'https://u:p@x.test/app/ciudades/paris.1a2b3c4d.js',
    'ciudades/%2e%2e/index.html', 'ciudades/pa ris.1a2b3c4d.js', 'ciudades/pa_ris.1a2b3c4d.js', 'ciudades/pa-ris.1a2b3c4d.js'];
  const net = { ...A('9'), [U + BUENO]: { body: 'p' } };
  for (const u of raros) { const h = new URL(u, U).href; if (!(h in net)) net[h] = { body: 'raro' }; }   // si el worker los pidiera, tendrían respuesta: se vería en el registro de pedidos (lo que ya existe, como index.html, no se pisa)
  const e = env({ net }); await e.install(); await e.activate(); e.log.length = 0;
  const r = await e.msg({ t: 'ciudades', urls: [BUENO, ...raros] });
  t(r && r.guardadas === 1 && r.omitidas === raros.length && r.fallaron === 0, 'v58.17 (A5): «ciudades»: de lo raro (con ?, #, carpetas, sin huella, mayúsculas, otro origen, claves en la dirección…) no guarda nada', r);
  t(e.log.filter(u => u.includes('/ciudades/')).join() === U + BUENO, 'v58.17 (A5): «ciudades»: ni siquiera lo pide a internet (solo se pidió el archivo válido)', e.log.filter(u => u.includes('/ciudades/')));
  const en = await ents(e, CIT);
  t(en.length === 1 && en[0] === '/app/' + BUENO, 'v58.17 (A5): «ciudades»: en la caché queda solo el archivo válido', en);
}
{
  const U = ORIGIN + '/app/';
  const muchas = Array.from({ length: 450 }, (_, i) => `ciudades/c${i}.${(0x10000000 + i).toString(16)}.js`);
  const net = { ...A('9') }; for (const u of muchas) net[U + u] = { body: 'x' };
  const e = env({ net }); await e.install(); await e.activate(); e.log.length = 0;
  const r = await e.msg({ t: 'ciudades', urls: muchas });
  t(r && r.guardadas === 400 && e.log.filter(u => u.includes('/ciudades/')).length === 400, 'v58.17 (A5): «ciudades»: el tope de 400 por pedido se mantiene', r);
}
{
  // la regla de la forma tiene que dejar pasar TODO lo que arma el build (si un día cambia el nombre de los archivos, esta prueba avisa antes de que «ciudades» deje de guardar)
  const U = ORIGIN + '/app/';
  const reales = fs.readdirSync(new URL('../../docs/ciudades/', import.meta.url)).filter(f => f.endsWith('.js')).map(f => 'ciudades/' + f).slice(0, 400);
  const net = { ...A('9') }; for (const u of reales) net[U + u] = { body: 'x' };
  const e = env({ net }); await e.install(); await e.activate();
  const r = await e.msg({ t: 'ciudades', urls: reales });
  t(reales.length >= 250 && r && r.omitidas === 0 && r.guardadas === reales.length, `v58.17 (A5): «ciudades» acepta todos los archivos de ciudad que arma el build (${reales.length})`, r);
}
done();
