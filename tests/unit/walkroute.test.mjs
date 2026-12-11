// v52 · Función de Supabase «walk-route»: calcula las caminatas con OpenRouteService.
// La clave de OpenRouteService vive solo en el servidor (secreto ORS_API_KEY): la app y esta prueba nunca la comparten.
import { t, done } from './fakeenv.mjs';
const { createHandler, ALLOWED_ORIGINS, MAX_POINTS, RATE_PER_MIN } = await import('../../supabase/functions/walk-route/handler.js');

const logs = [];   // lo que la función anota en el registro de Supabase (no ensucia la salida de la prueba)
console.error = (...a) => { logs.push(a.map(String).join(' ')); };

const KEY = 'ORS-CLAVE-SECRETA-123';
// OpenRouteService cerró su dirección vieja (api.openrouteservice.org contesta 410) y ahora atiende en api.heigit.org
const ORS_URL = 'https://api.heigit.org/openrouteservice/v2/directions/foot-walking/geojson';
const PTS = [[2.2945, 48.8584], [2.3376, 48.8606], [2.2950, 48.8738]];   // [lng, lat]: Eiffel → Louvre → Arco
// el trazado que devuelve OpenRouteService; el 2.º punto de la caminata quedó ~29 m al este (lo llevó a una calle)
const LINE = [[2.2945, 48.8584], [2.3, 48.857], [2.338, 48.8606], [2.31, 48.866], [2.295, 48.8738]];
const orsOk = (extra = {}) => ({ status: 200, body: { type: 'FeatureCollection', features: [{ type: 'Feature',
  properties: { way_points: [0, 2, 4], summary: { distance: 6543.21, duration: 4700 } }, geometry: { type: 'LineString', coordinates: LINE } }] }, ...extra });

// OpenRouteService de mentira: anota cada pedido y contesta lo que se le indique
function fakeOrs(reply) {
  const calls = [];
  const f = async (url, init) => {
    calls.push({ url, init });
    const r = typeof reply === 'function' ? await reply(url, init, calls.length) : reply;
    if (r instanceof Error) throw r;
    return new Response(typeof r.body === 'string' ? r.body : JSON.stringify(r.body), { status: r.status ?? 200, headers: { 'content-type': 'application/json', ...(r.headers || {}) } });
  };
  f.calls = calls;
  return f;
}
const mk = (reply, opts = {}) => {
  const f = fakeOrs(reply);
  const h = createHandler({ env: n => (n === 'ORS_API_KEY' && !opts.noKey ? (opts.key || KEY) : undefined), fetch: f, now: opts.now || (() => 1_700_000_000_000) });
  return { h, f };
};
const all = [];   // todo lo que la función contestó: al final se revisa que la clave no aparezca en ningún lado
async function call(h, { method = 'POST', origin = 'https://belanco.app', body, raw, ip = '203.0.113.7', headers = {} } = {}) {
  const hd = { 'content-type': 'application/json', 'x-forwarded-for': ip, ...headers };
  if (origin) hd.origin = origin;
  const init = { method, headers: hd };
  if (method === 'POST') init.body = raw !== undefined ? raw : JSON.stringify(body);
  const res = await h(new Request('https://tqdwdufcxlhxepeftgao.supabase.co/functions/v1/walk-route', init));
  const text = await res.text();
  let json = null; try { json = JSON.parse(text); } catch (e) { /* no era JSON */ }
  const out = { status: res.status, headers: res.headers, text, json };
  all.push(JSON.stringify([text, [...res.headers]]));
  return out;
}

