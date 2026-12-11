// =====================================================================
// Rutas a pie por las calles.
//
// Rutas a pie (v52): primero la función de Supabase «walk-route» (OpenRouteService, con la clave guardada del lado
// del servidor; ver walkfn.js) y, si en ese momento no sirve, el servicio público de OpenStreetMap (gratuito y
// sin garantías: a veces se satura). La búsqueda de direcciones está en search.js (v55).
//
// v55: lo que devuelve el servicio público pasa por el mismo control que las rutas guardadas (cleanRoute); sus pedidos
// salen como máximo de a uno por segundo (net.js); «Borrar mapa» descarta también lo que estaba en camino; y si el
// guardado en el teléfono falla, se reintenta.
//
// v19: una caminata que "vuelve sobre sus pasos" se corrige sola (ver más abajo).
//
// v5: el servicio público a veces responde con error o pide esperar (429). Antes un solo error dejaba ese tramo
// en línea recta para siempre; ahora se reintenta (con pausa creciente) y, si igual falla, se vuelve a intentar solo
// pasado un rato, sin que el usuario tenga que hacer nada.
// =====================================================================
import { WALK_FN_URL } from '../config.js';
import { createWalkFn, askedMs } from './walkfn.js';
import { makeGate, limit } from './net.js';

const cache = new Map();   // clave → { coords: [[lng,lat]...], km }
const failed = new Map();  // clave → { n: cantidad de fallos, t: cuándo, wait: ms hasta volver a probar }
const pending = new Set();
const queue = [];
let active = 0, version = 0, onUpdate = () => {}, timer = null, retryTimer = null;
let gen = 0;               // sube con cada «Borrar mapa»: lo que estaba en camino se descarta al llegar

