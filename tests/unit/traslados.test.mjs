// v58.1 · Traslados: por más ganas de caminar que haya, un tramo largo a pie no se recomienda. Tope de un tramo a pie: 2 km (≈ 27 min);
// tope diario: 16 km. Lo que pasa del tope va en transporte público (se puede cambiar a mano) y cada tramo dice cuánto serían a pie.
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const st = await import('../../src/lib/state.js');
const trip = await import('../../src/lib/trip.js');
const opt = await import('../../src/lib/optimizer.js');
const { walkLimits } = await import('../../src/lib/prefs.js');
const { S, freshState } = st;
const reset = (prefs = {}) => { store.clear(); for (const k of Object.keys(S)) delete S[k]; const f = freshState(); Object.assign(S, { ...f, onboarded: true, prefs: { ...f.prefs, ...prefs }, trip: { city: 'paris', days: 0, start: '2027-01-19', legs: [{ id: 'LP', city: 'paris', start: '2027-01-19', end: '2027-01-22', hotel: null }] } }); trip.syncTrip(); };
const leg = (a, b, prefs) => { reset(prefs); const ctx = opt.makeCtx(S, 1); return opt.simulate([a, b], ctx).steps[1].leg; };

// ---- los topes, para cualquier estado físico y prioridad
const PRIOS = ['ahorrar', 'equilibrado', 'comodidad'];
let prev = {};
for (const pr of PRIOS) for (let f = 1; f <= 10; f++) {
  const L = walkLimits({ fitness: f, priority: pr });
  t(L.leg <= 2 + 1e-9 && L.leg >= 0.6, `58.1: ${pr} · estado físico ${f}: el tramo a pie máximo está entre 0,6 y 2 km`, L.leg);
  t(L.day <= 16 + 1e-9 && L.day >= 3 - 1e-9, `58.1: ${pr} · estado físico ${f}: el tope diario no pasa de 16 km`, L.day);
  if (prev[pr]) t(L.leg >= prev[pr].leg - 1e-9 && L.day >= prev[pr].day - 1e-9, `58.1: ${pr} · estado físico ${f}: más estado físico nunca camina menos`, [L, prev[pr]]);
  prev[pr] = L;
}
const top = walkLimits({ fitness: 10, priority: 'ahorrar' });
t(top.leg === 2 && top.day === 16, '58.1: el máximo posible es 2 km por tramo y 16 km por día (antes: 4 km y 24 km)', top);
t(walkLimits({ fitness: 1, priority: 'comodidad' }).leg === 0.6, '58.1: los que menos caminan siguen en 0,6 km por tramo (no cambia)', walkLimits({ fitness: 1, priority: 'comodidad' }));
const med = walkLimits({ fitness: 4, priority: 'equilibrado' });
t(Math.abs(med.leg - 1.7) < 1e-9 && Math.abs(med.day - 8.6667) < 1e-3, '58.1: un perfil medio queda igual que antes (1,7 km por tramo y 8,7 km por día)', med);

// ---- un tramo largo ya no se camina, ni siquiera con el máximo de ganas
const FUERTE = { fitness: 10, priority: 'ahorrar' };
let l = leg('eiffel', 'orsay', FUERTE);     // 2,4 km en línea recta: ~3,1 km a pie
t(l.walkKm > 2.5, '58.1: (control) Eiffel → Orsay son más de 2,5 km a pie', l.walkKm);
t(l.mode === 'transit', '58.1: con el máximo de ganas de caminar, Eiffel → Orsay va en transporte', l.mode);
t(l.min < l.walkMin, '58.1: y el transporte es más rápido que caminar', [l.min, l.walkMin]);
l = leg('louvre', 'sacrecoeur', FUERTE);    // 2,9 km en línea recta
t(l.mode === 'transit', '58.1: Louvre → Sacré-Cœur (3 km) también va en transporte con el máximo de ganas', l.mode);
l = leg('eiffel', 'louvre', FUERTE);        // 3 km en línea recta
t(l.mode === 'transit', '58.1: Eiffel → Louvre (3 km) también', l.mode);
l = leg('eiffel', 'orsay', { fitness: 6, priority: 'equilibrado' });
t(l.mode === 'transit', '58.1: con un perfil común, Eiffel → Orsay va en transporte', l.mode);