// ---------- quién puede preguntar (navegadores desde las direcciones de Belanco) ----------
t(ALLOWED_ORIGINS.includes('https://belanco.app') && ALLOWED_ORIGINS.includes('https://www.belanco.app') && ALLOWED_ORIGINS.includes('https://francozefferino.github.io'), '52: se aceptan belanco.app, www.belanco.app y la dirección vieja de GitHub Pages');
{
  const { h, f } = mk(orsOk());
  let r = await call(h, { method: 'OPTIONS', headers: { 'access-control-request-method': 'POST' } });
  t(r.status === 204 && r.headers.get('access-control-allow-origin') === 'https://belanco.app', '52: la consulta previa del navegador (OPTIONS) de belanco.app se acepta', [r.status, r.headers.get('access-control-allow-origin')]);
  t(/POST/.test(r.headers.get('access-control-allow-methods') || '') && /content-type/i.test(r.headers.get('access-control-allow-headers') || ''), '52: la respuesta previa permite POST y el encabezado content-type');
  t(/origin/i.test(r.headers.get('vary') || ''), '52: la respuesta varía según el origen (Vary: Origin)');
  r = await call(h, { method: 'OPTIONS', origin: 'https://sitio-ajeno.example' });
  t(r.status === 403 && !r.headers.get('access-control-allow-origin'), '52: una página ajena no recibe permiso (403 y sin permiso CORS)', [r.status, r.headers.get('access-control-allow-origin')]);
  r = await call(h, { origin: 'https://sitio-ajeno.example', body: { coordinates: PTS } });
  t(r.status === 403 && r.json && r.json.error === 'origin_not_allowed' && f.calls.length === 0, '52: un pedido desde un sitio ajeno se rechaza sin llamar a OpenRouteService', [r.status, f.calls.length]);
  r = await call(h, { origin: null, body: { coordinates: PTS } });
  t(r.status === 403 && f.calls.length === 0, '52: un pedido sin origen (no viene de un navegador) se rechaza sin llamar a OpenRouteService', [r.status, f.calls.length]);
  r = await call(h, { origin: 'https://belanco.app.ajeno.example', body: { coordinates: PTS } });
  t(r.status === 403 && f.calls.length === 0, '52: un dominio que solo empieza igual (belanco.app.ajeno.example) no pasa', r.status);
  r = await call(h, { origin: 'http://localhost:5240', body: { coordinates: PTS } });
  t(r.status === 200 && r.headers.get('access-control-allow-origin') === 'http://localhost:5240', '52: localhost se acepta (para probar en la computadora)', r.status);
  r = await call(h, { origin: 'http://127.0.0.1:5173', body: { coordinates: PTS } });
  t(r.status === 200, '52: 127.0.0.1 también', r.status);
  r = await call(h, { origin: 'https://localhost', body: { coordinates: PTS } });
  t(r.status === 403, '52: https://localhost (otra cosa que localhost común) no se acepta', r.status);
}

// ---------- estado del servicio ----------
{
  let { h } = mk(orsOk());
  let r = await call(h, { method: 'GET', origin: null });
  t(r.status === 200 && r.json && r.json.ok === true && r.json.configured === true, '52: GET informa que el servicio está listo y con clave', r.text);
  ({ h } = mk(orsOk(), { noKey: true }));
  r = await call(h, { method: 'GET', origin: null });
  t(r.status === 200 && r.json && r.json.ok === true && r.json.configured === false, '52: GET informa que todavía falta cargar la clave', r.text);
  r = await call(h, { method: 'DELETE', origin: 'https://belanco.app' });
  t(r.status === 405, '52: otros métodos (DELETE) dan 405', r.status);
}
{
  const { h, f } = mk(orsOk(), { noKey: true });
  const r = await call(h, { body: { coordinates: PTS } });
  t(r.status === 503 && r.json && r.json.error === 'not_configured' && f.calls.length === 0, '52: sin clave cargada → 503 «not_configured» y no se llama a nadie', [r.status, r.text]);
}

