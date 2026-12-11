// =====================================================================
// Búsqueda de direcciones y alojamientos.
//
// v52: primero MapTiler (clave pública limitada a las direcciones de Belanco; ver config.js) y, si falla o no
// encuentra nada, Nominatim de OpenStreetMap.
// v55: cada pedido tiene tiempo máximo y se puede cancelar desde afuera; si falla, el error dice por qué
// (sin conexión, demora, servicio ocupado, acceso rechazado) para que la app lo explique; todo lo que llega pasa por
// el mismo control (cleanPlace: números válidos, dentro del mapa, sin 0,0, etiqueta de texto, como mucho 6); y a
// Nominatim se le pide como máximo 1 pedido por segundo, como exige su política (ver net.js).
// =====================================================================
import { MAPTILER_KEY } from '../config.js';
import { makeGate, limit } from './net.js';
import { askedMs } from './walkfn.js';

export const MAX_RESULTS = 6;     // resultados que se muestran como mucho
export const MAX_LABEL = 200;     // caracteres de la etiqueta de un resultado
export const FAR_KM = 60;         // desde acá la app pregunta si el alojamiento queda bien tan lejos del centro de la ciudad
const DEFAULT_CITY = { cc: 'fr', viewbox: '2.15,48.95,2.55,48.75' };   // viewbox: oeste, norte, este, sur

const num = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b;
const coded = (message, code, extra) => Object.assign(new Error(message), { code }, extra);

// Un lugar que vino de afuera → el mismo, limpio, o null si no sirve. Es el único control: lo usan los dos buscadores
// y la app lo vuelve a pasar antes de guardar un alojamiento.
export function cleanPlace(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const label = typeof v.label === 'string' ? v.label.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_LABEL).trim() : '';
  if (!label || !num(v.lat, -90, 90) || !num(v.lng, -180, 180) || (v.lat === 0 && v.lng === 0)) return null;   // 0,0 es el «no sé» de muchos servicios
  const out = { label, lat: v.lat, lng: v.lng };
  if (v.src === 'maptiler' || v.src === 'nominatim') out.src = v.src;
  return out;
}