const TRIES = 3;                 // intentos seguidos por tramo
const GAP_MS = 120;              // pausa entre pedidos para no saturar el servicio público
const RETRY_BASE = 60000;        // espera antes de volver a probar un tramo que falló del todo (crece con cada fallo)
const RETRY_MAX = 5 * 60000;
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---------------------------------------------------------------------
// Rutas guardadas en el dispositivo (v48): lo calculado sobrevive a cerrar la app y sirve sin conexión.
// Antes el mapa vivía solo en memoria: al reabrir sin internet todo volvía a línea recta y los horarios cambiaban.
// IndexedDB (no localStorage: un trazado pesa varios KB y ahí viven los viajes). Todo lo que se lee se valida;
// lo dañado, vencido o sobrante se descarta. Solo se carga lo que no está ya en memoria (nunca pisa algo recién calculado).
// ---------------------------------------------------------------------
export const R_DB = 'viajes-rutas-cache', R_ST = 'routes', R_MAX = 600, R_TTL = 180 * 86400000;
const num = (v, a, b) => typeof v === 'number' && isFinite(v) && v >= a && v <= b;
const KEY_RE = /^-?\d{1,3}\.\d{5},-?\d{1,3}\.\d{5}(;-?\d{1,3}\.\d{5},-?\d{1,3}\.\d{5}){1,60}$/;
// Una ruta que vino del disco → la misma limpia, o null si no sirve
export function cleanRoute(v) {
  if (!v || typeof v !== 'object' || !Array.isArray(v.coords) || v.coords.length < 2 || v.coords.length > 20000 || !num(v.km, 0, 500)) return null;
  const coords = [];
  for (const c of v.coords) { if (!Array.isArray(c) || c.length < 2 || !num(c[0], -180, 180) || !num(c[1], -90, 90)) return null; coords.push([c[0], c[1]]); }
  const out = { coords, km: v.km };
  if (Array.isArray(v.snap)) out.snap = v.snap.slice(0, 61).map(w => ({ d: num(w && w.d, 0, 1e6) ? w.d : 0, at: w && Array.isArray(w.at) && num(w.at[0], -180, 180) && num(w.at[1], -90, 90) ? [w.at[0], w.at[1]] : null }));
  for (const k of ['fixed', 'rep', 'rep0']) if (num(v[k], 0, 1e6)) out[k] = v[k];
  if (v.p === 'ors' || v.p === 'osm') out.p = v.p;   // quién la calculó: servicio principal u respaldo (las guardadas antes no lo traen)
  return out;
}
const walkFn = createWalkFn({ url: WALK_FN_URL, clean: cleanRoute });
let rdb = null, rdbTried = false;
function openRdb() {
  if (rdb) return Promise.resolve(rdb);
  if (rdbTried && !rdb) return Promise.resolve(null);
  return new Promise(res => {
    try {
      if (typeof indexedDB === 'undefined') { rdbTried = true; res(null); return; }
      const r = indexedDB.open(R_DB, 1);
      r.onupgradeneeded = () => { try { r.result.createObjectStore(R_ST); } catch (e) { /* ya está */ } };
      r.onsuccess = () => { rdb = r.result; rdb.onversionchange = () => { try { rdb.close(); } catch (e) { /* nada */ } rdb = null; rdbTried = false; }; res(rdb); };
      r.onerror = r.onblocked = () => { rdbTried = true; res(null); };
    } catch (e) { rdbTried = true; res(null); }
  });
}
const idbReq = rq => new Promise(res => { rq.onsuccess = () => res(rq.result); rq.onerror = () => res(undefined); });
// Lee lo guardado, descarta lo que no sirve y vuelve a dibujar si llegó algo. → cantidad de rutas cargadas
export async function loadRoutes() {
  const g = gen;
  const db = await openRdb(); if (!db) return 0;
  let added = 0;
  try {
    const tx = db.transaction(R_ST, 'readwrite'), st = tx.objectStore(R_ST), now = Date.now();
    const keys = await idbReq(st.getAllKeys()), vals = await idbReq(st.getAll());
    if (!keys || !vals || g !== gen) return 0;   // si se borró el mapa mientras se leía, lo leído ya no vale
    const live = [];
    keys.forEach((k, i) => {
      const v = vals[i], r = typeof k === 'string' && KEY_RE.test(k) && v && typeof v.t === 'number' && now - v.t < R_TTL && v.t <= now + 86400000 ? cleanRoute(v.r) : null;
      if (!r) { st.delete(k); return; }
      live.push({ k, t: v.t });
      if (!cache.has(k)) { cache.set(k, r); added++; }
    });
    live.sort((a, b) => b.t - a.t);
    for (const x of live.slice(R_MAX)) st.delete(x.k);       // quedan las más recientes
  } catch (e) { /* sin lectura: se sigue como antes, pidiendo rutas */ }
  if (added) { version++; try { onUpdate(); } catch (e) { /* nada */ } }
  return added;
}
const dirty = new Map();   // clave → ruta, pendiente de guardar
const FLUSH_RETRIES = 3;   // veces que se vuelve a intentar si el guardado falló (con espera creciente: ver net.js)
let flushTimer = null, lastSave = null, flushFails = 0;   // lastSave: cómo le fue al último guardado (para el diagnóstico)
function saveRoute(k, res) { dirty.set(k, res); clearTimeout(flushTimer); flushTimer = setTimeout(flushRoutes, 800); }
export async function flushRoutes() {
  clearTimeout(flushTimer); flushTimer = null;
  if (!dirty.size) return true;
  const g = gen;
  const db = await openRdb();
  if (!db) { dirty.clear(); lastSave = { ok: false, at: Date.now() }; return false; }   // sin almacenamiento no hay nada que reintentar
  if (g !== gen || !dirty.size) return true;                                            // se borró el mapa mientras se abría
  const items = [...dirty]; dirty.clear();
  const ok = await new Promise(res => {
    try {
      const tx = db.transaction(R_ST, 'readwrite'), st = tx.objectStore(R_ST), t = Date.now();
      for (const [k, r] of items) st.put({ t, r }, k);
      tx.oncomplete = () => res(true); tx.onerror = tx.onabort = () => res(false);
    } catch (e) { res(false); }
  });
  if (g !== gen) return ok;                                                              // se borró el mapa mientras se guardaba: no se reintenta
  lastSave = { ok, at: Date.now() };
  if (ok) { flushFails = 0; return true; }
  // No se pudo guardar: las rutas vuelven a la lista de pendientes (sin pisar una más nueva de la misma caminata) y se
  // reintenta un par de veces. Después se rinde: siguen en la memoria y se usan igual; si hace falta, se vuelven a calcular.
  for (const [k, r] of items) if (!dirty.has(k) && cache.get(k) === r) dirty.set(k, r);
  if (++flushFails <= FLUSH_RETRIES) { clearTimeout(flushTimer); flushTimer = setTimeout(flushRoutes, limit('flushWaitMs') * flushFails); }
  else { dirty.clear(); flushFails = 0; }
  return false;
}
// «Restablecer» / «Borrar mapa»: olvida también las rutas guardadas, las que esperan turno y las que estaban en camino.
// → true si quedó todo borrado (también si el navegador no guarda nada); false si el teléfono no dejó borrar lo guardado
export async function clearRoutes() {
  gen++;
  cache.clear(); dirty.clear(); queue.length = 0; pending.clear(); failed.clear(); version++;
  for (const x of [flushTimer, timer, retryTimer]) clearTimeout(x);
  flushTimer = timer = retryTimer = null; flushFails = 0;
  const db = await openRdb(); if (!db) return typeof indexedDB === 'undefined';
  return new Promise(res => { try { const tx = db.transaction(R_ST, 'readwrite'); tx.objectStore(R_ST).clear(); tx.oncomplete = () => res(true); tx.onerror = tx.onabort = () => res(false); } catch (e) { res(false); } });
}
export const routesReady = loadRoutes().catch(() => 0);

