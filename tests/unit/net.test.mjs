// v55 · Ritmo hacia los servicios públicos (incidencia 59): como mucho 1 pedido por segundo, y las pruebas lo pueden acelerar
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const { limit, makeGate, LIMITS } = await import('../../src/lib/net.js');

const now = () => performance.now();
const tune = o => { globalThis.__belancoTune = o; };

// ---------- los valores ----------
tune(undefined);
t(LIMITS.routeGapMs === 1100 && LIMITS.searchGapMs === 1100, '59: de fábrica, 1,1 segundos entre pedidos (el servicio público pide como máximo 1 por segundo)', LIMITS);
t(LIMITS.searchTimeoutMs === 8000, '62: de fábrica, la búsqueda espera como mucho 8 segundos por servicio', LIMITS.searchTimeoutMs);
t(limit('routeGapMs') === 1100 && limit('searchTimeoutMs') === 8000, '59: limit() da el valor de fábrica si nadie lo cambió');
t(LIMITS.authCoolMs === 60000 && limit('authCoolMs') === 60000, 'v58: de fábrica, entre un código de la cuenta y el siguiente se esperan 60 s (lo que pide el servicio de cuentas)', LIMITS.authCoolMs);
tune({ authCoolMs: 3000 });
t(limit('authCoolMs') === 3000 && limit('routeGapMs') === 1100, 'v58: las pruebas pueden acortar la espera entre códigos sin tocar lo demás');
tune({ routeGapMs: 25, searchTimeoutMs: 40 });
t(limit('routeGapMs') === 25 && limit('searchTimeoutMs') === 40 && limit('searchGapMs') === 1100, '59: las pruebas pueden cambiar un valor sin tocar los demás (globalThis.__belancoTune)');
tune({ routeGapMs: 0 });
t(limit('routeGapMs') === 0, '59: cero es un valor válido (sin espera)');
for (const raro of [-5, NaN, Infinity, '30', null, undefined, {}, [], true]) {
  tune({ routeGapMs: raro });
  t(limit('routeGapMs') === 1100, `59: un valor raro (${String(raro)}) se ignora y queda el de fábrica`, limit('routeGapMs'));
}
tune('hola'); t(limit('routeGapMs') === 1100, '59: si el ajuste ni es un objeto, se ignora');
tune(undefined);

// ---------- el semáforo ----------
async function ritmo(n, gap, extra) {
  tune({ routeGapMs: gap });
  const g = makeGate('routeGapMs'); if (extra) extra(g);
  const t0 = now(), marks = [];
  await Promise.all(Array.from({ length: n }, async () => { await g.wait(); marks.push(now() - t0); }));
  marks.sort((a, b) => a - b);
  return marks;
}
{
  const m = await ritmo(5, 120);
  t(m[0] < 60, '59: el primer pedido sale enseguida', m);
  const gaps = m.slice(1).map((x, i) => x - m[i]);
  t(gaps.every(x => x >= 110), '59: cinco pedidos juntos salen de a uno, separados al menos 120 ms', gaps);
  t(m[4] >= 4 * 110 && m[4] < 4 * 120 + 400, '59: y no se espera de más (los cinco salen en unos 480 ms)', m[4]);
}
{
  const m = await ritmo(8, 0);
  t(m[7] < 60, '59: con ritmo 0 no hay ninguna espera', m);
}
{
  // si pasó tiempo de sobra desde el último pedido, el siguiente sale enseguida
  tune({ routeGapMs: 80 });
  const g = makeGate('routeGapMs');
  await g.wait(); await new Promise(r => setTimeout(r, 200));
  const t0 = now(); await g.wait();
  t(now() - t0 < 40, '59: pasado el tiempo, el pedido siguiente no espera');
}
{
  // cada semáforo es independiente (rutas y búsqueda no se frenan entre sí)
  tune({ routeGapMs: 200, searchGapMs: 200 });
  const a = makeGate('routeGapMs'), b = makeGate('searchGapMs');
  await a.wait(); const t0 = now(); await b.wait();
  t(now() - t0 < 40, '59: el semáforo de las rutas no frena al de la búsqueda');
}
{
  // el reloj de la aplicación (Date.now) puede estar adelantado, atrasado o congelado: el ritmo no depende de él
  const real = Date.now; Date.now = () => 1_800_000_000_000;
  const m = await ritmo(3, 100);
  Date.now = real;
  t(m[2] >= 2 * 90, '59: aunque Date.now esté congelado, el ritmo se mantiene (usa un reloj que no se puede mover)', m);
}
{
  // cuando el servicio pide esperar (429), se espera más
  tune({ routeGapMs: 20 });
  const g = makeGate('routeGapMs');
  await g.wait();
  g.penalize(300);
  const t0 = now(); await g.wait();
  t(now() - t0 >= 270, '59: si el servicio pidió esperar 300 ms, el pedido siguiente espera eso', now() - t0);
  g.penalize(10);
  const t1 = now(); await g.wait();
  t(now() - t1 < 100, '59: pedir una espera más corta que la que ya hay no la acorta');
  g.penalize(1e12);
  t(g.nextIn() <= 60000 && g.nextIn() > 59000, '59: por más que pida, la espera se corta en 1 minuto', g.nextIn());
  g.penalize(NaN); g.penalize(-5); g.penalize('x');
  t(g.nextIn() <= 60000 && g.nextIn() > 58000, '59: un pedido de espera raro (NaN, negativo, texto) no cambia nada', g.nextIn());
}
{
  tune({ routeGapMs: 50 });
  const g = makeGate('routeGapMs');
  t(g.nextIn() === 0, '59: nextIn() es 0 si se puede pedir ya');
  await g.wait();
  const n = g.nextIn();
  t(n > 0 && n <= 50, '59: nextIn() dice cuánto falta para el próximo pedido', n);
}
// ---------- dejar el lugar si ya no hace falta (la búsqueda se cancela) ----------
{
  tune({ routeGapMs: 300 });
  const g = makeGate('routeGapMs');
  await g.wait();                       // sale ya; el próximo, a los 300 ms
  const s = g.wait();                   // reservó el lugar de los 300 ms
  s.cancel();                           // …pero lo devuelve
  const t0 = now(); await g.wait();
  const dt = now() - t0;
  t(dt >= 250 && dt < 450, '59: si el último en la fila se va, su lugar queda libre (el siguiente espera 300 ms, no 600)', dt);
}
{
  tune({ routeGapMs: 200 });
  const g = makeGate('routeGapMs');
  await g.wait();
  const a = g.wait(), b = g.wait();     // a sale a los 200 ms, b a los 400
  a.cancel();                           // a se va, pero b ya tiene su hora: nadie se adelanta
  const t0 = now(); await b;
  const dt = now() - t0;
  t(dt >= 350 && dt < 550, '59: si se va uno del medio, los que están después mantienen su hora', dt);
}
{
  tune({ routeGapMs: 0 });
  const g = makeGate('routeGapMs');
  const s = g.wait(); s.cancel(); s.cancel();
  await g.wait();
  t(true, '59: cancelar dos veces, o cancelar un lugar sin espera, no rompe nada');
}
tune(undefined);
done();
