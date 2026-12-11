// =====================================================================
// Función de Supabase «walk-route»: recorridos a pie con OpenRouteService.
//
// La app le manda los puntos de una caminata y esta función le pide el recorrido a OpenRouteService.
// La clave de OpenRouteService vive acá, como secreto de Supabase (ORS_API_KEY): nunca llega al
// navegador ni al código público de la app.
//
// En orden: 1) solo contesta a páginas de Belanco (y a localhost si se activa WALK_ALLOW_LOCALHOST=1, para probar
// en la computadora), 2) frena a quien pide demasiado, 3) lee el pedido (con tope en bytes) y revisa los puntos,
// 4) llama a OpenRouteService, 5) revisa que el trazado tenga sentido (distancia, tamaño, que pase por donde se pidió)
// y lo devuelve junto con cuánto movió cada punto para llevarlo a una calle (la app usa ese dato para corregir
// caminatas que vuelven sobre sus pasos).
// No guarda nada: ni los puntos ni las direcciones IP. Si algo falla, en el registro de Supabase queda
// el tipo de error y, si OpenRouteService rechaza la clave, el motivo que dio (sin la clave ni coordenadas).
//
// Es JavaScript común, sin nada de Deno: así se prueba en Node (tests/unit/walkroute.test.mjs).
// index.ts es el único que toca Deno.
// =====================================================================
export const ALLOWED_ORIGINS = ['https://belanco.app', 'https://www.belanco.app', 'https://francozefferino.github.io'];
const LOCAL_RE = /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/;   // solo si WALK_ALLOW_LOCALHOST=1: para probar en la computadora
export const MAX_POINTS = 50;        // lo máximo que acepta OpenRouteService por pedido
export const MAX_SPAN_KM = 80;       // distancia máxima entre los dos puntos más alejados: una caminata de ciudad ni se acerca
export const RATE_PER_MIN = 40;      // pedidos por minuto de una misma persona (la app pide bastante menos)
export const MAX_BODY = 8000;        // bytes; 50 puntos pesan unos 1.500
// Lo que se acepta de vuelta: los mismos límites que usa la app para guardar una ruta (cleanRoute en src/lib/routing.js)
export const MAX_COORDS = 20000;     // puntos del trazado
export const MAX_KM = 500;           // distancia de la caminata
export const MAX_SNAP_M = 3000;      // lo más lejos que puede quedar el trazado de un punto pedido (OpenRouteService lo lleva a una calle)
export const RETRY_MIN = 1, RETRY_MAX = 86400, RETRY_DEFAULT = 60;   // segundos que se le pide esperar a la app (1 s a 1 día)
// OpenRouteService cerró su dirección vieja (api.openrouteservice.org: contesta 410) y ahora atiende en api.heigit.org.
// La clave sigue siendo la misma y va igual, en el encabezado Authorization.
const ORS_URL = 'https://api.heigit.org/openrouteservice/v2/directions/foot-walking/geojson';
const ORS_TIMEOUT = 10000;

const num = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b;
// metros entre dos puntos [lng, lat]
function meters(a, b) {
  const R = 6371008.8, rad = Math.PI / 180, dLat = (b[1] - a[1]) * rad, dLng = (b[0] - a[0]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

// Cuántos segundos se le pide esperar a la app. El «retry-after» de OpenRouteService puede venir en segundos o como
// fecha de HTTP («Tue, 14 Nov 2023 22:14:50 GMT»); se lleva a segundos, entre 1 y un día. Si no se entiende, 60.
const HTTP_DATE_RE = /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d{2}:\d{2}:\d{2} GMT$/;
function retrySeconds(raw, nowMs) {
  const s = String(raw == null ? '' : raw).trim();
  let sec = NaN;
  if (/^\d{1,12}$/.test(s)) sec = Number(s);
  else if (HTTP_DATE_RE.test(s)) { const at = Date.parse(s); if (Number.isFinite(at)) sec = Math.ceil((at - nowMs) / 1000); }
  return Number.isFinite(sec) ? Math.min(RETRY_MAX, Math.max(RETRY_MIN, sec)) : RETRY_DEFAULT;
}

// El cuerpo del pedido como texto. Se lee por partes y se cuentan BYTES (no caracteres): apenas pasa del tope se corta
// sin leer el resto. → { text } | { error: 'too_large' } | { error: 'broken' } (la conexión se cortó a la mitad)
async function readBody(req, max) {
  if (Number(req.headers.get('content-length')) > max) return { error: 'too_large' };
  if (!req.body) return { text: '' };
  const reader = req.body.getReader(), chunks = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > max) { reader.cancel().catch(() => { /* ya se cortó */ }); return { error: 'too_large' }; }
      chunks.push(value);
    }
  } catch (e) { return { error: 'broken' }; }
  const all = new Uint8Array(total);
  let at = 0;
  for (const c of chunks) { all.set(c, at); at += c.byteLength; }
  return { text: new TextDecoder().decode(all) };
}

