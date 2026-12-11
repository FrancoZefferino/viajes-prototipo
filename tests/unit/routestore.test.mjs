// v55 · Rutas guardadas en el teléfono: «Borrar mapa» (incidencia 58) y guardado con reintento (incidencia 42)
// El teléfono se simula con un IndexedDB de mentira (fakeidb.mjs) y la función de caminatas con un fetch de mentira.
import { t, done } from './fakeenv.mjs';
import { installFakeIdb } from './fakeidb.mjs';
const idb = installFakeIdb();
globalThis.__belancoTune = { routeGapMs: 0, routeRetryMs: 0, flushWaitMs: 30 };
setTimeout(() => { console.log('FALLA la prueba se quedó esperando'); process.exit(1); }, 60000).unref();

const R = await import('../../src/lib/routing.js');
const { WALK_FN_URL } = await import('../../src/config.js');
await R.routesReady;

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(cond, ms = 3000) { const t0 = Date.now(); while (!cond() && Date.now() - t0 < ms) await sleep(10); return cond(); }
const P = (lat, lng) => ({ lat, lng });
const mk = i => [P(48.85 + i * 0.01, 2.30), P(48.855 + i * 0.01, 2.31), P(48.86 + i * 0.01, 2.32)];   // una caminata distinta por número

// la función de caminatas: contesta lo que se le pida, con la demora que se indique
const state = { calls: 0, delays: [], km: 1.5 };
globalThis.fetch = async (url, init) => {
  const u = new URL(url);
  if (u.host !== new URL(WALK_FN_URL).host) throw new Error('host inesperado ' + u.host);
  state.calls++;
  const pts = JSON.parse(init.body).coordinates, km = state.km, d = state.delays.length ? state.delays.shift() : 0;
  if (d) await sleep(d);
  return new Response(JSON.stringify({ ok: true, coords: pts, km, snap: pts.map(p => ({ d: 0, at: p })) }), { status: 200 });
};
const stored = () => idb.rows('routes').size;
const dg = () => R.diagnostics();

// ---------- lo normal: se calcula, se guarda ----------
{
  R.requestRoute(mk(0));
  t(await waitFor(() => R.getRoute(mk(0))), '42: una caminata pedida queda calculada en la memoria');
  const ok = await R.flushRoutes();
  const row = [...idb.rows('routes').values()][0];
  t(ok === true && stored() === 1 && dg().store.dirty === 0 && dg().store.lastSave && dg().store.lastSave.ok === true, '42: y se guarda en el teléfono (nada pendiente, último guardado bien)', [ok, stored(), dg().store]);
  t(row && row.r && row.r.km === 1.5 && row.r.p === 'ors', '42: lo guardado lleva la ruta y quién la calculó', row);
}

// ---------- el guardado falla una vez: se reintenta solo (42) ----------
{
  R.requestRoute(mk(1));
  await waitFor(() => R.getRoute(mk(1)));
  const antes = idb.commits;
  idb.commitsToFail = 1;
  const ok = await R.flushRoutes();
  t(ok === false && dg().store.dirty === 1 && dg().store.lastSave.ok === false && stored() === 1, '42: si el guardado falla, la ruta NO se pierde: sigue pendiente (antes se descartaba de la lista)', [ok, dg().store, stored()]);
  t(await waitFor(() => dg().store.dirty === 0 && stored() === 2, 2000), '42: …y se vuelve a intentar sola, y esta vez queda guardada', [dg().store, stored()]);
  t(dg().store.lastSave.ok === true && idb.commits === antes + 2 && idb.aborted === 1, '42: el último guardado figura bien y hubo exactamente dos intentos', [idb.commits - antes, idb.aborted]);
}

// ---------- falla siempre: se insiste un par de veces y se rinde (42) ----------
{
  R.requestRoute(mk(2));
  await waitFor(() => R.getRoute(mk(2)));
  const antes = idb.commits, abortadas = idb.aborted;
  idb.commitsToFail = 99;
  const ok = await R.flushRoutes();
  t(ok === false && dg().store.dirty === 1, '42: si falla siempre, de entrada queda pendiente', [ok, dg().store.dirty]);
  await sleep(500);                                  // reintentos a los 30, 60 y 90 ms
  t(idb.commits - antes === 4 && idb.aborted - abortadas === 4, '42: se insiste 3 veces más (4 intentos en total) y no más', idb.commits - antes);
  t(dg().store.dirty === 0 && dg().store.lastSave.ok === false, '42: después se rinde: ya no queda nada pendiente y el último guardado figura con error', dg().store);
  const n = idb.commits; await sleep(250);
  t(idb.commits === n, '42: y no vuelve a intentar para siempre');
  t(R.getRoute(mk(2)) !== null && stored() === 2, '42: la ruta sigue en la memoria (se usa igual) aunque no se haya podido guardar', [stored()]);
  idb.commitsToFail = 0;
}
{
  R.requestRoute(mk(3));
  await waitFor(() => R.getRoute(mk(3)));
  const ok = await R.flushRoutes();
  t(ok === true && stored() === 3 && dg().store.lastSave.ok === true, '42: después de rendirse, un guardado nuevo funciona normal (la cuenta de intentos arranca de nuevo)', [ok, stored()]);
}