export const keyOf = pts => pts.map(p => p.lat.toFixed(5) + ',' + p.lng.toFixed(5)).join(';');
export const getRoute = pts => cache.get(keyOf(pts)) || null;
export const getVersion = () => version;
export const setOnUpdate = fn => { onUpdate = fn; };
// Para mostrarle al usuario si todavía se están calculando rutas o si alguna no se pudo
export const routeStatus = () => {
  const now = Date.now();
  return { pending: pending.size, failed: [...failed.values()].filter(f => now - f.t < f.wait).length };
};

export function requestRoute(pts) {
  if (typeof fetch === 'undefined' || pts.length < 2) return;
  const k = keyOf(pts);
  if (cache.has(k) || pending.has(k)) return;
  const f = failed.get(k);
  if (f && Date.now() - f.t < f.wait) return;   // falló hace poco: esperar antes de reintentar
  pending.add(k);
  queue.push({ k, pts });
  pump();
}

// La caminata por las calles: primero la función de Supabase y, si en este momento no sirve, el servicio público.
// Cada ruta lleva la marca de quién la calculó (p: 'ors' = servicio principal, 'osm' = respaldo público).
export async function fetchRoute(pts) {
  const r = await walkFn.route(pts);
  if (r) return { ...r, p: 'ors' };
  return fetchPublicRoute(pts);   // ya viene controlada y marcada «osm»
}

// Lo que pasó con el servicio público en esta sesión (para el diagnóstico técnico): pedidos, errores y el último motivo
const osm = { n: 0, ok: 0, errors: 0, lastOkAt: 0, lastError: null };
const osmFail = code => { osm.errors++; osm.lastError = { code, at: Date.now() }; };

