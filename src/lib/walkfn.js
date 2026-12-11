// =====================================================================
// Recorridos a pie: primero la función de Supabase «walk-route» (que usa OpenRouteService con una clave
// guardada del lado del servidor) y, si no sirve, la app usa el servicio público de respaldo (routing.js).
//
// Acá se decide cuándo NO insistir:
//  · si la función falla, está saturada o no responde → pausa de 1 minuto, que se duplica con cada fallo
//    seguido (hasta 10) y se reinicia apenas anda bien; si el servicio pide esperar (retry-after, en segundos
//    o como fecha), se espera eso, hasta 24 horas;
//  · una respuesta buena que llega tarde (de un pedido hecho ANTES de un fallo) no borra la pausa del fallo;
//  · si el problema es de esa caminata (sin camino, pedido rechazado) → solo esa va al respaldo, sin pausa;
//  · nunca más de 30 pedidos por minuto (OpenRouteService permite 40 en total para toda la app).
// route() nunca falla: devuelve el recorrido o null (y entonces se usa el respaldo).
// status() cuenta lo que pasó (para el diagnóstico técnico): sin coordenadas, claves ni direcciones.
// =====================================================================
export const FN_PER_MIN = 30;
export const FN_MAX_POINTS = 50;          // lo máximo que acepta OpenRouteService por recorrido
export const FN_PAUSE = 60000;
export const FN_PAUSE_MAX = 10 * 60000;   // tope de la pausa creciente
export const FN_RETRY_MAX = 24 * 3600 * 1000;   // lo máximo que se espera si el servicio lo pide (retry-after)
const FN_TIMEOUT = 12000;
const THIS_ROUTE_ONLY = new Set([400, 413, 422]);
const CODE_RE = /^[a-z][a-z_]{1,29}$/;     // los motivos que da la función son palabras así (not_configured, rate_limited…)
const HTTP_DATE_RE = /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d{2}:\d{2}:\d{2} GMT$/;

// Cuántos ms pide esperar el servicio con retry-after (segundos o fecha de HTTP): 0 si no pide o no se entiende, hasta 24 horas
export function askedMs(retry, t) {
  const s = String(retry == null ? '' : retry).trim();
  let ms = 0;
  if (/^\d{1,12}$/.test(s)) ms = Number(s) * 1000;
  else if (HTTP_DATE_RE.test(s)) { const at = Date.parse(s); if (Number.isFinite(at)) ms = at - t; }
  return Math.min(Math.max(ms, 0), FN_RETRY_MAX);
}

export function createWalkFn({ url, clean = () => null, fetch: doFetch, now = () => Date.now(), timeout = FN_TIMEOUT } = {}) {
  let until = 0, fails = 0, gen = 0, stamps = [];
  let okCount = 0, errCount = 0, lastOkAt = 0, lastError = null;

  const note = code => { errCount++; lastError = { code, at: now() }; };
  // gen sube con cada fallo: un pedido que salió antes de un fallo no puede dar por terminada la pausa
  function failed(retry, code) {
    fails++; gen++;
    const t = now();
    const expo = Math.min(FN_PAUSE * 2 ** (fails - 1), FN_PAUSE_MAX);
    until = t + Math.max(expo, askedMs(retry, t));
    note(code);
  }
  // el motivo que dio la función ({ ok: false, error }) si es una palabra normal; si no, el estado de HTTP
  const codeOf = (js, status) => (js && typeof js.error === 'string' && CODE_RE.test(js.error) ? js.error : status === 200 ? 'respuesta_invalida' : 'http_' + status);

  async function route(pts) {
    const f = doFetch || globalThis.fetch;
    if (!url || typeof f !== 'function' || !Array.isArray(pts) || pts.length < 2 || pts.length > FN_MAX_POINTS) return null;
    const t = now();
    if (t < until) return null;
    stamps = stamps.filter(x => x > t - 60000);
    if (stamps.length >= FN_PER_MIN) return null;
    stamps.push(t);

    const g = gen;
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), timeout);
    try {
      const r = await f(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coordinates: pts.map(p => [+p.lng.toFixed(5), +p.lat.toFixed(5)]) }),
        signal: ctl.signal,
        credentials: 'omit',
      });
      const js = await r.json().catch(() => null);   // también las respuestas con error traen el motivo
      if (THIS_ROUTE_ONLY.has(r.status)) { note(codeOf(js, r.status)); return null; }
      const res = r.ok && js && js.ok === true ? clean({ coords: js.coords, km: js.km, snap: js.snap }) : null;
      if (!res) { failed(r.headers.get('retry-after'), codeOf(js, r.status)); return null; }
      okCount++; lastOkAt = now();
      if (g === gen) { fails = 0; until = 0; }   // solo si no hubo ningún fallo mientras esperaba la respuesta
      return res;
    } catch (e) {
      failed(undefined, e && e.name === 'AbortError' ? 'demora' : 'sin_conexion');
      return null;
    } finally { clearTimeout(timer); }
  }

  return { route, status: () => ({ pausedMs: Math.max(0, until - now()), fails, ok: okCount, errors: errCount, lastOkAt, lastError: lastError ? { ...lastError } : null }) };
}