// ---------- lo que se acepta como pedido ----------
{
  const { h, f } = mk(orsOk());
  const bad = [
    ['sin coordenadas', {}],
    ['coordenadas que no es una lista', { coordinates: 'x' }],
    ['un solo punto', { coordinates: [PTS[0]] }],
    ['un punto con una sola coordenada', { coordinates: [[2.29], [2.3, 48.8]] }],
    ['un punto con tres coordenadas', { coordinates: [[2.29, 48.85, 30], [2.3, 48.8]] }],
    ['coordenadas escritas como texto', { coordinates: [['2.29', '48.85'], [2.3, 48.8]] }],
    ['coordenada vacía (null)', { coordinates: [[null, 48.85], [2.3, 48.8]] }],
    ['longitud fuera de rango', { coordinates: [[181, 48.85], [2.3, 48.8]] }],
    ['latitud fuera de rango', { coordinates: [[2.29, 91], [2.3, 48.8]] }],
    ['puntos muy lejos entre sí (París y Roma)', { coordinates: [[2.29, 48.85], [12.49, 41.9]] }],
    [`más de ${MAX_POINTS} puntos`, { coordinates: Array.from({ length: MAX_POINTS + 1 }, (_, i) => [2.29 + i * 0.0001, 48.85]) }],
  ];
  for (const [name, body] of bad) {
    const r = await call(h, { body });
    t(r.status === 400 && r.json && r.json.error === 'bad_request', `52: se rechaza con 400: ${name}`, [r.status, r.text]);
  }
  let r = await call(h, { raw: '{esto no es json' });
  t(r.status === 400 && r.json && r.json.error === 'bad_request', '52: un cuerpo que no es JSON → 400', [r.status, r.text]);
  r = await call(h, { raw: JSON.stringify({ coordinates: PTS, relleno: 'x'.repeat(20000) }) });
  t(r.status === 413 && r.json && r.json.error === 'too_large', '52: un cuerpo enorme → 413', [r.status, r.text]);
  t(f.calls.length === 0, '52: ningún pedido inválido llegó a OpenRouteService', f.calls.length);
  r = await call(h, { body: { coordinates: Array.from({ length: MAX_POINTS }, (_, i) => [2.29 + i * 0.0002, 48.85 + i * 0.0001]) } });
  t(r.status === 200, `52: justo ${MAX_POINTS} puntos sí se acepta`, [r.status, r.text.slice(0, 120)]);
}

// ---------- lo que se le pide a OpenRouteService ----------
{
  const { h, f } = mk(orsOk());
  await call(h, { body: { coordinates: PTS, instructions: true, profile: 'driving-car', api_key: 'otra', extra: 1 } });
  const c = f.calls[0] || {};
  t(f.calls.length === 1 && c.url === ORS_URL, '52: una sola llamada, al perfil «foot-walking» en formato geojson', [f.calls.length, c.url]);
  t(c.init && c.init.method === 'POST', '52: la llamada es POST');
  t(c.init && c.init.headers && c.init.headers.Authorization === KEY, '52: la clave viaja en el encabezado Authorization');
  t(c.init && c.init.headers && /application\/json/.test(c.init.headers['Content-Type'] || ''), '52: se envía como JSON');
  const sent = c.init && c.init.body ? JSON.parse(c.init.body) : {};
  t(JSON.stringify(sent.coordinates) === JSON.stringify(PTS), '52: los puntos se envían tal cual, en el mismo orden', sent.coordinates);
  t(sent.instructions === false, '52: no se piden indicaciones paso a paso (más liviano)', sent.instructions);
  t(Array.isArray(sent.radiuses) && sent.radiuses.length === PTS.length && sent.radiuses.every(x => x === -1), '52: sin límite de búsqueda de calle para cada punto (radiuses -1)', sent.radiuses);
  t(Object.keys(sent).sort().join() === 'coordinates,instructions,radiuses', '52: del pedido de la app solo se toman los puntos (nada más se reenvía)', Object.keys(sent));
  t(!!c.url && c.url.indexOf(KEY) === -1 && !/api_key/i.test(c.url), '52: la clave nunca va en la dirección', c.url);
}

