// =====================================================================
// Rutas a pie por las calles (servicio público de OpenStreetMap, gratuito,
// apto para pruebas) y búsqueda de direcciones (Nominatim de OpenStreetMap).
// Para la versión pública conviene un servicio con clave (OpenRouteService,
// Mapbox, etc.) o un servidor propio.
//
// v5: el servicio público a veces responde con error o pide esperar (429).
// Antes un solo error dejaba ese tramo en línea recta para siempre; ahora se
// reintenta (con pausa creciente) y, si igual falla, se vuelve a intentar solo
// pasado un rato, sin que el usuario tenga que hacer nada.
// =====================================================================
const cache = new Map();   // clave → { coords: [[lng,lat]...], km }
const failed = new Map();  // clave → { n: cantidad de fallos, t: cuándo, wait: ms hasta volver a probar }
const pending = new Set();
const queue = [];
let active = 0, version = 0, onUpdate = () => {}, timer = null, retryTimer = null;

const TRIES = 3;                 // intentos seguidos por tramo
const GAP_MS = 120;              // pausa entre pedidos para no saturar el servicio público
const RETRY_BASE = 60000;        // espera antes de volver a probar un tramo que falló del todo (crece con cada fallo)
const RETRY_MAX = 5 * 60000;
const sleep = ms => new Promise(r => setTimeout(r, ms));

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

async function fetchRoute(pts) {
  const url = 'https://routing.openstreetmap.de/routed-foot/route/v1/driving/' +
    pts.map(p => p.lng.toFixed(5) + ',' + p.lat.toFixed(5)).join(';') + '?overview=full&geometries=geojson';
  let lastErr;
  for (let a = 1; a <= TRIES; a++) {
    const ctl = new AbortController();
    const to = setTimeout(() => ctl.abort(), 12000);
    try {
      const r = await fetch(url, { signal: ctl.signal });
      if (r.status === 429 || r.status >= 500) throw new Error('servicio ocupado (' + r.status + ')');
      const js = await r.json().catch(() => null);
      const r0 = js && js.routes && js.routes[0];
      if (r.ok && r0) return { coords: r0.geometry.coordinates, km: r0.distance / 1000 };
      if (js && js.code === 'NoRoute') { const e = new Error('sin ruta'); e.final = true; throw e; }   // no hay camino: reintentar no sirve
      throw new Error('respuesta inválida (' + r.status + ')');
    } catch (e) {
      lastErr = e;
      if (e.final) break;
    } finally { clearTimeout(to); }
    if (a < TRIES) await sleep(1200 * a);
  }
  throw lastErr || new Error('sin ruta');
}

function scheduleRetry(ms) {
  if (retryTimer) return;
  retryTimer = setTimeout(() => { retryTimer = null; onUpdate(); }, ms + 500);   // al redibujar se vuelven a pedir los tramos pendientes
}

function pump() {
  while (active < 2 && queue.length) {
    const { k, pts } = queue.shift();
    active++;
    fetchRoute(pts)
      .then(res => {
        cache.set(k, res);
        failed.delete(k);
        version++;
        clearTimeout(timer);
        timer = setTimeout(() => onUpdate(), 350);
      })
      .catch(() => {
        const n = (failed.get(k)?.n || 0) + 1;
        const wait = Math.min(RETRY_BASE * 2 ** (n - 1), RETRY_MAX);
        failed.set(k, { n, t: Date.now(), wait });
        if (n <= 6) scheduleRetry(wait);   // después de 6 fallos seguidos ya no se insiste solo
      })
      .finally(() => { active--; pending.delete(k); setTimeout(pump, GAP_MS); });
  }
}

// Busca una dirección en la ciudad (city: { cc, viewbox }) y alrededores
export async function geocode(q, city = { cc: 'fr', viewbox: '2.15,48.95,2.55,48.75' }) {
  const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&accept-language=es&countrycodes=' + city.cc +
    '&viewbox=' + city.viewbox + '&q=' + encodeURIComponent(q);
  const r = await fetch(url);
  if (!r.ok) throw new Error('búsqueda no disponible');
  const list = await r.json();
  return list.map(x => ({ label: x.display_name, lat: +x.lat, lng: +x.lon }));
}