// Servicio público de OpenStreetMap (respaldo): gratis y sin clave, pero sin garantías. Pide como máximo 1 pedido por segundo.
const osmGate = makeGate('routeGapMs');
async function fetchPublicRoute(pts) {
  const url = 'https://routing.openstreetmap.de/routed-foot/route/v1/driving/' +
    pts.map(p => p.lng.toFixed(5) + ',' + p.lat.toFixed(5)).join(';') + '?overview=full&geometries=geojson';
  let lastErr;
  for (let a = 1; a <= TRIES; a++) {
    await osmGate.wait();
    const ctl = new AbortController();
    const to = setTimeout(() => ctl.abort(), 12000);
    osm.n++;
    try {
      const r = await fetch(url, { signal: ctl.signal });
      if (r.status === 429 || r.status >= 500) {
        if (r.status === 429) osmGate.penalize(askedMs(r.headers.get('retry-after'), Date.now()));   // si pidió esperar, nadie le pregunta antes
        const e = new Error('servicio ocupado (' + r.status + ')'); e.code = 'http_' + r.status; throw e;
      }
      const js = await r.json().catch(() => null);
      const r0 = js && Array.isArray(js.routes) ? js.routes[0] : null;
      // snap: cuánto tuvo que mover el servicio cada punto para llevarlo a una calle (y adónde).
      // Todo pasa por cleanRoute, igual que lo guardado en el teléfono: si algo no cuadra, cuenta como respuesta inválida.
      if (r.ok && r0) {
        const res = cleanRoute({ coords: r0.geometry && r0.geometry.coordinates, km: r0.distance / 1000, p: 'osm',
          snap: Array.isArray(js.waypoints) ? js.waypoints.map(w => ({ d: w && w.distance, at: w && w.location })) : [] });
        if (res) { osm.ok++; osm.lastOkAt = Date.now(); return res; }
      }
      if (js && js.code === 'NoRoute') { const e = new Error('sin ruta'); e.final = true; e.code = 'sin_ruta'; throw e; }   // no hay camino: reintentar no sirve
      const e = new Error('respuesta inválida (' + r.status + ')'); e.code = r.ok ? 'respuesta_invalida' : 'http_' + r.status; throw e;
    } catch (e) {
      lastErr = e;
      osmFail(e.code || (e && e.name === 'AbortError' ? 'demora' : 'sin_conexion'));
      if (e.final) break;
    } finally { clearTimeout(to); }
    if (a < TRIES) await sleep(limit('routeRetryMs') * a);
  }
  throw lastErr || new Error('sin ruta');
}

// Para el diagnóstico técnico (Perfil): qué pasó con las caminatas en esta sesión y qué hay guardado.
// Solo cuentas y motivos cortos: nunca coordenadas, claves ni direcciones.
export function diagnostics() {
  const cache2 = { total: cache.size, ors: 0, osm: 0, sinDato: 0 };
  for (const r of cache.values()) { if (r.p === 'ors') cache2.ors++; else if (r.p === 'osm') cache2.osm++; else cache2.sinDato++; }
  return {
    fn: walkFn.status(),
    osm: { ...osm, lastError: osm.lastError ? { ...osm.lastError } : null },
    cache: cache2,
    store: { idb: rdb ? 'ok' : rdbTried ? 'no' : 'sin_probar', dirty: dirty.size, lastSave: lastSave ? { ...lastSave } : null },
    pending: pending.size,
  };
}

function scheduleRetry(ms) {
  if (retryTimer) return;
  retryTimer = setTimeout(() => { retryTimer = null; onUpdate(); }, ms + 500);   // al redibujar se vuelven a pedir los tramos pendientes
}

// ---------------------------------------------------------------------
// Caminatas que vuelven sobre sus pasos
// Una caminata se dibuja pidiendo la ruta a pie que pasa por todos sus puntos. Si un punto quedó unos metros
// adentro de una manzana (o del otro lado de un canal), el servicio lo lleva a la calle más cercana, que puede
// ser una de adentro: la ruta entra y sale por el mismo lado, o repite calles que la caminata ya recorrió.
// Pasa en cualquier ciudad, así que no se arregla caminata por caminata: se mide cuánto del trazado pasa otra
// vez por donde ya pasó y, si es mucho, se prueba sin el punto que lo provoca. Se acepta solo si la ruta
// nueva repite menos Y sigue pasando cerca de TODOS los puntos de la caminata (así no se pierde nada del
// recorrido; una caminata que a propósito va y vuelve, por ejemplo a un mirador, queda como está).
// Lo que funcionó se guarda en el teléfono para no volver a calcularlo.
// ---------------------------------------------------------------------
const REP_OK = 0.12;     // km que una caminata puede repetir (cruces, esquinas) sin que sea un problema
const KEEP_M = 120;      // la ruta corregida tiene que pasar a menos de esto de cada punto de la caminata
const MAX_TRIES = 10;    // pedidos extra, como mucho, para corregir una caminata
const FIX_KEY = 'viajes-rutas-v1';
let fixes = {};
try { fixes = JSON.parse(localStorage.getItem(FIX_KEY) || '{}') || {}; } catch (e) { fixes = {}; }
const saveFixes = () => { try { localStorage.setItem(FIX_KEY, JSON.stringify(fixes)); } catch (e) { /* sin lugar: se recalcula la próxima vez */ } };

