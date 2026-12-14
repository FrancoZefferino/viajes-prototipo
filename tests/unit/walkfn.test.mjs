// v52 · Cliente de la función de caminatas (src/lib/walkfn.js): pide primero a la función de Supabase,
// se toma una pausa si falla o se satura y no se pasa de pedidos por minuto. Si no sirve, devuelve null y la app usa el respaldo.
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const { createWalkFn, FN_PER_MIN, FN_MAX_POINTS, FN_PAUSE, FN_PAUSE_MAX, FN_RETRY_MAX } = await import('../../src/lib/walkfn.js');
const { cleanRoute } = await import('../../src/lib/routing.js');

const URL_FN = 'https://fn.example/functions/v1/walk-route';
const PTS = [{ lat: 48.8584, lng: 2.2945 }, { lat: 48.8606, lng: 2.3376 }, { lat: 48.8738, lng: 2.295 }];
const LINE = [[2.2945, 48.8584], [2.3, 48.857], [2.338, 48.8606], [2.31, 48.866], [2.295, 48.8738]];
const okBody = { ok: true, coords: LINE, km: 6.543, snap: [{ d: 0, at: LINE[0] }, { d: 29, at: LINE[2] }, { d: 0, at: LINE[4] }] };
const GOOD = { status: 200, body: okBody };

// «Internet» de mentira, con reloj propio
function mk(reply, o = {}) {
  const calls = []; let now = 1_700_000_000_000;
  const f = async (url, init) => {
    calls.push({ url, init });
    const r = typeof reply === 'function' ? await reply(calls.length, init) : reply;
    if (r instanceof Error) throw r;
    if (r === 'cuelga') return new Promise((_, rej) => init.signal.addEventListener('abort', () => rej(Object.assign(new Error('abortado'), { name: 'AbortError' }))));
    return new Response(typeof r.body === 'string' ? r.body : JSON.stringify(r.body), { status: r.status ?? 200, headers: r.headers || {} });
  };
  const w = createWalkFn({ url: o.url === undefined ? URL_FN : o.url, clean: cleanRoute, fetch: f, now: () => now, timeout: o.timeout });
  return { w, calls, advance: ms => { now += ms; } };
}

// ---------- cuando anda ----------
{
  const { w, calls } = mk(GOOD);
  const r = await w.route(PTS);
  t(r && JSON.stringify(r) === JSON.stringify(cleanRoute({ coords: LINE, km: 6.543, snap: okBody.snap })), '52: devuelve el recorrido ya validado (trazado, km y ajuste a la calle)', r);
  const c = calls[0] || {};
  t(calls.length === 1 && c.url === URL_FN, '52: una sola llamada, a la dirección de la función', [calls.length, c.url]);
  t(c.init && c.init.method === 'POST' && /application\/json/.test((c.init.headers || {})['Content-Type'] || ''), '52: POST con JSON');
  t(c.init && Object.keys(c.init.headers || {}).map(k => k.toLowerCase()).join() === 'content-type', '52: ningún otro encabezado (no viaja ninguna clave)', c.init && c.init.headers);
  t(c.init && c.init.credentials === 'omit', '52: sin cookies ni credenciales (credentials: omit)', c.init && c.init.credentials);
  t(c.init && c.init.body === '{"coordinates":[[2.2945,48.8584],[2.3376,48.8606],[2.295,48.8738]]}', '52: los puntos van como [lng, lat], con 5 decimales (igual que la clave de la ruta guardada)', c.init && c.init.body);
  const r2 = await w.route(PTS);
  t(r2 && calls.length === 2, '52: si anduvo bien se puede volver a pedir enseguida (sin pausa)', calls.length);
  await w.route([{ lat: 48.858370123, lng: 2.294481987 }, { lat: -33.4569999, lng: -70.64827051 }]);
  t(calls[2] && calls[2].init.body === '{"coordinates":[[2.29448,48.85837],[-70.64827,-33.457]]}', '52: los decimales de más se recortan a 5 (como la clave de la ruta guardada)', calls[2] && calls[2].init.body);
  t(w.status().pausedMs === 0, '52: estado: sin pausa', w.status());
}