// ---------- lo que se le devuelve a la app ----------
{
  const { h } = mk(orsOk());
  const r = await call(h, { body: { coordinates: PTS } });
  const j = r.json || {};
  t(r.status === 200 && j.ok === true, '52: respuesta correcta (200, ok)', [r.status, r.text.slice(0, 120)]);
  t(JSON.stringify(j.coords) === JSON.stringify(LINE), '52: el trazado vuelve igual, como [lng, lat]', j.coords);
  t(j.km === 6.543, '52: la distancia pasa de metros a km con 3 decimales (6543.21 m → 6.543)', j.km);
  t(Array.isArray(j.snap) && j.snap.length === PTS.length, '52: viene un dato de «ajuste a la calle» por cada punto', j.snap);
  t(j.snap && JSON.stringify(j.snap[0].at) === JSON.stringify(LINE[0]) && j.snap[0].d === 0, '52: el primer punto ya estaba sobre la calle (d = 0)', j.snap && j.snap[0]);
  t(j.snap && JSON.stringify(j.snap[1].at) === JSON.stringify(LINE[2]) && j.snap[1].d >= 28 && j.snap[1].d <= 31, '52: el segundo punto se movió ~29 m hasta la calle y dice adónde (at)', j.snap && j.snap[1]);
  t(j.snap && j.snap[2].d === 0, '52: el último punto también', j.snap && j.snap[2]);
  t(/application\/json/.test(r.headers.get('content-type') || '') && /no-store/.test(r.headers.get('cache-control') || ''), '52: se contesta JSON y sin guardar en caché');
  t(r.headers.get('access-control-allow-origin') === 'https://belanco.app', '52: la respuesta correcta lleva el permiso CORS del origen');
}
{
  // way_points ausente o con índices fuera del trazado: la ruta sirve igual, sin datos de ajuste
  const noWp = orsOk(); delete noWp.body.features[0].properties.way_points;
  let { h } = mk(noWp);
  let r = await call(h, { body: { coordinates: PTS } });
  t(r.status === 200 && !!r.json && !!r.json.snap && r.json.snap.length === 3 && r.json.snap.every(s => s.d === 0 && s.at === null), '52: sin way_points la ruta sirve y el ajuste queda en blanco', [r.status, r.json && r.json.snap]);
  const badWp = orsOk(); badWp.body.features[0].properties.way_points = [0, 99, 4];
  ({ h } = mk(badWp));
  r = await call(h, { body: { coordinates: PTS } });
  t(r.status === 200 && !!r.json && !!r.json.snap && r.json.snap[1].at === null && r.json.snap[1].d === 0 && r.json.snap[0].at !== null, '52: un índice fuera del trazado solo deja en blanco ese punto', [r.status, r.json && r.json.snap]);
  // coordenadas con altura (3 valores): se devuelven solo [lng, lat]
  const h3 = orsOk(); h3.body.features[0].geometry.coordinates = LINE.map(c => [...c, 35.5]);
  ({ h } = mk(h3));
  r = await call(h, { body: { coordinates: PTS } });
  t(r.status === 200 && !!r.json && JSON.stringify(r.json.coords) === JSON.stringify(LINE), '52: si llegara con altura, se devuelve solo [lng, lat]', r.json && r.json.coords && r.json.coords[0]);
}