// Los puntos de la caminata, o null si no sirven
function pointsOf(body) {
  const c = body && body.coordinates;
  if (!Array.isArray(c) || c.length < 2 || c.length > MAX_POINTS) return null;
  let w = Infinity, s = Infinity, e = -Infinity, n = -Infinity;
  for (const p of c) {
    if (!Array.isArray(p) || p.length !== 2 || !num(p[0], -180, 180) || !num(p[1], -90, 90)) return null;
    w = Math.min(w, p[0]); e = Math.max(e, p[0]); s = Math.min(s, p[1]); n = Math.max(n, p[1]);
  }
  if (meters([w, s], [e, n]) > MAX_SPAN_KM * 1000) return null;
  return c;
}

// Cuántos pedidos por minuto hizo cada persona. Vive en la memoria de la función: es un freno de mano,
// no una cuenta exacta (si la función se reinicia, se vuelve a empezar).
function rateLimiter(now) {
  const hits = new Map();
  return ip => {
    const t = now(), from = t - 60000;
    let arr = hits.get(ip);
    if (!arr) { arr = []; hits.set(ip, arr); }
    while (arr.length && arr[0] <= from) arr.shift();
    if (arr.length >= RATE_PER_MIN) return Math.max(1, Math.ceil((arr[0] + 60000 - t) / 1000));   // segundos hasta poder volver a pedir
    arr.push(t);
    if (hits.size > 5000) for (const [k, v] of hits) if (!v.length || v[v.length - 1] <= from) hits.delete(k);
    return 0;
  };
}

// La respuesta de OpenRouteService convertida a lo que usa la app, revisando que tenga sentido.
// → { route } o, si no sirve, { fallo, motivo }: fallo = 'upstream_error' (viene rara o incoherente: falla del servicio)
// o 'no_route' (no hay camino que pase por donde se pidió: solo esa caminata va al respaldo); motivo = una palabra para el registro.
function routeFrom(js, pts) {
  const f = js && Array.isArray(js.features) ? js.features[0] : null;
  const raw = f && f.geometry && f.geometry.coordinates, props = (f && f.properties) || {};
  const dist = props.summary && props.summary.distance;
  if (!Array.isArray(raw) || raw.length < 2 || !num(dist, 0, 1e7)) return { fallo: 'upstream_error', motivo: 'forma' };
  if (raw.length > MAX_COORDS || dist > MAX_KM * 1000) return { fallo: 'upstream_error', motivo: 'tamano' };
  const coords = [];
  let largo = 0;   // metros del trazado, sumando tramo a tramo
  for (const c of raw) {
    if (!Array.isArray(c) || c.length < 2 || !num(c[0], -180, 180) || !num(c[1], -90, 90)) return { fallo: 'upstream_error', motivo: 'forma' };
    const p = [c[0], c[1]];   // sin la altura, si viniera
    if (coords.length) largo += meters(coords[coords.length - 1], p);
    coords.push(p);
  }
  // la distancia que informa tiene que ser la del trazado (con margen: 25% o 200 m)
  if (Math.abs(dist - largo) > Math.max(200, largo * 0.25)) return { fallo: 'upstream_error', motivo: 'distancia' };
  // snap: por cada punto de la caminata, adónde lo llevó OpenRouteService (una calle) y a cuántos metros quedó
  const wp = props.way_points;
  const snap = pts.map((p, i) => {
    const at = Array.isArray(wp) && Number.isInteger(wp[i]) && wp[i] >= 0 && wp[i] < coords.length ? coords[wp[i]] : null;
    return { d: at ? Math.round(meters(p, at)) : 0, at };
  });
  // el trazado tiene que empezar y terminar donde se pidió, y ningún punto puede haber quedado lejos de una calle
  if (meters(pts[0], coords[0]) > MAX_SNAP_M || meters(pts[pts.length - 1], coords[coords.length - 1]) > MAX_SNAP_M || snap.some(s => s.d > MAX_SNAP_M)) return { fallo: 'no_route', motivo: 'lejos' };
  return { route: { ok: true, coords, km: Math.round(dist) / 1000, snap } };
}

// Para el registro de Supabase: el motivo con que OpenRouteService rechazó la clave, en pocas palabras.
// Nunca lleva la clave (si la repitiera, se tapa) ni coordenadas (los números con decimales se quitan).
function motivoDe(js, text, key) {
  const e = js && js.error;
  const m = e ? (typeof e === 'string' ? e : e.message || JSON.stringify(e)) : text;
  return String(m == null ? '' : m).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().split(key).join('***').replace(/-?\d+\.\d+/g, '#').slice(0, 120);
}
// …y los contadores de uso que informa (cuántos pedidos le quedan), solo esos encabezados.
function usoDe(headers) {
  const out = [];
  headers.forEach((v, k) => { if (/^(x-ratelimit|retry-after)/.test(k)) out.push(k + '=' + String(v).slice(0, 30)); });
  return out.join(' ');
}
// …y la forma de la clave guardada en Supabase (nunca la clave): su largo y si solo tiene letras, números, + y /
// (con = al final). Las de OpenRouteService son así: si quedó con comillas, espacios o cortada, se nota acá.
function formaDe(key) {
  return 'largo=' + key.length + ' formato=' + (/^[A-Za-z0-9+/]+={0,2}$/.test(key) ? 'ok' : 'raro');
}

