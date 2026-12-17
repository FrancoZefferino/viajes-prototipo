// =====================================================================
// SIN CONEXIÓN
// El service worker (public/sw.js) guarda la app y lo que ya miraste. Acá se registra y se muestra cómo está.
// Todo lo que se toca (registro y cachés) es SOLO de esta app: el registro de la ruta donde vive y los cachés que llevan esa ruta
// en el nombre («et:/ruta/:…»). Otra app en el mismo dominio no se ve afectada.
// Escape: abrir la app con ?nosw borra lo guardado de esta app y la vuelve a instalar desde cero (por si algo quedara trabado), pero solo si la persona lo confirma.
// =====================================================================
import { APP_VERSION } from '../version.js';

const secure = () => location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
export const offlineSupported = () => 'serviceWorker' in navigator && 'caches' in window && secure();
export const scopeUrl = () => new URL('./', document.baseURI).href;          // dónde vive la app (y su service worker)
export const cachePrefix = () => 'et:' + new URL(scopeUrl()).pathname + ':';   // prefijo de SUS cachés
const ours = k => k.startsWith(cachePrefix());
const LEGACY = /^et-(shell-[\w.-]+|ext-v1|map-v1|img-v1|api-v1)$/;           // nombres de versiones anteriores (sin ruta)

async function myReg() {
  try { return (await navigator.serviceWorker.getRegistrations()).find(r => r.scope === scopeUrl()) || null; } catch (e) { return null; }
}
// Le pregunta algo al service worker (por un canal propio) y espera la respuesta; null si no contesta
function ask(worker, msg, ms = 6000) {
  return new Promise(res => {
    if (!worker) return res(null);
    const ch = new MessageChannel(), t = setTimeout(() => res(null), ms);
    ch.port1.onmessage = e => { clearTimeout(t); res(e.data || null); };
    try { worker.postMessage(msg, [ch.port2]); } catch (e) { clearTimeout(t); res(null); }
  });
}