// ---------- cuando ni se intenta ----------
{
  let { w, calls } = mk(GOOD, { url: '' });
  t((await w.route(PTS)) === null && calls.length === 0, '52: sin dirección de la función configurada → null y no se pide nada');
  ({ w, calls } = mk(GOOD));
  t((await w.route([PTS[0]])) === null && (await w.route([])) === null && calls.length === 0, '52: con menos de 2 puntos → null, sin pedir');
  const many = Array.from({ length: FN_MAX_POINTS + 1 }, (_, i) => ({ lat: 48.85 + i * 0.0001, lng: 2.29 }));
  t((await w.route(many)) === null && calls.length === 0, `52: con más de ${FN_MAX_POINTS} puntos → null, sin pedir (OpenRouteService no los acepta)`);
  const ok = Array.from({ length: FN_MAX_POINTS }, (_, i) => ({ lat: 48.85 + i * 0.0001, lng: 2.29 }));
  t((await w.route(ok)) !== null && calls.length === 1, `52: con justo ${FN_MAX_POINTS} puntos sí se pide`, calls.length);
  // sin fetch en el navegador (uno muy viejo): no explota
  const realFetch = globalThis.fetch; globalThis.fetch = undefined;
  const w2 = createWalkFn({ url: URL_FN, clean: cleanRoute, now: () => 0 });
  let out; try { out = await w2.route(PTS); } catch (e) { out = 'explotó'; }
  globalThis.fetch = realFetch;
  t(out === null, '52: sin fetch en el navegador → null, no explota', out);
}

// ---------- pedido que no corresponde: se usa el respaldo, pero SIN pausa ----------
for (const [name, reply] of [
  ['422 (no hay camino)', { status: 422, body: { ok: false, error: 'no_route' } }],
  ['422 (pedido rechazado)', { status: 422, body: { ok: false, error: 'rejected' } }],
  ['400', { status: 400, body: { ok: false, error: 'bad_request' } }],
  ['413', { status: 413, body: { ok: false, error: 'too_large' } }],
]) {
  const { w, calls } = mk(reply);
  const a = await w.route(PTS), b = await w.route(PTS);
  t(a === null && b === null && calls.length === 2 && w.status().pausedMs === 0, `52: ${name} → null para esa caminata, sin pausa (la siguiente se vuelve a intentar)`, [calls.length, w.status()]);
}

// ---------- servicio con problemas: pausa y respaldo ----------
const FALLOS = [
  ['429 (límite de uso)', { status: 429, body: { ok: false, error: 'rate_limited' } }],
  ['429 de la propia función (too_many)', { status: 429, body: { ok: false, error: 'too_many' } }],
  ['502 (OpenRouteService caído)', { status: 502, body: { ok: false, error: 'upstream_error' } }],
  ['502 (clave inválida)', { status: 502, body: { ok: false, error: 'upstream_auth' } }],
  ['503 (falta cargar la clave)', { status: 503, body: { ok: false, error: 'not_configured' } }],
  ['504 (demora)', { status: 504, body: { ok: false, error: 'timeout' } }],
  ['403 (origen no permitido)', { status: 403, body: { ok: false, error: 'origin_not_allowed' } }],
  ['404 (la función no existe)', { status: 404, body: { code: 'NOT_FOUND' } }],
  ['500 de Supabase', { status: 500, body: 'error' }],
  ['sin internet', new TypeError('Failed to fetch')],
  ['200 con respuesta que no es JSON', { status: 200, body: 'hola' }],
  ['200 con ok: false (aunque traiga un trazado)', { status: 200, body: { ok: false, coords: LINE, km: 6.5 } }],
  ['200 sin trazado', { status: 200, body: { ok: true, km: 1 } }],
  ['200 con coordenadas imposibles', { status: 200, body: { ok: true, coords: [[999, 1], [1, 1]], km: 1 } }],
  ['200 con distancia absurda', { status: 200, body: { ok: true, coords: LINE, km: 99999 } }],
];
for (const [name, reply] of FALLOS) {
  const { w, calls, advance } = mk(reply);
  const a = await w.route(PTS);
  const b = await w.route(PTS);
  t(a === null && b === null && calls.length === 1, `52: ${name} → null y no se insiste mientras dura la pausa`, [a, calls.length]);
  t(w.status().pausedMs === FN_PAUSE, `52: …la pausa es de ${FN_PAUSE / 1000} s`, w.status());
  advance(FN_PAUSE - 1000);
  await w.route(PTS);
  t(calls.length === 1, '52: …a los 59 s todavía sigue en pausa', calls.length);
  advance(2000);
  await w.route(PTS);
  t(calls.length === 2, '52: …pasada la pausa vuelve a probar', calls.length);
}
{
  const { w, calls, advance } = mk({ status: 429, body: { ok: false, error: 'rate_limited' }, headers: { 'retry-after': '300' } });
  await w.route(PTS);
  t(w.status().pausedMs === 300000, '52: si el servicio pide esperar (retry-after: 300), se espera eso', w.status());
  advance(299000); await w.route(PTS);
  t(calls.length === 1, '52: …a los 299 s sigue en pausa', calls.length);
  advance(2000); await w.route(PTS);
  t(calls.length === 2, '52: …y a los 301 s vuelve a probar', calls.length);
  const x = mk({ status: 429, body: {}, headers: { 'retry-after': '99999999' } });
  await x.w.route(PTS);
  t(x.w.status().pausedMs === 86_400_000, '53: un retry-after enorme se limita a 24 horas (no a los 10 minutos de la pausa creciente)', x.w.status());
  const y = mk({ status: 429, body: {}, headers: { 'retry-after': 'mañana' } });
  await y.w.route(PTS);
  t(y.w.status().pausedMs === FN_PAUSE, '52: un retry-after que no es un número se ignora', y.w.status());
}