// Kilómetros en línea recta entre dos puntos { lat, lng }
export function kmBetween(a, b) {
  const R = 6371.0088, rad = Math.PI / 180, dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

// Lo que pasó con cada servicio en esta sesión (para el diagnóstico): solo cuentas y motivos cortos, nunca lo que se buscó
const fresh = () => ({ n: 0, ok: 0, errors: 0, lastOkAt: 0, lastError: null });
const stats = { maptiler: fresh(), nominatim: fresh() };
export function searchStatus() {
  const copy = s => ({ ...s, lastError: s.lastError ? { ...s.lastError } : null });
  return { maptiler: copy(stats.maptiler), nominatim: copy(stats.nominatim) };
}

const nominatimGate = makeGate('searchGapMs');
// Espera el turno de Nominatim (1 pedido por segundo); si se cancela mientras espera, devuelve el lugar y corta enseguida
function turn(gate, signal) {
  return new Promise((res, no) => {
    const slot = gate.wait();
    const cut = () => { slot.cancel(); no(coded('búsqueda cancelada', 'cancelada')); };
    if (signal) { if (signal.aborted) return cut(); signal.addEventListener('abort', cut, { once: true }); }
    slot.then(() => { if (signal) signal.removeEventListener('abort', cut); res(); });
  });
}

// Pide una dirección y devuelve lo que contesta, como JSON. Con tiempo máximo (también para que termine de llegar la
// respuesta) y cancelable desde afuera. Si falla, el error trae .code:
//  'cancelada' (la cortó quien la pidió) · 'demora' (pasó el tiempo máximo) · 'sin_conexion' · 'ocupado' (429 o 5xx;
//  .retryMs si pidió esperar) · 'clave' (401 o 403) · 'error' (cualquier otra cosa)
async function getJson(url, { signal, ms }) {
  const ctl = new AbortController();
  let timer = null, onAbort = null;
  const cut = new Promise((_, no) => {
    timer = setTimeout(() => { no(coded('sin respuesta', 'demora')); ctl.abort(); }, ms);
    if (signal) { onAbort = () => { no(coded('búsqueda cancelada', 'cancelada')); ctl.abort(); }; signal.addEventListener('abort', onAbort, { once: true }); }
  });
  const work = (async () => {
    let r;
    try { r = await fetch(url, { signal: ctl.signal }); } catch (e) { throw coded('sin conexión', 'sin_conexion'); }
    if (r.status === 429 || r.status >= 500) throw coded('servicio ocupado (' + r.status + ')', 'ocupado', { retryMs: askedMs(r.headers && r.headers.get('retry-after'), Date.now()) });
    if (r.status === 401 || r.status === 403) throw coded('acceso rechazado (' + r.status + ')', 'clave');
    if (!r.ok) throw coded('respuesta inesperada (' + r.status + ')', 'error');
    try { return await r.json(); } catch (e) { throw coded('respuesta ilegible', 'error'); }
  })();
  work.catch(() => { /* si ganó el tiempo o la cancelación, lo que falle después ya no importa */ });
  try { return await Promise.race([work, cut]); }
  finally { clearTimeout(timer); if (signal && onAbort) signal.removeEventListener('abort', onAbort); }
}

// Un pedido a un servicio, contado en el diagnóstico. valid(js): la respuesta tiene la forma que se espera.
async function call(name, url, o, { gate, valid }) {
  if (gate) await turn(gate, o.signal);
  const st = stats[name];
  st.n++;
  try {
    const js = await getJson(url, o);
    if (valid && !valid(js)) throw coded('respuesta inesperada', 'error');
    st.ok++; st.lastOkAt = Date.now();
    return js;
  } catch (e) {
    if (e.code !== 'cancelada') { st.errors++; st.lastError = { code: e.code || 'error', at: Date.now() }; }
    if (e.code === 'ocupado' && gate) gate.penalize(e.retryMs || 0);   // si pidió esperar, nadie le pregunta antes
    throw e;
  }
}

async function searchMapTiler(q, city, key, o) {
  const [w, n, e, s] = city.viewbox.split(',').map(Number);
  const url = 'https://api.maptiler.com/geocoding/' + encodeURIComponent(q) + '.json?key=' + encodeURIComponent(key) +
    '&language=es&limit=6&country=' + city.cc + '&proximity=' + ((w + e) / 2).toFixed(4) + ',' + ((n + s) / 2).toFixed(4);
  const js = await call('maptiler', url, o, { valid: v => !!v && typeof v === 'object' });
  const out = [];
  for (const f of Array.isArray(js.features) ? js.features : []) {
    const c = f && f.geometry && f.geometry.coordinates, label = f && (f.place_name || f.text);
    const p = Array.isArray(c) ? cleanPlace({ label, lat: c[1], lng: c[0], src: 'maptiler' }) : null;   // en MapTiler las coordenadas vienen como [lng, lat]
    if (p) out.push(p);
    if (out.length >= MAX_RESULTS) break;
  }
  return out;
}

// Nominatim manda las coordenadas como texto («48.8582599»): se aceptan solo números decimales comunes
const coord = v => (typeof v === 'number' ? v : typeof v === 'string' && /^\s*-?\d{1,3}(\.\d+)?\s*$/.test(v) ? Number(v) : NaN);
async function searchNominatim(q, city, o) {
  const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&accept-language=es&countrycodes=' + city.cc +
    '&viewbox=' + city.viewbox + '&q=' + encodeURIComponent(q);
  const list = await call('nominatim', url, o, { gate: nominatimGate, valid: Array.isArray });
  const out = [];
  for (const x of list) {
    const p = x && typeof x === 'object' ? cleanPlace({ label: x.display_name, lat: coord(x.lat), lng: coord(x.lon), src: 'nominatim' }) : null;
    if (p) out.push(p);
    if (out.length >= MAX_RESULTS) break;
  }
  return out;
}

// Busca una dirección en la ciudad (city: { cc, viewbox }) y alrededores. → lista de { label, lat, lng, src } (puede estar vacía)
// opts: key (de MapTiler), signal (para cancelar), timeoutMs (por servicio; de fábrica, el de net.js).
// Si falla, el error trae .code (ver getJson) y, si se canceló, .code === 'cancelada'.
export async function geocode(q, city = DEFAULT_CITY, opts = {}) {
  const key = opts.key !== undefined ? opts.key : MAPTILER_KEY;
  const o = { signal: opts.signal, ms: typeof opts.timeoutMs === 'number' && opts.timeoutMs > 0 ? opts.timeoutMs : limit('searchTimeoutMs') };
  if (o.signal && o.signal.aborted) throw coded('búsqueda cancelada', 'cancelada');
  if (key) {
    try { const list = await searchMapTiler(q, city, key, o); if (list.length) return list; }
    catch (e) { if (e.code === 'cancelada') throw e; /* sin MapTiler: se sigue con Nominatim */ }
  }
  try { return await searchNominatim(q, city, o); }
  catch (e) { throw e.code === 'cancelada' ? e : coded('búsqueda no disponible', e.code || 'error'); }
}
