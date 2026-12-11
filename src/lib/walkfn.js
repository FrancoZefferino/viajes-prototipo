// =====================================================================
// Recorridos a pie: primero la función de Supabase «walk-route» (que usa OpenRouteService con una clave
// guardada del lado del servidor) y, si no sirve, la app usa el servicio público de respaldo (routing.js).
//
// Acá se decide cuándo NO insistir:
//  · si la función falla, está saturada o no responde → pausa de 1 minuto, que se duplica con cada fallo
//    seguido (hasta 10) y se reinicia apenas anda bien; si el servicio pide esperar (retry-after), se espera eso;
//  · si el problema es de esa caminata (sin camino, pedido rechazado) → solo esa va al respaldo, sin pausa;
//  · nunca más de 30 pedidos por minuto (OpenRouteService permite 40 en total para toda la app).
// route() nunca falla: devuelve el recorrido o null (y entonces se usa el respaldo).
// =====================================================================
export const FN_PER_MIN = 30;
export const FN_MAX_POINTS = 50;          // lo máximo que acepta OpenRouteService por recorrido
export const FN_PAUSE = 60000;
export const FN_PAUSE_MAX = 10 * 60000;
const FN_TIMEOUT = 12000;
const THIS_ROUTE_ONLY = new Set([400, 413, 422]);

export function createWalkFn({ url, clean = () => null, fetch: doFetch, now = () => Date.now(), timeout = FN_TIMEOUT } = {}) {
  let until = 0, fails = 0, stamps = [];

  function failed(retry) {
    fails++;
    const expo = Math.min(FN_PAUSE * 2 ** (fails - 1), FN_PAUSE_MAX);
    const asked = /^\d{1,9}$/.test(retry || '') ? Number(retry) * 1000 : 0;
    until = now() + Math.min(Math.max(expo, asked), FN_PAUSE_MAX);
  }

  async function route(pts) {
    const f = doFetch || globalThis.fetch;
    if (!url || typeof f !== 'function' || !Array.isArray(pts) || pts.length < 2 || pts.length > FN_MAX_POINTS) return null;
    const t = now();
    if (t < until) return null;
    stamps = stamps.filter(x => x > t - 60000);
    if (stamps.length >= FN_PER_MIN) return null;
    stamps.push(t);

    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), timeout);
    try {
      const r = await f(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coordinates: pts.map(p => [+p.lng.toFixed(5), +p.lat.toFixed(5)]) }),
        signal: ctl.signal,
        credentials: 'omit',
      });
      if (THIS_ROUTE_ONLY.has(r.status)) return null;
      const js = r.ok ? await r.json().catch(() => null) : null;
      const res = js && js.ok === true ? clean({ coords: js.coords, km: js.km, snap: js.snap }) : null;
      if (!res) { failed(r.headers.get('retry-after')); return null; }
      fails = 0; until = 0;
      return res;
    } catch (e) {
      failed();
      return null;
    } finally { clearTimeout(timer); }
  }

  return { route, status: () => ({ pausedMs: Math.max(0, until - now()) }) };
}