// ---------- cuando OpenRouteService falla ----------
{
  const abort = Object.assign(new Error('The operation was aborted'), { name: 'AbortError' });
  const cases = [
    ['no encuentra una calle cerca (2010)', { status: 404, body: { error: { code: 2010, message: 'Could not find routable point within a radius of 350.0 meters of specified coordinate 0: 2.0 48.0.' } } }, 422, 'no_route'],
    ['no hay camino entre los puntos (2009)', { status: 404, body: { error: { code: 2009, message: 'Route could not be found - Unable to find a route between points 1 and 2' } } }, 422, 'no_route'],
    ['rechaza el pedido (400)', { status: 400, body: { error: { code: 2003, message: 'Parameter value is not valid' } } }, 422, 'rejected'],
    ['la dirección ya no existe (410, como pasó con api.openrouteservice.org)', { status: 410, body: 'Gone' }, 502, 'upstream_gone'],
    ['404 sin código de OpenRouteService (dirección equivocada, no un recorrido imposible)', { status: 404, body: { message: 'Not Found' } }, 502, 'upstream_gone'],
    ['clave inválida (401)', { status: 401, body: { error: 'Unauthorized' } }, 502, 'upstream_auth'],
    ['clave sin permiso (403)', { status: 403, body: { error: 'Access to this API has been disallowed' } }, 502, 'upstream_auth'],
    ['límite de uso (429)', { status: 429, body: { error: 'Rate limit exceeded' }, headers: { 'retry-after': '37' } }, 429, 'rate_limited'],
    ['error del servidor (500)', { status: 500, body: { error: 'boom' } }, 502, 'upstream_error'],
    ['servicio caído (503)', { status: 503, body: 'caído' }, 502, 'upstream_error'],
    ['responde 200 pero sin trazado', { status: 200, body: { features: [] } }, 502, 'upstream_error'],
    ['responde 200 con algo que no es JSON', { status: 200, body: 'hola' }, 502, 'upstream_error'],
    ['responde 200 con un trazado de un solo punto', { status: 200, body: { features: [{ properties: { summary: { distance: 5 } }, geometry: { coordinates: [[2.29, 48.85]] } }] } }, 502, 'upstream_error'],
    ['responde 200 con una distancia que no es número', { status: 200, body: { features: [{ properties: { summary: { distance: 'x' } }, geometry: { coordinates: LINE } }] } }, 502, 'upstream_error'],
    ['sin conexión', new TypeError('fetch failed'), 502, 'upstream_error'],
    ['demora demasiado (se corta)', abort, 504, 'timeout'],
  ];
  for (const [name, reply, status, code] of cases) {
    const { h, f } = mk(reply);
    const r = await call(h, { body: { coordinates: PTS } });
    t(r.status === status && r.json && r.json.ok !== true && r.json.error === code, `52: OpenRouteService ${name} → ${status} «${code}»`, [r.status, r.text.slice(0, 160)]);
    t(f.calls.length === 1, `52: …y se llamó una sola vez (no se reintenta desde la función): ${name}`, f.calls.length);
    if (status === 429 && name.startsWith('límite')) t(r.headers.get('retry-after') === '37', '52: el 429 conserva el «retry-after» de OpenRouteService', r.headers.get('retry-after'));
    t(r.headers.get('access-control-allow-origin') === 'https://belanco.app', `52: el error también lleva CORS (así la app puede leerlo): ${name}`);
  }
}

// ---------- límite por persona ----------
{
  let now = 1_700_000_000_000;
  const { h, f } = mk(orsOk(), { now: () => now });
  let last = null;
  for (let i = 0; i < RATE_PER_MIN; i++) last = await call(h, { body: { coordinates: PTS }, ip: '198.51.100.9' });
  t(last.status === 200 && f.calls.length === RATE_PER_MIN, `52: hasta ${RATE_PER_MIN} pedidos por minuto de la misma persona pasan`, [last.status, f.calls.length]);
  let r = await call(h, { body: { coordinates: PTS }, ip: '198.51.100.9' });
  t(r.status === 429 && r.json && r.json.error === 'too_many' && Number(r.headers.get('retry-after')) >= 1 && f.calls.length === RATE_PER_MIN, '52: el siguiente se frena con 429 «too_many» (con «retry-after») y no llega a OpenRouteService', [r.status, r.text, f.calls.length]);
  r = await call(h, { body: { coordinates: PTS }, ip: '198.51.100.10' });
  t(r.status === 200, '52: otra persona (otra IP) no se ve afectada', r.status);
  r = await call(h, { body: { coordinates: PTS }, ip: '198.51.100.9', headers: { 'x-forwarded-for': '198.51.100.9, 10.0.0.1' } });
  t(r.status === 429, '52: se cuenta por la primera IP de x-forwarded-for', r.status);
  now += 61_000;
  r = await call(h, { body: { coordinates: PTS }, ip: '198.51.100.9' });
  t(r.status === 200, '52: pasado el minuto vuelve a pasar', r.status);
}