export function createHandler({ env = () => undefined, fetch: doFetch = globalThis.fetch, now = Date.now } = {}) {
  const allow = rateLimiter(now);
  // localhost solo si se lo pide a propósito (únicamente el valor «1»); en producción esa variable no existe
  const okOrigin = o => typeof o === 'string' && (ALLOWED_ORIGINS.includes(o) || (env('WALK_ALLOW_LOCALHOST') === '1' && LOCAL_RE.test(o)));
  function headersFor(origin, extra = {}) {
    const h = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', Vary: 'Origin', ...extra };
    if (okOrigin(origin)) {
      h['Access-Control-Allow-Origin'] = origin;
      h['Access-Control-Allow-Methods'] = 'POST, GET, OPTIONS';
      h['Access-Control-Allow-Headers'] = 'content-type, authorization, apikey, x-client-info';
      h['Access-Control-Expose-Headers'] = 'Retry-After';   // sin esto el navegador no deja que la app lea cuánto esperar
      h['Access-Control-Max-Age'] = '86400';
    }
    return h;
  }
  const send = (status, body, origin, extra) => new Response(body === null ? null : JSON.stringify(body), { status, headers: headersFor(origin, extra) });
  const fail = (status, error, origin, extra) => send(status, { ok: false, error }, origin, extra);

  return async function handle(req) {
    const origin = req.headers.get('origin');
    if (req.method === 'OPTIONS') return okOrigin(origin) ? send(204, null, origin) : fail(403, 'origin_not_allowed', origin);
    if (req.method === 'GET') return send(200, { ok: true, service: 'walk-route' }, origin);   // solo dice que está en pie
    if (req.method !== 'POST') return fail(405, 'method_not_allowed', origin);

    if (!origin) return fail(403, 'origin_required', origin);
    if (!okOrigin(origin)) return fail(403, 'origin_not_allowed', origin);

    // quién pregunta: la IP que agrega Cloudflare (cf-connecting-ip). x-forwarded-for no sirve: lo puede escribir cualquiera
    const ip = (req.headers.get('cf-connecting-ip') || '').trim().slice(0, 64) || 'desconocida';
    const wait = allow(ip);
    if (wait) return fail(429, 'too_many', origin, { 'Retry-After': String(wait) });

    const key = env('ORS_API_KEY');
    if (!key) return fail(503, 'not_configured', origin);

    const got = await readBody(req, MAX_BODY);
    if (got.error === 'too_large') return fail(413, 'too_large', origin);
    if (got.error) return fail(400, 'bad_request', origin);
    let body = null;
    try { body = JSON.parse(got.text); } catch (e) { /* queda en null */ }
    const pts = pointsOf(body);
    if (!pts) return fail(400, 'bad_request', origin);

    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), ORS_TIMEOUT);
    let status, answer;
    try {
      const r = await doFetch(ORS_URL, {
        method: 'POST',
        headers: { Authorization: key, 'Content-Type': 'application/json; charset=utf-8', Accept: 'application/geo+json, application/json' },
        body: JSON.stringify({ coordinates: pts, radiuses: pts.map(() => -1), instructions: false }),
        signal: ctl.signal,
      });
      status = r.status;
      answer = { text: await r.text(), retry: r.headers.get('retry-after'), uso: usoDe(r.headers) };
    } catch (e) {
      console.error('walk-route: sin respuesta de OpenRouteService', e && e.name);
      return e && e.name === 'AbortError' ? fail(504, 'timeout', origin) : fail(502, 'upstream_error', origin);
    } finally { clearTimeout(timer); }

    let js = null;
    try { js = JSON.parse(answer.text); } catch (e) { /* queda en null */ }
    if (status === 429) return fail(429, 'rate_limited', origin, { 'Retry-After': String(retrySeconds(answer.retry, now())) });
    if (status === 401 || status === 403) { console.error('walk-route: OpenRouteService rechazó la clave', status, motivoDe(js, answer.text, key), answer.uso, formaDe(key)); return fail(502, 'upstream_auth', origin); }
    if (status >= 400 && status < 500) {
      const code = js && js.error && js.error.code;
      console.error('walk-route: OpenRouteService', status, code);
      // 410 (retirado) o 404 sin código de OpenRouteService: la dirección del servicio ya no existe. No es culpa
      // del recorrido, así que se avisa como falla del servicio (la app hace una pausa en vez de insistir con cada caminata).
      if (status === 410 || (status === 404 && !code)) return fail(502, 'upstream_gone', origin);
      return fail(422, code === 2009 || code === 2010 ? 'no_route' : 'rejected', origin);
    }
    const out = status === 200 ? routeFrom(js, pts) : { fallo: 'upstream_error', motivo: 'estado' };
    if (!out.route) { console.error('walk-route: respuesta de OpenRouteService descartada', status, out.motivo); return fail(out.fallo === 'no_route' ? 422 : 502, out.fallo, origin); }
    return send(200, out.route, origin);
  };
}