// coordenadas [lng, lat] → puntos en metros, cada ~10 m a lo largo del trazado
function resample(coords, step = 10) {
  if (!coords || coords.length < 2) return [];
  const lat0 = coords[0][1] * Math.PI / 180, kx = 111320 * Math.cos(lat0), ky = 110540;
  const P = coords.map(([x, y]) => [x * kx, y * ky]), out = [P[0]];
  let carry = 0;
  for (let i = 1; i < P.length; i++) {
    const [ax, ay] = P[i - 1], [bx, by] = P[i], L = Math.hypot(bx - ax, by - ay);
    let t = step - carry;
    while (t <= L) { out.push([ax + (bx - ax) * t / L, ay + (by - ay) * t / L]); t += step; }
    carry = L - (t - step);
  }
  return { pts: out, kx, ky };
}
// cuánto (km) del trazado pasa otra vez por donde ya pasó, y por dónde ([lng, lat] de esos tramos)
export function retrace(coords) {
  const r = resample(coords);
  if (!r.pts || r.pts.length < 3) return { km: 0, at: [] };
  const q = r.pts, SKIP = 8, NEAR2 = 12 * 12;   // no se compara con los últimos ~80 m (es el mismo tramo)
  let n = 0; const at = [];
  for (let i = SKIP; i < q.length; i++) {
    const [x, y] = q[i];
    for (let j = 0; j <= i - SKIP; j++) {
      const dx = q[j][0] - x, dy = q[j][1] - y;
      if (dx * dx + dy * dy < NEAR2) { n++; if (n % 3 === 1) at.push([x / r.kx, y / r.ky]); break; }
    }
  }
  return { km: n * 10 / 1000, at };
}
// distancia (m) de un punto {lat, lng} al trazado
function nearM(coords, p) {
  const kx = 111320 * Math.cos(p.lat * Math.PI / 180), ky = 110540;
  let best = Infinity;
  for (let i = 1; i < coords.length; i++) {
    const ax = (coords[i - 1][0] - p.lng) * kx, ay = (coords[i - 1][1] - p.lat) * ky, bx = (coords[i][0] - p.lng) * kx, by = (coords[i][1] - p.lat) * ky;
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    const t = L2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L2)) : 0;
    best = Math.min(best, Math.hypot(ax + dx * t, ay + dy * t));
  }
  return best;
}
const mDist = (a, b) => Math.hypot((a[0] - b[0]) * 111320 * Math.cos(a[1] * Math.PI / 180), (a[1] - b[1]) * 110540);