// ---------- v53 · si rechaza la clave, el registro dice el motivo (sin la clave y sin coordenadas) ----------
{
  // lo que la función anotó en el registro durante ese único pedido
  const run = async (reply, opts) => { const antes = logs.length; const { h } = mk(reply, opts); await call(h, { body: { coordinates: PTS } }); return logs.slice(antes).join(' | '); };
  let line = await run({ status: 403, body: { error: 'Access to this API has been disallowed' } });
  t(/403/.test(line) && line.includes('Access to this API has been disallowed'), '53: si rechaza la clave, el registro anota el motivo que dio OpenRouteService', line);
  line = await run({ status: 403, body: { error: 'Quota exceeded' }, headers: { 'x-ratelimit-remaining-day': '0', 'x-ratelimit-limit-day': '2000', 'x-otro-dato': 'no-va' } });
  t(line.includes('Quota exceeded') && line.includes('x-ratelimit-remaining-day=0') && line.includes('x-ratelimit-limit-day=2000'), '53: …y los contadores de uso que informa (cuántos le quedan)', line);
  t(!line.includes('x-otro-dato') && !line.includes('no-va'), '53: …pero no anota otros encabezados', line);
  line = await run({ status: 403, body: { error: 'la clave ' + KEY + ' fue rechazada' } });
  t(!line.includes(KEY) && line.includes('fue rechazada'), '53: si OpenRouteService repitiera la clave en su mensaje, el registro no la lleva', line);
  line = await run({ status: 403, body: { error: 'punto 2.2945, 48.8584 sin acceso' } });
  t(line.includes('sin acceso') && !/\d+\.\d+/.test(line), '53: ni coordenadas, si vinieran en el mensaje', line);
  line = await run({ status: 403, body: '<html><body><h1>Forbidden by firewall</h1></body></html>' });
  t(line.includes('Forbidden by firewall') && !line.includes('<'), '53: si la respuesta no es JSON (una página de bloqueo), anota el comienzo del texto sin etiquetas', line);
  line = await run({ status: 401, body: { error: { code: 4001, message: 'Invalid token' } } });
  t(/401/.test(line) && line.includes('Invalid token'), '53: el motivo también se saca de mensajes con forma {error:{message}}', line);
  line = await run({ status: 403, body: { error: 'x'.repeat(500) } });
  t(line.length > 0 && line.length < 300, '53: un motivo larguísimo se corta', line.length);
  // la forma de la clave guardada (nunca la clave): sirve para notar que quedó mal copiada en Supabase
  const BUENA = 'eyJ0ZXN0IjoiY2xhdmUifQ==';   // clave de mentira con el mismo formato que las de OpenRouteService (base64)
  line = await run({ status: 403, body: { error: 'Access to this API has been disallowed' } }, { key: BUENA });
  t(line.includes('largo=' + BUENA.length) && line.includes('formato=ok') && !line.includes(BUENA), '53: si rechaza la clave, el registro anota su largo y si el formato es el esperado, sin anotar la clave', line);
  line = await run({ status: 401, body: { error: 'x' } }, { key: '"' + BUENA + '"' });
  t(line.includes('formato=raro') && line.includes('largo=' + (BUENA.length + 2)), '53: …y avisa si la clave quedó guardada con comillas', line);
  line = await run({ status: 403, body: { error: 'x' } }, { key: BUENA + ' ' });
  t(line.includes('formato=raro'), '53: …o con un espacio al final', line);
  line = await run({ status: 403, body: { error: 'x' } }, { key: BUENA.slice(0, 7) + '\n' + BUENA.slice(7) });
  t(line.includes('formato=raro'), '53: …o con un salto de línea en el medio', line);
}

// ---------- la clave no se filtra ----------
t(all.length > 40 && all.every(x => x.indexOf(KEY) === -1), '52: la clave de OpenRouteService no aparece en ninguna respuesta (cuerpos ni encabezados)', all.length);

// ---------- el registro de la función ----------
t(logs.length > 0 && logs.every(x => x.indexOf(KEY) === -1 && !/\d+\.\d{3,}/.test(x)), '52: lo que la función anota en su registro no lleva la clave ni coordenadas', logs);

done();
