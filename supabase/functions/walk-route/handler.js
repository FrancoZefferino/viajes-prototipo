// =====================================================================
// Función de Supabase «walk-route»: recorridos a pie con OpenRouteService.
//
// La app le manda los puntos de una caminata y esta función le pide el recorrido a OpenRouteService.
// La clave de OpenRouteService vive acá, como secreto de Supabase (ORS_API_KEY): nunca llega al
// navegador ni al código público de la app.
//
// En orden: 1) solo contesta a páginas de Belanco, 2) frena a quien pide demasiado, 3) revisa los puntos,
// 4) llama a OpenRouteService, 5) devuelve el trazado, la distancia y cuánto movió cada punto para llevarlo
// a una calle (la app usa ese dato para corregir caminatas que vuelven sobre sus pasos).
// No guarda nada: ni los puntos ni las direcciones IP. Si algo falla, en el registro de Supabase queda
// el tipo de error y, si OpenRouteService rechaza la clave, el motivo que dio (sin la clave ni coordenadas).
//
// Es JavaScript común, sin nada de Deno: así se prueba en Node (tests/unit/walkroute.test.mjs).
// index.ts es el único que toca Deno.
// =====================================================================
export const ALLOWED_ORIGINS = ['https://belanco.app', 'https://www.belanco.app', 'https://francozefferino.github.io'];
const LOCAL_RE = /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/;   // para probar en la computadora
export const MAX_POINTS = 50;        // lo máximo que acepta OpenRouteService por pedido
export const MAX_SPAN_KM = 80;       // distancia máxima entre los dos puntos más alejados: una caminata de ciudad ni se acerca
export const RATE_PER_MIN = 40;      // pedidos por minuto de una misma persona (la app pide bastante menos)
export const MAX_BODY = 8000;        // bytes; 50 puntos pesan unos 1.500
// OpenRouteService cerró su dirección vieja (api.openrouteservice.org: contesta 410) y ahora atiende en api.heigit.org.
// La clave sigue siendo la misma y va igual, en el encabezado Authorization.
const ORS_URL = 'https://api.heigit.org/openrouteservice/v2/directions/foot-walking/geojson';
const ORS_TIMEOUT = 10000;

const num = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b;
const okOrigin = o => typeof o === 'string' && (ALLOWED_ORIGINS.includes(o) || LOCAL_RE.test(o));
// metros entre dos puntos [lng, lat]
function meters(a, b) {
  const R = 6371008.8, rad = Math.PI / 180, dLat = (b[1] - a[1]) * rad, dLng = (b[0] - a[0]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function headersFor(origin, extra = {}) {
  const h = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', Vary: 'Origin', ...extra };
  if (okOrigin(origin)) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Access-Control-Allow-Methods'] = 'POST, GET, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'content-type, authorization, apikey, x-client-info';
    h['Access-Control-Max-Age'] = '86400';
  }
  return h;
}
const send = (status, body, origin, extra) => new Response(body === null ? null : JSON.stringify(body), { status, headers: headersFor(origin, extra) });
const fail = (status, error, origin, extra) => send(status, { ok: false, error }, origin, extra);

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

// La respuesta de OpenRouteService convertida a lo que usa la app, o null si viene rara
function routeFrom(js, pts) {
  const f = js && Array.isArray(js.features) ? js.features[0] : null;
  const raw = f && f.geometry && f.geometry.coordinates, props = (f && f.properties) || {};
  const dist = props.summary && props.summary.distance;
  if (!Array.isArray(raw) || raw.length < 2 || !num(dist, 0, 1e7)) return null;
  const coords = [];
  for (const c of raw) {
    if (!Array.isArray(c) || c.length < 2 || !num(c[0], -180, 180) || !num(c[1], -90, 90)) return null;
    coords.push([c[0], c[1]]);   // sin la altura, si viniera
  }
  // snap: por cada punto de la caminata, adónde lo llevó OpenRouteService (una calle) y a cuántos metros quedó
  const wp = props.way_points;
  const snap = pts.map((p, i) => {
    const at = Array.isArray(wp) && Number.isInteger(wp[i]) && wp[i] >= 0 && wp[i] < coords.length ? coords[wp[i]] : null;
    return { d: at ? Math.round(meters(p, at)) : 0, at };
  });
  return { ok: true, coords, km: Math.round(dist) / 1000, snap };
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
  return async function handle(req) {
    const origin = req.headers.get('origin');
    if (req.method === 'OPTIONS') return okOrigin(origin) ? send(204, null, origin) : fail(403, 'origin_not_allowed', origin);
    if (req.method === 'GET') return send(200, { ok: true, service: 'walk-route', configured: !!env('ORS_API_KEY') }, origin);
    if (req.method !== 'POST') return fail(405, 'method_not_allowed', origin);

    if (!origin) return fail(403, 'origin_required', origin);
    if (!okOrigin(origin)) return fail(403, 'origin_not_allowed', origin);

    const ip = req.headers.get('cf-connecting-ip') || (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'desconocida';
    const wait = allow(ip);
    if (wait) return fail(429, 'too_many', origin, { 'Retry-After': String(wait) });

    const key = env('ORS_API_KEY');
    if (!key) return fail(503, 'not_configured', origin);

    if (Number(req.headers.get('content-length')) > MAX_BODY) return fail(413, 'too_large', origin);
    const text = await req.text();
    if (text.length > MAX_BODY) return fail(413, 'too_large', origin);
    let body = null;
    try { body = JSON.parse(text); } catch (e) { /* queda en null */ }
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
    if (status === 429) return fail(429, 'rate_limited', origin, { 'Retry-After': /^\d{1,5}$/.test(answer.retry || '') ? answer.retry : '60' });
    if (status === 401 || status === 403) { console.error('walk-route: OpenRouteService rechazó la clave', status, motivoDe(js, answer.text, key), answer.uso, formaDe(key)); return fail(502, 'upstream_auth', origin); }
    if (status >= 400 && status < 500) {
      const code = js && js.error && js.error.code;
      console.error('walk-route: OpenRouteService', status, code);
      // 410 (retirado) o 404 sin código de OpenRouteService: la dirección del servicio ya no existe. No es culpa
      // del recorrido, así que se avisa como falla del servicio (la app hace una pausa en vez de insistir con cada caminata).
      if (status === 410 || (status === 404 && !code)) return fail(502, 'upstream_gone', origin);
      return fail(422, code === 2009 || code === 2010 ? 'no_route' : 'rejected', origin);
    }
    const route = status === 200 ? routeFrom(js, pts) : null;
    if (!route) { console.error('walk-route: respuesta inesperada de OpenRouteService', status); return fail(502, 'upstream_error', origin); }
    return send(200, route, origin);
  };
}
