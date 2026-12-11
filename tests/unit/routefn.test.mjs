// v52 · Caminatas: la función de Supabase (OpenRouteService) primero y el servicio público de OpenStreetMap de respaldo
import { t, done } from './fakeenv.mjs';
const { fetchRoute, requestRoute, getRoute, keyOf, diagnostics } = await import('../../src/lib/routing.js');
const { WALK_FN_URL } = await import('../../src/config.js');

// reloj propio: la función se toma pausas de un minuto y acá no se espera
let T = 1_800_000_000_000;
Date.now = () => T;
const advance = ms => { T += ms; };

const PTS = [{ lat: 48.8584, lng: 2.2945 }, { lat: 48.8606, lng: 2.3376 }, { lat: 48.8738, lng: 2.295 }];
const LINE = [[2.2945, 48.8584], [2.3, 48.857], [2.338, 48.8606], [2.31, 48.866], [2.295, 48.8738]];
const FN_OK = { status: 200, body: { ok: true, coords: LINE, km: 6.543, snap: [{ d: 0, at: LINE[0] }, { d: 29, at: LINE[2] }, { d: 0, at: LINE[4] }] } };

const state = { fn: FN_OK, osrm: 'recto' };
const log = [];
globalThis.fetch = async (url, init) => {
  const u = new URL(url);
  if (u.host === new URL(WALK_FN_URL).host) {
    log.push('fn'); const r = state.fn;
    if (r instanceof Error) throw r;
    return new Response(JSON.stringify(r.body), { status: r.status });
  }
  if (u.host === 'routing.openstreetmap.de') {
    log.push('osrm');
    const pts = u.pathname.split('/').pop().split(';').map(s => s.split(',').map(Number));
    if (state.osrm === 'sin ruta') return new Response(JSON.stringify({ code: 'NoRoute', message: 'no hay' }), { status: 200 });
    return new Response(JSON.stringify({ code: 'Ok', routes: [{ geometry: { type: 'LineString', coordinates: pts }, distance: 1000 }], waypoints: pts.map(p => ({ distance: 2, location: p })) }), { status: 200 });
  }
  throw new Error('host inesperado ' + u.host);
};
const reset = () => { log.length = 0; };

t(!!WALK_FN_URL && /^https:\/\/[a-z0-9]+\.supabase\.co\/functions\/v1\/walk-route$/.test(WALK_FN_URL), '52: la dirección de la función está en src/config.js y es la de Supabase', WALK_FN_URL);

// ---------- anda la función ----------
{
  const r = await fetchRoute(PTS);
  t(r && r.km === 6.543 && r.coords.length === LINE.length && log.join() === 'fn', '52: con la función andando, la ruta sale de la función y no se toca el servicio público', [r && r.km, log]);
  t(r && Array.isArray(r.snap) && r.snap.length === 3 && r.snap[1].d === 29 && JSON.stringify(r.snap[1].at) === JSON.stringify(LINE[2]), '52: el ajuste a la calle de cada punto llega igual que antes (d y at)', r && r.snap);
}

// ---------- se cae la función ----------
{
  reset(); state.fn = { status: 503, body: { ok: false, error: 'not_configured' } };
  const r = await fetchRoute(PTS);
  t(r && r.km === 1 && log.join() === 'fn,osrm', '52: si la función falla, esa misma caminata se calcula con el servicio público', [r && r.km, log]);
  reset();
  const r2 = await fetchRoute(PTS);
  t(r2 && r2.km === 1 && log.join() === 'osrm', '52: y durante la pausa ni se la consulta', log);
  advance(61000); reset(); state.fn = FN_OK;
  const r3 = await fetchRoute(PTS);
  t(r3 && r3.km === 6.543 && log.join() === 'fn', '52: pasada la pausa, vuelve a usarse la función', [r3 && r3.km, log]);
}

// ---------- una caminata que la función no puede resolver ----------
{
  reset(); state.fn = { status: 422, body: { ok: false, error: 'no_route' } };
  const a = await fetchRoute(PTS);
  t(a && a.km === 1 && log.join() === 'fn,osrm', '52: si la función no encuentra camino (422), ESA caminata va al servicio público', log);
  reset(); state.fn = FN_OK;
  const b = await fetchRoute(PTS);
  t(b && b.km === 6.543 && log.join() === 'fn', '52: …y sin pausa: la siguiente caminata vuelve a usar la función', log);
}

// ---------- más de 50 puntos ----------
{
  reset(); state.fn = FN_OK;
  const many = Array.from({ length: 55 }, (_, i) => ({ lat: 48.85 + i * 0.0002, lng: 2.29 + i * 0.0001 }));
  const r = await fetchRoute(many);
  t(r && log.join() === 'osrm', '52: una caminata de más de 50 puntos ni se le pide a la función (OpenRouteService no la acepta)', log);
}

// ---------- sin camino en ningún lado ----------
{
  reset(); state.fn = { status: 503, body: {} }; state.osrm = 'sin ruta';
  advance(10 * 60000 + 1);
  let err = null; try { await fetchRoute(PTS); } catch (e) { err = e; }
  t(err && err.final === true && log.join() === 'fn,osrm', '52: si tampoco hay camino en el servicio público, sigue siendo un error definitivo (no se reintenta)', [err && err.message, log]);
  state.osrm = 'recto'; state.fn = FN_OK; advance(10 * 60000 + 1);
}