// ---------- fallos seguidos: la pausa se duplica (hasta un máximo) y se reinicia al andar bien ----------
{
  let fallar = true;
  const { w, calls, advance } = mk(() => (fallar ? { status: 502, body: { ok: false } } : GOOD));
  const esperas = [];
  for (let i = 0; i < 8; i++) {
    await w.route(PTS);
    esperas.push(w.status().pausedMs);
    advance(w.status().pausedMs + 1);
  }
  t(JSON.stringify(esperas) === JSON.stringify([60000, 120000, 240000, 480000, FN_PAUSE_MAX, FN_PAUSE_MAX, FN_PAUSE_MAX, FN_PAUSE_MAX]), '52: pausas de 1, 2, 4 y 8 minutos, con tope de 10', esperas);
  fallar = false;
  const ok = await w.route(PTS);
  t(ok !== null && w.status().pausedMs === 0, '52: cuando anda, se reinicia', w.status());
  fallar = true;
  await w.route(PTS);
  t(w.status().pausedMs === FN_PAUSE, '52: y el próximo fallo vuelve a empezar con 1 minuto', w.status());
  t(calls.length === 10, '52: en todo eso se pidió exactamente una vez por intento (nunca durante una pausa)', calls.length);
}

// ---------- no pasarse de pedidos por minuto ----------
{
  const { w, calls, advance } = mk(GOOD);
  for (let i = 0; i < FN_PER_MIN; i++) await w.route(PTS);
  t(calls.length === FN_PER_MIN, `52: hasta ${FN_PER_MIN} pedidos por minuto`, calls.length);
  const r = await w.route(PTS);
  t(r === null && calls.length === FN_PER_MIN && w.status().pausedMs === 0, '52: el siguiente no se pide (null, para que use el respaldo) y no cuenta como falla', [calls.length, w.status()]);
  advance(30000);
  t((await w.route(PTS)) === null && calls.length === FN_PER_MIN, '52: a los 30 s sigue el límite');
  advance(31000);
  t((await w.route(PTS)) !== null && calls.length === FN_PER_MIN + 1, '52: pasado el minuto se pide de nuevo', calls.length);
}

// ---------- se cuelga ----------
{
  const { w, calls } = mk('cuelga', { timeout: 30 });
  const t0 = Date.now();
  const r = await w.route(PTS);
  const dt = Date.now() - t0;
  t(r === null && dt >= 25 && dt < 2000, '52: si el servicio no contesta, se corta al vencer el tiempo y devuelve null', [r, dt]);
  t(w.status().pausedMs === FN_PAUSE && calls.length === 1, '52: …y queda en pausa', w.status());
}