// ---------- «Borrar mapa» con una ruta en camino (58) ----------
{
  R.clearRoutes && await R.clearRoutes();
  state.calls = 0; state.delays = [200];
  R.requestRoute(mk(10));
  await sleep(50);
  t(state.calls === 1 && R.routeStatus().pending === 1, '58: la ruta salió a calcularse', [state.calls, R.routeStatus()]);
  const ok = await R.clearRoutes();
  t(ok === true && stored() === 0 && R.routeStatus().pending === 0, '58: «Borrar mapa» avisa que pudo (true), vacía lo guardado y deja de contar la ruta como pendiente', [ok, stored(), R.routeStatus()]);
  await sleep(350);                                  // llega la respuesta vieja
  await R.flushRoutes(); await sleep(50);
  t(R.getRoute(mk(10)) === null, '58: la respuesta que venía en camino NO vuelve a aparecer después de borrar', R.getRoute(mk(10)));
  t(stored() === 0 && dg().store.dirty === 0, '58: …ni se guarda en el teléfono', [stored(), dg().store.dirty]);
  t(R.routeStatus().pending === 0 && R.routeStatus().failed === 0, '58: no queda nada pendiente ni fallado');
}

// ---------- las que esperaban turno ni salen (58) ----------
{
  state.calls = 0; state.delays = [150, 150];
  for (let i = 20; i < 24; i++) R.requestRoute(mk(i));
  await sleep(40);
  t(state.calls === 2, '58: dos caminatas salieron y dos esperan turno (la app calcula de a dos)', state.calls);
  await R.clearRoutes();
  await sleep(450);
  t(state.calls === 2, '58: después de borrar, las dos que esperaban turno nunca salen', state.calls);
  t([20, 21, 22, 23].every(i => R.getRoute(mk(i)) === null) && R.routeStatus().pending === 0, '58: y ninguna de las cuatro vuelve', R.routeStatus());
}

// ---------- pedir de nuevo la misma después de borrar: gana la nueva (58) ----------
{
  state.delays = [200, 0]; state.km = 1.1;
  R.requestRoute(mk(30));                            // sale lenta, con 1,1 km
  await sleep(30);
  await R.clearRoutes();
  state.km = 2.2;
  R.requestRoute(mk(30));                            // sale enseguida, con 2,2 km
  t(await waitFor(() => R.getRoute(mk(30))) && R.getRoute(mk(30)).km === 2.2, '58: la ruta pedida después de borrar queda calculada', R.getRoute(mk(30)));
  await sleep(300);                                  // llega la vieja
  t(R.getRoute(mk(30)).km === 2.2, '58: la respuesta vieja no pisa a la nueva', R.getRoute(mk(30)));
  t(R.routeStatus().pending === 0, '58: no queda nada pendiente', R.routeStatus());
  state.km = 1.5;
}

// ---------- si el teléfono no deja borrar, se dice (58) ----------
{
  R.requestRoute(mk(31));
  await waitFor(() => R.getRoute(mk(31)));
  await R.flushRoutes();
  idb.commitsToFail = 1;
  const ok = await R.clearRoutes();
  t(ok === false, '58: si el teléfono no deja borrar lo guardado, clearRoutes() avisa (false) para no decir «borré» sin haber borrado', ok);
  t(R.getRoute(mk(31)) === null, '58: …pero la memoria sí quedó vacía', R.getRoute(mk(31)));
  const ok2 = await R.clearRoutes();
  t(ok2 === true && stored() === 0, '58: y al repetirlo funciona', [ok2, stored()]);
}

// ---------- leer lo guardado mientras se borra el mapa (58) ----------
{
  const k = R.keyOf(mk(40));
  idb.seed('routes', k, { t: Date.now(), r: { coords: [[2.3, 48.85], [2.31, 48.86]], km: 3.3, p: 'osm' } });
  const lp = R.loadRoutes();
  const ok = await R.clearRoutes();                  // se borra el mapa mientras todavía se está leyendo
  const added = await lp;
  t(ok === true && added === 0 && R.getRoute(mk(40)) === null, '58: si se borra el mapa mientras se lee lo guardado, lo leído no vuelve a la memoria', [ok, added, R.getRoute(mk(40))]);
  const k2 = R.keyOf(mk(41));
  idb.seed('routes', k2, { t: Date.now(), r: { coords: [[2.3, 48.85], [2.31, 48.86]], km: 4.4, p: 'osm' } });
  const n = await R.loadRoutes();
  t(n === 1 && R.getRoute(mk(41)) && R.getRoute(mk(41)).km === 4.4 && R.getRoute(mk(41)).p === 'osm', '58: (control) sin borrar nada, lo guardado sí se lee y conserva su marca', [n, R.getRoute(mk(41))]);
}

done();