// ---------- de punta a punta: lo que se pide con requestRoute queda guardado ----------
{
  reset(); state.fn = FN_OK;
  const pts = [{ lat: 41.9, lng: 12.49 }, { lat: 41.89, lng: 12.4922 }, { lat: 41.9022, lng: 12.4539 }];
  requestRoute(pts);
  for (let i = 0; i < 60 && !getRoute(pts); i++) await new Promise(r => setTimeout(r, 50));
  const g = getRoute(pts);
  t(g && g.km === 6.543 && g.snap && g.snap.length === 3, '52: requestRoute guarda en la memoria la ruta que dio la función', [keyOf(pts), g && g.km]);
  t(log.filter(x => x === 'fn').length >= 1 && !log.includes('osrm'), '52: …sin haber tocado el servicio público', log);
}

// ---------- v54 · cada ruta guarda quién la calculó (incidencia 57) ----------
{
  advance(10 * 60000 + 1); reset(); state.fn = FN_OK; state.osrm = 'recto';
  const d0 = diagnostics();
  const a = await fetchRoute(PTS);
  t(a && a.p === 'ors' && log.join() === 'fn', '57: una ruta calculada por la función queda marcada «ors»', [a && a.p, log]);
  reset(); state.fn = { status: 503, body: { ok: false, error: 'not_configured' } };
  const b = await fetchRoute(PTS);
  t(b && b.p === 'osm' && log.join() === 'fn,osrm', '57: una ruta calculada por el respaldo público queda marcada «osm»', [b && b.p, log]);
  advance(10 * 60000 + 1); reset(); state.fn = FN_OK;

  // de punta a punta: lo que queda en la memoria de la app lleva la marca
  const pts = [{ lat: 40.4168, lng: -3.7038 }, { lat: 40.4153, lng: -3.6844 }, { lat: 40.4138, lng: -3.6921 }];
  requestRoute(pts);
  for (let i = 0; i < 60 && !getRoute(pts); i++) await new Promise(r => setTimeout(r, 50));
  t(getRoute(pts) && getRoute(pts).p === 'ors', '57: requestRoute guarda en la memoria la ruta con su marca («ors»)', getRoute(pts));
  reset(); state.fn = { status: 503, body: { ok: false, error: 'not_configured' } };
  const pts2 = [{ lat: 38.7223, lng: -9.1393 }, { lat: 38.7139, lng: -9.1334 }, { lat: 38.7107, lng: -9.1330 }];
  requestRoute(pts2);
  for (let i = 0; i < 60 && !getRoute(pts2); i++) await new Promise(r => setTimeout(r, 50));
  t(getRoute(pts2) && getRoute(pts2).p === 'osm', '57: …y la del respaldo, «osm» (el servicio de respaldo se usó mientras la función estaba caída)', getRoute(pts2));
  advance(10 * 60000 + 1); reset(); state.fn = FN_OK;

  // diagnóstico: cuenta lo que pasó, sin datos personales
  const d1 = diagnostics();
  t(d1.cache.ors >= d0.cache.ors + 1 && d1.cache.osm >= d0.cache.osm + 1 && d1.cache.total === d1.cache.ors + d1.cache.osm + d1.cache.sinDato, '57: diagnóstico: las rutas guardadas se cuentan por proveedor (y la suma da el total)', [d0.cache, d1.cache]);
  t(d1.fn.ok === d0.fn.ok + 2 && d1.fn.errors === d0.fn.errors + 2, '57: diagnóstico: la función cuenta sus pedidos correctos y con error', [d0.fn, d1.fn]);
  t(d1.fn.lastError && d1.fn.lastError.code === 'not_configured', '57: diagnóstico: último error de la función («not_configured»)', d1.fn.lastError);
  t(d1.osm.ok >= d0.osm.ok + 2 && d1.osm.n >= d0.osm.n + 2 && d1.osm.errors === d0.osm.errors, '57: diagnóstico: el respaldo cuenta sus pedidos', [d0.osm, d1.osm]);
  t(d1.store && ['ok', 'no', 'sin_probar'].includes(d1.store.idb) && Number.isInteger(d1.store.dirty), '57: diagnóstico: informa si el almacenamiento del navegador está disponible y cuánto falta guardar', d1.store);
  const txt = JSON.stringify(d1);
  t(!/-?\d{1,3}\.\d{3,}/.test(txt) && !/eyJ/.test(txt) && !/https?:/.test(txt), '57: diagnóstico: no lleva coordenadas, claves ni direcciones', txt.slice(0, 200));

  // el respaldo sin camino queda anotado como error
  reset(); state.fn = { status: 503, body: { ok: false } }; state.osrm = 'sin ruta';
  let err = null; try { await fetchRoute(PTS); } catch (e) { err = e; }
  const d2 = diagnostics();
  t(err && d2.osm.errors === d1.osm.errors + 1 && d2.osm.lastError && d2.osm.lastError.code === 'sin_ruta', '57: diagnóstico: si el respaldo no encuentra camino, queda anotado («sin_ruta»)', [err && err.message, d2.osm]);
  state.osrm = 'recto'; state.fn = FN_OK; advance(10 * 60000 + 1);
}

done();
