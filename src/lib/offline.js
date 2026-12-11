// =====================================================================
// SIN CONEXIÓN
// El service worker (public/sw.js) guarda la app y lo que ya miraste. Acá se registra y se muestra cómo está.
// Escape: abrir la app con ?nosw borra todo lo guardado y vuelve a instalar la app desde cero (por si algo quedara trabado).
// =====================================================================
const secure = () => location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
export const offlineSupported = () => 'serviceWorker' in navigator && 'caches' in window && secure();
const ours = k => k.startsWith('et-');

export async function resetOffline() {
  try { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch (e) { /* nada */ }
  try { for (const k of await caches.keys()) if (ours(k)) await caches.delete(k); } catch (e) { /* nada */ }
}
export function initOffline() {
  if (!offlineSupported()) return;
  if (/[?&]nosw\b/.test(location.search)) {
    resetOffline().then(() => { const u = new URL(location.href); u.searchParams.delete('nosw'); location.replace(u.pathname + u.search + u.hash); });
    return;
  }
  const go = () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
}
// Cómo está lo guardado: { supported, ready, files, tiles, photos, bytes }
export async function offlineInfo() {
  const o = { supported: offlineSupported(), ready: false, files: 0, tiles: 0, photos: 0, bytes: null };
  if (!o.supported) return o;
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    for (const k of await caches.keys()) {
      if (!ours(k)) continue;
      const n = (await (await caches.open(k)).keys()).length;
      if (k.startsWith('et-shell-')) o.files += n; else if (k === 'et-map-v1') o.tiles += n; else if (k === 'et-img-v1') o.photos += n;
    }
    o.ready = !!(reg && reg.active) && o.files > 0;
    if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); o.bytes = e.usage == null ? null : e.usage; }
  } catch (e) { /* queda como está */ }
  return o;
}
// Vuelve a pedir la app a internet y reemplaza lo guardado (y busca si hay una versión nueva)
export async function refreshOffline() {
  let n = 0;
  try {
    const reg = await navigator.serviceWorker.getRegistration(); if (reg) await reg.update().catch(() => {});
    for (const k of await caches.keys()) {
      if (!k.startsWith('et-shell-')) continue;
      const c = await caches.open(k);
      for (const rq of await c.keys()) { const r = await fetch(rq.url, { cache: 'reload' }); if (r.ok) { await c.put(rq, r); n++; } }
    }
  } catch (e) { return -1; }
  return n;
}
// Lo guardado de lo que miraste (mapa y fotos), sin tocar la app
export async function clearViewed() {
  try { for (const k of ['et-map-v1', 'et-img-v1', 'et-api-v1']) await caches.delete(k); } catch (e) { /* nada */ }
}
export function onNetChange(cb) {
  window.addEventListener('online', () => cb(true)); window.addEventListener('offline', () => cb(false));
  cb(navigator.onLine !== false);
}
export const mb = b => (b == null ? '' : b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(b < 10485760 ? 1 : 0).replace('.', ',') + ' MB');