async function improveWalk(pts, first) {
  const g = gen;
  let keep = pts.map((_, i) => i), best = { res: first, rep: retrace(first.coords) }, tries = MAX_TRIES;
  for (let round = 0; round < 3 && best.rep.km > REP_OK && tries > 0; round++) {
    // primero se prueba sacar los puntos que el servicio tuvo que mover más o que quedaron donde la ruta se repite
    const snap = best.res.snap || [];
    const cands = keep.slice(1, -1).map((idx, j) => {
      const s2 = snap[j + 1] || {}, near = s2.at && best.rep.at.some(a => mDist(a, s2.at) < 80);
      return { idx, score: (s2.d || 0) + (near ? 100 : 0) };
    }).sort((a, b) => b.score - a.score).slice(0, 4);
    let win = null;
    for (const c of cands) {
      if (tries-- <= 0 || g !== gen) break;   // (si se borró el mapa mientras tanto, no se sigue pidiendo)
      const kk = keep.filter(i => i !== c.idx);
      await sleep(GAP_MS);
      const res = await fetchRoute(kk.map(i => pts[i])).catch(() => null);
      if (!res) continue;
      const rp = retrace(res.coords);
      if (rp.km < (win ? win.rep.km : best.rep.km) - 0.03 && pts.every(p => nearM(res.coords, p) <= KEEP_M)) win = { keep: kk, res, rep: rp };
      if (win && win.rep.km <= REP_OK) break;   // ya quedó bien: no hace falta probar más
    }
    if (!win) break;
    keep = win.keep; best = win;
  }
  return { keep, res: best.res, rep: best.rep.km };
}
// Pide la ruta; si es una caminata (3 puntos o más), la revisa y la corrige si vuelve sobre sus pasos
async function routeFor(k, pts) {
  if (pts.length < 3) return fetchRoute(pts);
  const known = fixes[k];
  if (known && known.every(i => i < pts.length)) {   // ya se sabe qué puntos saltear
    const res = await fetchRoute(known.map(i => pts[i])).catch(() => null);
    if (res && retrace(res.coords).km <= REP_OK) return { ...res, fixed: pts.length - known.length, rep: retrace(res.coords).km };
    delete fixes[k]; saveFixes();
  }
  const first = await fetchRoute(pts);
  const rep0 = retrace(first.coords).km;
  if (rep0 <= REP_OK) return { ...first, rep: rep0 };
  const r = await improveWalk(pts, first);
  if (r.keep.length < pts.length) { fixes[k] = r.keep; saveFixes(); }
  return { ...r.res, fixed: pts.length - r.keep.length, rep: r.rep, rep0 };
}
// Estado de la ruta de una lista de puntos (para la revisión de caminatas)
// (bad: «at» = por dónde repite; fixed: «skipped» = qué puntos salteó)
export function routeInfo(pts) {
  const k = keyOf(pts), r = cache.get(k);
  if (r) {
    const state = r.rep > REP_OK ? 'bad' : r.fixed ? 'fixed' : 'ok';
    const keep = fixes[k], skipped = keep ? pts.map((_, i) => i).filter(i => !keep.includes(i)) : [];
    return { state, rep: r.rep || 0, rep0: r.rep0, fixed: r.fixed || 0, km: r.km, skipped, at: state === 'bad' ? retrace(r.coords).at : [] };
  }
  if (pending.has(k)) return { state: 'pending' };
  if (failed.has(k)) return { state: 'failed' };
  return { state: 'none' };
}

// Cuánto falta (ms) para volver a pedir una ruta que falló; 0 si ya se puede
export function retryIn(pts) {
  const f = failed.get(keyOf(pts));
  return f ? Math.max(0, f.t + f.wait - Date.now()) : 0;
}
// «Reintentar ahora»: olvida la espera de una ruta que falló
export function forgetFail(pts) { failed.delete(keyOf(pts)); }

function pump() {
  while (active < 2 && queue.length) {
    const { k, pts } = queue.shift();
    const g = gen;
    active++;
    routeFor(k, pts)
      .then(res => {
        if (g !== gen) return;   // se borró el mapa mientras se calculaba: esta ruta ya no corresponde
        cache.set(k, res);
        saveRoute(k, res);
        failed.delete(k);
        version++;
        clearTimeout(timer);
        timer = setTimeout(() => onUpdate(), 350);
      })
      .catch(() => {
        if (g !== gen) return;
        const n = (failed.get(k)?.n || 0) + 1;
        const wait = Math.min(RETRY_BASE * 2 ** (n - 1), RETRY_MAX);
        failed.set(k, { n, t: Date.now(), wait });
        if (n <= 6) scheduleRetry(wait);   // después de 6 fallos seguidos ya no se insiste solo
      })
      .finally(() => { active--; if (g === gen) pending.delete(k); setTimeout(pump, GAP_MS); });
  }
}