export async function resetOffline() {
  let others = 0;
  try {
    const regs = await navigator.serviceWorker.getRegistrations();
    for (const r of regs) { if (r.scope === scopeUrl()) await r.unregister(); else others++; }
  } catch (e) { /* nada */ }
  try {
    for (const k of await caches.keys()) {
      if (ours(k)) await caches.delete(k);
      else if (LEGACY.test(k) && !others) await caches.delete(k);   // lo de versiones anteriores, solo si no hay otra app registrada que lo pueda estar usando
    }
  } catch (e) { /* nada */ }
}
// La dirección actual sin un parámetro (se conservan los demás y el «#»)
const sinParametro = nombre => { const u = new URL(location.href); u.searchParams.delete(nombre); return u.pathname + u.search + u.hash; };
// v58.17 (A6): «?nosw» borra todo lo guardado, y un enlace cualquiera no puede hacerlo solo: antes se pregunta. confirmar() devuelve una promesa que
// vale true únicamente si la persona acepta. Si no acepta (o cierra el cuadro), si no hay quien pregunte o si preguntar falla, no se toca nada:
// la dirección queda sin «nosw» (así no pregunta de nuevo al recargar) y la app se registra como en cualquier carga.
export function initOffline({ confirmar } = {}) {
  if (!offlineSupported()) return;
  const registrar = () => {
    const go = () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
  };
  if (!/[?&]nosw\b/.test(location.search)) return registrar();
  Promise.resolve().then(() => confirmar()).catch(() => false).then(si => {
    if (si === true) return resetOffline().then(() => location.replace(sinParametro('nosw')));   // aceptó: se restablece y se recarga (al recargar se vuelve a registrar)
    history.replaceState(null, '', sinParametro('nosw'));
    registrar();
  });
}
// Cómo está lo guardado: { supported, ready, state, map, files, tiles, photos, bytes }
//   state: 'listo' | 'sin-sw' | 'instalando' | 'sin-control' | 'otra-version' | 'incompleto' | 'sin-respuesta'
// «Lista» solo si de verdad se puede abrir sin internet: hay un service worker activo que controla esta página, es de la MISMA versión
// que el código que está corriendo, y tiene guardados todos los archivos esenciales (incluido MapLibre).
export async function offlineInfo() {
  const o = { supported: offlineSupported(), ready: false, state: 'sin-sw', map: typeof window.maplibregl !== 'undefined', files: 0, tiles: 0, photos: 0, bytes: null };
  if (!o.supported) return o;
  try {
    const reg = await myReg(), ctl = navigator.serviceWorker.controller;
    const p = cachePrefix();
    for (const k of await caches.keys()) {
      if (!ours(k)) continue;
      const n = (await (await caches.open(k)).keys()).length;
      if (k === p + 'shell-' + APP_VERSION) o.files = Math.max(0, n - 1);   // sin contar la marca de «versión entera»
      else if (k === p + 'map-v1') o.tiles += n; else if (k === p + 'img-v2' || k === p + 'img-v1') o.photos += n;   // v58.18: las fotos están en img-v2 (img-v1 es la de las versiones hasta la 58.17: el service worker la suelta al activarse)
    }
    if (!reg || !reg.active) o.state = reg && (reg.installing || reg.waiting) ? 'instalando' : 'sin-sw';
    else if (!ctl || ctl.scriptURL !== reg.active.scriptURL) o.state = 'sin-control';
    else {
      const st = await ask(ctl, { t: 'estado' });
      o.state = !st ? 'sin-respuesta' : st.version !== APP_VERSION ? 'otra-version' : !st.listo ? 'incompleto' : 'listo';
      if (st) { o.version = st.version; o.falta = st.falta; }
    }
    o.ready = o.state === 'listo';
    if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); o.bytes = e.usage == null ? null : e.usage; }
  } catch (e) { /* queda como está */ }
  return o;
}
// Espera a que termine de instalarse una versión nueva: 'listo' (quedó entera), 'fallo' (se cortó: sigue la anterior) o 'tarda'
function settle(w, ms) {
  return new Promise(res => {
    const t = setTimeout(() => { w.removeEventListener('statechange', f); res('tarda'); }, ms);
    const f = () => {
      if (w.state === 'installed' || w.state === 'activating' || w.state === 'activated') { clearTimeout(t); w.removeEventListener('statechange', f); res('listo'); }
      else if (w.state === 'redundant') { clearTimeout(t); w.removeEventListener('statechange', f); res('fallo'); }
    };
    w.addEventListener('statechange', f); f();
  });
}
// Busca una versión nueva y, si no hay, comprueba (y completa) lo guardado. Dice la verdad:
//   { r: 'al-dia' | 'actualizada' | 'incompleto' | 'fallo' | 'tarda' | 'sin-red' | 'sin-sw' | 'sin-respuesta', version?, falta? }
export async function refreshOffline(waitMs = 60000) {
  if (!offlineSupported()) return { r: 'sin-sw' };
  const reg = await myReg();
  if (!reg) return { r: 'sin-sw' };
  try { await reg.update(); } catch (e) { return { r: 'sin-red' }; }
  const w = reg.installing || reg.waiting;
  if (w && w !== reg.active) {
    const s = await settle(w, waitMs);
    if (s === 'listo') return { r: 'actualizada' };
    return { r: s };                                  // 'fallo' o 'tarda'
  }
  const ctl = navigator.serviceWorker.controller || reg.active;
  const st = await ask(ctl, { t: 'estado', reparar: true });
  if (!st) return { r: 'sin-respuesta' };
  if (!st.listo) return { r: 'incompleto', falta: st.falta, version: st.version };
  return { r: 'al-dia', version: st.version };
}
// Lo guardado de lo que miraste (mapa y fotos), sin tocar la app
export async function clearViewed() {
  try { const p = cachePrefix(); for (const k of ['map-v1', 'img-v2', 'img-v1', 'api-v1']) await caches.delete(p + k); } catch (e) { /* nada */ }
}
export function onNetChange(cb) {
  window.addEventListener('online', () => cb(true)); window.addEventListener('offline', () => cb(false));
  cb(navigator.onLine !== false);
}
export const mb = b => (b == null ? '' : b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(b < 10485760 ? 1 : 0).replace('.', ',') + ' MB');