// ---------- v54 · una respuesta tardía no borra una pausa más nueva (incidencia 52) ----------
{
  // A queda esperando; B recibe un 429 con retry-after 120; después A llega bien
  let soltar; const compuerta = new Promise(r => { soltar = r; });
  const { w, calls, advance } = mk(async n => (n === 1 ? (await compuerta, GOOD) : { status: 429, body: { ok: false, error: 'rate_limited' }, headers: { 'retry-after': '120' } }));
  const pA = w.route(PTS);
  const b = await w.route(PTS);
  t(b === null && w.status().pausedMs === 120000 && calls.length === 2, '52: (preparación) B recibió el 429 y quedó la pausa de 120 s', [b, w.status(), calls.length]);
  soltar();
  const a = await pA;
  t(a !== null && a.km === 6.543, '52: la respuesta tardía de A igual se entrega (es una ruta buena)', a);
  t(w.status().pausedMs === 120000, '52: …pero NO borra la pausa que dejó el 429 que llegó después', w.status());
  advance(119000); await w.route(PTS);
  t(calls.length === 2, '52: …a los 119 s sigue en pausa', calls.length);
  advance(2000); await w.route(PTS);
  t(calls.length === 3, '52: …y a los 121 s vuelve a probar', calls.length);
}
{
  // A en el aire; B y C fallan (dos fallos seguidos); A llega bien: siguen la pausa y la cuenta de fallos
  let soltar; const compuerta = new Promise(r => { soltar = r; });
  const { w, advance } = mk(async n => (n === 1 ? (await compuerta, GOOD) : { status: 502, body: { ok: false, error: 'upstream_error' } }));
  const pA = w.route(PTS);
  await w.route(PTS);
  advance(60001);
  await w.route(PTS);
  t(w.status().pausedMs === 120000 && w.status().fails === 2, '52: (preparación) dos fallos seguidos: pausa de 2 minutos', w.status());
  soltar(); await pA;
  t(w.status().pausedMs === 120000 && w.status().fails === 2, '52: la respuesta tardía no borra ni la pausa ni la cuenta de fallos seguidos', w.status());
  advance(120001); await w.route(PTS);
  t(w.status().pausedMs === 240000, '52: …y el fallo que sigue sigue duplicando (4 minutos), no vuelve a 1 minuto', w.status());
}
{
  // un éxito de un pedido hecho DESPUÉS del último fallo sí reinicia todo
  let anda = false;
  const { w, advance } = mk(() => (anda ? GOOD : { status: 502, body: { ok: false, error: 'upstream_error' } }));
  await w.route(PTS); advance(60001); await w.route(PTS);
  t(w.status().fails === 2, '52: (preparación) dos fallos seguidos', w.status());
  advance(120001); anda = true;
  const r = await w.route(PTS);
  t(r !== null && w.status().pausedMs === 0 && w.status().fails === 0, '52: un éxito posterior al último fallo reinicia la pausa y la cuenta', w.status());
}

// ---------- v54 · «retry-after»: se respeta hasta 24 horas, en segundos o como fecha (incidencia 53) ----------
t(FN_RETRY_MAX === 86_400_000, '53: el máximo que se espera si el servicio lo pide es de 24 horas', FN_RETRY_MAX);
{
  const NOW = 1_700_000_000_000;   // el reloj de estas pruebas (mk)
  for (const [name, hdr, ms] of [
    ['una hora', '3600', 3_600_000],
    ['un día justo', '86400', 86_400_000],
    ['una fecha de HTTP dentro de 2 horas', new Date(NOW + 7_200_000).toUTCString(), 7_200_000],
    ['una fecha de HTTP de dentro de una semana se recorta a 24 horas', new Date(NOW + 7 * 86_400_000).toUTCString(), 86_400_000],
    ['una fecha ya pasada → la pausa normal de 1 minuto', new Date(NOW - 60_000).toUTCString(), 60_000],
    ['cero → la pausa normal', '0', 60_000],
    ['negativo → la pausa normal', '-30', 60_000],
    ['una fecha en otro formato (no la de HTTP) → la pausa normal', '2023-11-14T23:13:20Z', 60_000],
  ]) {
    const { w } = mk({ status: 429, body: { ok: false, error: 'rate_limited' }, headers: { 'retry-after': hdr } });
    await w.route(PTS);
    t(w.status().pausedMs === ms, `53: retry-after — ${name} («${hdr}») → pausa de ${ms / 1000} s`, w.status());
  }
  // lo que pide el servicio nunca acorta la pausa creciente
  const { w, advance } = mk({ status: 502, body: { ok: false, error: 'upstream_error' }, headers: { 'retry-after': '30' } });
  const esperas = [];
  for (let i = 0; i < 3; i++) { await w.route(PTS); esperas.push(w.status().pausedMs); advance(w.status().pausedMs + 1); }
  t(JSON.stringify(esperas) === JSON.stringify([60000, 120000, 240000]), '53: un retry-after de 30 s no acorta la pausa creciente (1, 2 y 4 minutos)', esperas);
}