// ---- lo corto sigue a pie
l = leg('louvre', 'orsay', FUERTE);
t(l.mode === 'walk' && l.walkKm < 1.2, '58.1: Louvre → Orsay (menos de 1 km) sigue a pie', [l.mode, l.walkKm]);
l = leg('louvre', 'notredame', { fitness: 6, priority: 'equilibrado' });
t(l.mode === 'walk' && l.walkKm > 1.5 && l.walkKm <= 2, '58.1: Louvre → Notre-Dame (≈1,8 km a pie) sigue a pie con un perfil común', [l.mode, l.walkKm]);
l = leg('louvre', 'notredame', { fitness: 1, priority: 'comodidad' });
t(l.mode === 'transit', '58.1: pero con poco estado físico y comodidad, esos 1,8 km van en transporte', l.mode);

// ---- cada tramo dice cuánto serían a pie (para mostrar «a pie serían 41 min»)
l = leg('eiffel', 'orsay', FUERTE);
const esperado = Math.round(l.walkKm / 4.5 * 60);
t(Number.isInteger(l.walkMin) && Math.abs(l.walkMin - esperado) <= 2, '58.1: el tramo en transporte trae los minutos que serían a pie', [l.walkMin, esperado]);
l = leg('louvre', 'orsay', FUERTE);
t(l.mode === 'walk' && l.walkMin === l.min, '58.1: en un tramo a pie, los minutos a pie son los del tramo', [l.walkMin, l.min]);

// ---- lo que elegís a mano manda
reset(FUERTE);
let ctx = opt.makeCtx(S, 1);
const key = opt.simulate(['eiffel', 'orsay'], ctx).steps[1].leg.key;
S.legPrefs = { [key]: 'walk' };
ctx = opt.makeCtx(S, 1);
l = opt.simulate(['eiffel', 'orsay'], ctx).steps[1].leg;
t(l.mode === 'walk' && l.forced === true, '58.1: si elegís «Ir a pie» en un tramo largo, se respeta (queda como selección manual)', [l.mode, l.forced]);
t(l.walkMin === l.min, '58.1: y los minutos a pie coinciden', [l.walkMin, l.min]);

// ---- el tope diario: muchas caminatas cortas que suman más de 16 km no se pueden armar con el máximo de ganas
reset(FUERTE);
ctx = opt.makeCtx(S, 1);
const lim = walkLimits(ctx.profile);
t(lim.day === 16, '58.1: el día de un perfil fuerte se mide contra 16 km', lim.day);

// ---- elegir a mano cómo ir en un tramo cambia ese tramo, no el orden del día
// (antes: al tocar «Ir a pie» el planificador reordenaba el día para evitar justo ese tramo y el traslado desaparecía)
const DIAS = [['louvre', 'orsay', 'notredame', 'eiffel'], ['louvre', 'orsay', 'notredame', 'eiffel', 'sacrecoeur'], ['eiffel', 'orsay', 'louvre', 'notredame']];
for (const [nombre, prof] of [['perfil común', {}], ['máximo de ganas', FUERTE], ['poco estado físico', { fitness: 1, priority: 'comodidad' }]]) for (const ids of DIAS) {
  reset(prof);
  const orden = opt.planDay(ids, opt.makeCtx(S, 1)).slice();
  const legs = opt.simulate(orden, opt.makeCtx(S, 1)).steps.map(x => x.leg).filter(x => x && !x.boat && x.mode !== 'train');
  t(legs.length >= 2, `58.1: (control) ${nombre}, ${ids.length} lugares: el día tiene traslados`, legs.length);
  for (const x of legs) {
    const otro = x.mode === 'walk' ? 'transit' : 'walk';
    S.legPrefs = { [x.key]: otro };
    const nuevo = opt.planDay(ids, opt.makeCtx(S, 1));
    t(JSON.stringify(nuevo) === JSON.stringify(orden), `58.1: ${nombre}, ${ids.length} lugares: elegir «${otro === 'walk' ? 'Ir a pie' : 'Usar transporte público'}» en un tramo no cambia el orden del día`, [orden.join('>'), nuevo.join('>')]);
    const sim = opt.simulate(nuevo, opt.makeCtx(S, 1)).steps.map(y => y.leg).filter(Boolean).find(y => y.key === x.key);
    t(sim && sim.mode === otro && sim.forced === true, `58.1: ${nombre}, ${ids.length} lugares: y ese tramo queda como lo elegiste (selección manual)`, sim && [sim.mode, sim.forced]);
  }
  S.legPrefs = {};
}

done();