// ---------- v54 · estado para el diagnóstico técnico (sin datos personales) ----------
{
  const { w } = mk(GOOD);
  let s = w.status();
  t(s.pausedMs === 0 && s.fails === 0 && s.ok === 0 && s.errors === 0 && s.lastError === null && s.lastOkAt === 0, '57: al empezar: sin pausa, sin pedidos y sin errores', s);
  await w.route(PTS);
  s = w.status();
  t(s.ok === 1 && s.errors === 0 && s.lastOkAt === 1_700_000_000_000 && s.lastError === null, '57: tras un pedido correcto cuenta 1 y anota cuándo fue', s);
}
for (const [name, reply, code] of [
  ['la función avisa el motivo (503 not_configured)', { status: 503, body: { ok: false, error: 'not_configured' } }, 'not_configured'],
  ['429 de OpenRouteService (rate_limited)', { status: 429, body: { ok: false, error: 'rate_limited' } }, 'rate_limited'],
  ['502 por la clave (upstream_auth)', { status: 502, body: { ok: false, error: 'upstream_auth' } }, 'upstream_auth'],
  ['403 de Supabase sin el formato de la función', { status: 403, body: { message: 'x' } }, 'http_403'],
  ['500 con texto suelto', { status: 500, body: 'error' }, 'http_500'],
  ['sin internet', new TypeError('Failed to fetch'), 'sin_conexion'],
  ['200 con algo que no es JSON', { status: 200, body: 'hola' }, 'respuesta_invalida'],
  ['200 con un trazado inservible', { status: 200, body: { ok: true, coords: [[999, 1], [1, 1]], km: 1 } }, 'respuesta_invalida'],
  ['un «motivo» con etiquetas y coordenadas no se copia', { status: 502, body: { ok: false, error: '<b>2.2945, 48.8584</b>' } }, 'http_502'],
  ['un «motivo» larguísimo no se copia', { status: 502, body: { ok: false, error: 'a'.repeat(200) } }, 'http_502'],
]) {
  const { w } = mk(reply);
  await w.route(PTS);
  const s = w.status();
  t(s.lastError && s.lastError.code === code && s.lastError.at === 1_700_000_000_000 && s.errors === 1 && s.ok === 0, `57: diagnóstico — ${name} → último error «${code}»`, s);
}
{
  const { w } = mk('cuelga', { timeout: 30 });
  await w.route(PTS);
  t(w.status().lastError && w.status().lastError.code === 'demora', '57: diagnóstico — si no contesta a tiempo → «demora»', w.status());
}
{
  // un 422 («no hay camino») no es falla del servicio: sin pausa ni cuenta de fallos seguidos, pero queda anotado
  const { w } = mk({ status: 422, body: { ok: false, error: 'no_route' } });
  await w.route(PTS);
  const s = w.status();
  t(s.pausedMs === 0 && s.fails === 0 && s.errors === 1 && s.lastError && s.lastError.code === 'no_route', '57: …un 422 queda anotado como último aviso pero no cuenta como falla del servicio', s);
}
{
  const { w } = mk({ status: 502, body: { ok: false, error: 'upstream_error' } });
  await w.route(PTS); await w.route(PTS); await w.route(PTS);
  t(w.status().errors === 1, '57: …los intentos que ni salieron (por la pausa) no se cuentan como pedidos', w.status());
  const s = w.status(); if (s.lastError) s.lastError.code = 'otra'; s.pausedMs = 0; s.fails = 99;
  t((w.status().lastError || {}).code === 'upstream_error' && w.status().pausedMs === 60000 && w.status().fails === 1, '57: …y el estado que se pide es una copia (tocarla no cambia nada adentro)', w.status());
}

done();
