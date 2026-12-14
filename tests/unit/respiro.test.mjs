// v58 · Respiro al llegar: entre la llegada a un lugar y el comienzo de la visita hay 10 minutos, redondeados hacia arriba a un múltiplo de 5
// (llegada 11:34 → +10 = 11:44 → comienzo 11:45). No se aplica a lo que tiene hora fija (entrada o «Fijar horario») ni al tramo de una
// caminata que sigue a otro (es la misma actividad). Lo que abre más tarde o lleva «no antes de las…» sigue esperando hasta esa hora.
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const st = await import('../../src/lib/state.js');
const trip = await import('../../src/lib/trip.js');
const opt = await import('../../src/lib/optimizer.js');
const { BY_ID } = await import('../../src/data/index.js');
const { hm, projectOnPath, pathLenKm } = await import('../../src/lib/utils.js');
const { S, freshState } = st;
const reset = (over = {}) => { store.clear(); for (const k of Object.keys(S)) delete S[k]; Object.assign(S, { ...freshState(), onboarded: true, ...over }); };
const legs = (city = 'paris') => ({ trip: { city, days: 0, start: '2027-01-19', legs: [{ id: 'LP', city, start: '2027-01-19', end: '2027-01-22', hotel: null }] } });
const mm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m % 60)).padStart(2, '0');

// ---- la cuenta, con el ejemplo del pedido
const sa = opt.startAfterArrival || (() => NaN);
t(typeof opt.startAfterArrival === 'function', '58: existe startAfterArrival(llegada)');
t(sa(11 * 60 + 34) === 11 * 60 + 45, '58: llegada 11:34 → +10 = 11:44 → comienzo 11:45 (el ejemplo del pedido)', mm(sa(11 * 60 + 34)));
t(sa(9 * 60 + 30) === 9 * 60 + 40, '58: llegada 09:30 → 09:40 (justo 10 minutos)', mm(sa(9 * 60 + 30)));
t(sa(9 * 60 + 31) === 9 * 60 + 45, '58: llegada 09:31 → 09:45', mm(sa(9 * 60 + 31)));
t(sa(9 * 60 + 35) === 9 * 60 + 45, '58: llegada 09:35 → 09:45', mm(sa(9 * 60 + 35)));
t(sa(9 * 60 + 36) === 9 * 60 + 50, '58: llegada 09:36 → 09:50', mm(sa(9 * 60 + 36)));
t(sa(694.2) === 705, '58: con minutos con decimales también redondea hacia arriba a un múltiplo de 5', sa(694.2));
t(sa(1435) === 1445, '58: no se corta a medianoche (23:55 → 24:05)', sa(1435));

// ---- un día común: cada visita sin hora fija empieza al menos 10 minutos después de llegar, en un múltiplo de 5
reset(legs()); trip.syncTrip();
const ids = ['eiffel', 'louvre', 'arco'];
let ctx = opt.makeCtx(S, 1);
let order = opt.planDay(ids, ctx), sim = opt.simulate(order, ctx);
t(sim.steps.length === 3, '58: el día tiene las 3 visitas', sim.steps.length);
for (const s of sim.steps) {
  const want = Math.max(sa(s.arrive), hm(s.it.open));
  t(s.start === want, `58: ${s.id}: comienza a max(llegada + respiro, apertura)`, [mm(s.arrive), mm(s.start), mm(want)]);
  t(s.start - s.arrive >= 10, `58: ${s.id}: al menos 10 minutos entre llegada y comienzo`, s.start - s.arrive);
  t(Number.isInteger(s.start) && s.start % 5 === 0, `58: ${s.id}: el comienzo cae en un múltiplo de 5`, s.start);
  t(Math.abs(s.end - s.start - s.it.visit) < 1e-9, `58: ${s.id}: la duración de la visita no cambia`, [s.end - s.start, s.it.visit]);
}
for (let i = 1; i < sim.steps.length; i++) {
  const a = sim.steps[i - 1], b = sim.steps[i];
  t(Math.abs(b.arrive - (a.end + (b.leg ? b.leg.min : 0))) < 1e-9, `58: la llegada a ${b.id} es la salida de ${a.id} más el traslado`, [mm(a.end), b.leg && b.leg.min, mm(b.arrive)]);
}
t(Math.abs(sim.end - (sim.steps[2].end + (sim.back ? sim.back.min : 0))) < 1e-9, '58: el fin del día sale del último lugar (más la vuelta, si hay alojamiento)');

// ---- el primer lugar del día también tiene su respiro: el día empieza a las 9:30 y la visita, a las 9:40 como mínimo
const first = sim.steps[0];
t(first.arrive === sim.dayStart + (first.leg ? first.leg.min : 0) && first.start >= first.arrive + 10, '58: el primer lugar del día tampoco empieza en el mismo minuto que llega', [mm(sim.dayStart), mm(first.arrive), mm(first.start)]);

// ---- con hora fija (entrada comprada): la hora manda y el respiro no la corre
const a2 = sim.steps[1];
const exact = Math.ceil(a2.arrive) + 5;          // la entrada es 5 minutos DESPUÉS de llegar (menos que el respiro)
S.tickets = [{ id: 't1', placeId: a2.id, date: '2027-01-20', time: mm(exact), qty: 1, price: 10, pv: 2, cur: '€' }];
ctx = opt.makeCtx(S, 1);
let simF = opt.simulate([sim.steps[0].id, a2.id, sim.steps[2].id], ctx);
let f = simF.steps[1];
t(Math.abs(f.arrive - a2.arrive) < 1e-9, '58: (control) la llegada al lugar con entrada es la misma', [mm(f.arrive), mm(a2.arrive)]);
t(f.start === exact, '58: llegás 5 minutos antes de tu entrada: empieza a la hora de la entrada, sin correrla por el respiro', [mm(f.start), mm(exact)]);
t(f.late === false, '58: y no figura como tarde', f.late);
S.tickets = [{ id: 't1', placeId: a2.id, date: '2027-01-20', time: mm(Math.floor(a2.arrive) - 5), qty: 1, price: 10, pv: 2, cur: '€' }];
ctx = opt.makeCtx(S, 1);
simF = opt.simulate([sim.steps[0].id, a2.id, sim.steps[2].id], ctx); f = simF.steps[1];
t(f.late === true, '58: si llegás después de la hora de tu entrada sigue figurando como tarde', [mm(f.arrive), mm(f.start), f.late]);
t(f.start === f.arrive, '58: y en ese caso empieza al llegar (no se suma respiro a un atraso)', [mm(f.arrive), mm(f.start)]);
S.tickets = [];

// ---- «no antes de las…»: manda esa hora; si ya pasó, vale el respiro
const lastId = sim.steps[2].id;
S.assign = [{ uid: 'a', id: 'eiffel', day: 1 }, { uid: 'b', id: 'louvre', day: 1 }, { uid: 'c', id: lastId, day: 1, after: '17:30' }];
ctx = opt.makeCtx(S, 1);
const simA = opt.simulate(order, ctx), la = simA.steps.find(x => x.id === lastId);
t(la.start >= 17 * 60 + 30, '58: «no antes de las 17:30» se respeta', mm(la.start));
t(la.start === Math.max(sa(la.arrive), hm(la.it.open), 17 * 60 + 30), '58: …y el comienzo es el mayor entre llegada + respiro, apertura y esa hora', [mm(la.arrive), mm(la.start)]);
S.assign = [];

// ---- jornada con pausa: lo que sigue a la pausa también llega y empieza con su respiro
ctx = opt.makeCtx(S, 1); ctx.cut = { s: 570, a: 11 * 60, b: 13 * 60, e: 19 * 60 };
const simC = opt.simulate(order, ctx);
for (const s of simC.steps) t(s.start === Math.max(sa(s.arrive), hm(s.it.open)) && s.start - s.arrive >= 10, `58: con pausa, ${s.id} respeta el respiro`, [mm(s.arrive), mm(s.start)]);
const after = simC.steps.find(x => x.arrive >= 13 * 60);
t(!after || after.start >= 13 * 60 + 10, '58: lo que se hace después de la pausa empieza como mínimo 10 minutos después de retomar', after && [mm(after.arrive), mm(after.start)]);

// ---- una caminata con paradas en el camino: el primer tramo tiene respiro, pero los tramos que la siguen (misma actividad) no
let found = null;
for (const W of Object.values(BY_ID)) {
  if (found || W.cat !== 'paseo' || !W.path || W.virtual || W.custom) continue;
  const L = pathLenKm(W.path);
  for (const p of Object.values(BY_ID)) {
    if (p.city !== W.city || !['monumento', 'museo', 'parque'].includes(p.cat)) continue;
    const pr = projectOnPath(W.path, p);
    if (pr.dist < 0.35 && pr.t > 0.4 && pr.t < L - 0.4) { found = { W, p }; break; }
  }
}
t(!!found, '58: hay una caminata con una parada en el medio para probar', found && [found.W.id, found.p.id]);
if (found) {
  reset(legs(found.W.city)); trip.syncTrip();
  const ids2 = [found.W.id, found.p.id];
  ctx = opt.makeCtx(S, 0);
  const o2 = opt.planDay(ids2, ctx), s2 = opt.simulate(o2, ctx);
  const conts = s2.steps.filter(s => s.it.virtual && !s.it.first);
  t(conts.length >= 1, '58: la caminata se parte en tramos y hay al menos uno que continúa', s2.steps.map(s => s.id));
  for (const c of conts) t(c.start === c.arrive, `58: ${c.id} continúa la caminata: sin respiro`, [mm(c.arrive), mm(c.start)]);
  const heads = s2.steps.filter(s => !(s.it.virtual && !s.it.first));
  for (const h of heads) t(h.start - h.arrive >= 10 && h.start % 5 === 0, `58: ${h.id}: lo que no continúa tiene su respiro`, [mm(h.arrive), mm(h.start)]);
}

// ---- el respiro no se cuenta como espera: en un día sin esperas ni penalidades el costo es solo traslados + molestias + km (como siempre)
reset(legs()); trip.syncTrip();
ctx = opt.makeCtx(S, 1);
const base = opt.simulate(['notredame', 'saintechapelle', 'conciergerie'], ctx);
const legsOf = x => [...x.steps.map(s => s.leg), x.back].filter(Boolean);
const costOf = x => x.travel + legsOf(x).filter(l => l.mode === 'transit').length * opt.TUNE.transitNuisance + legsOf(x).reduce((a, l) => a + l.straight, 0) * opt.TUNE.perKm;
t(base.steps.every(s => s.start === sa(s.arrive)) && base.steps.every(s => !s.lateClose && !s.closedDay && !s.offSeason), '58: (control) ninguna visita de este día espera por apertura ni tiene penalidad', base.steps.map(s => [mm(s.arrive), mm(s.start)]));
t(Math.abs(base.cost - costOf(base)) < 1e-6, '58: el respiro no suma costo: costo = traslados + molestias + km (sin espera)', [base.cost, costOf(base)]);

// ---- lo que abre más tarde sigue esperando hasta que abre, y esa espera sí cuenta
const late = opt.simulate(['arco'], opt.makeCtx(S, 1));
const ar = late.steps[0];
t(ar.arrive < 10 * 60 - 10 && ar.start === 10 * 60, '58: el Arco abre a las 10:00 y llegás antes: empieza a las 10:00, no antes ni a las 09:40', [mm(ar.arrive), mm(ar.start)]);
t(late.cost > costOf(late) + 1e-6, '58: la espera hasta la apertura sí suma al costo (como siempre)', [late.cost, costOf(late)]);
t(Math.abs((late.cost - costOf(late)) - (ar.start - sa(ar.arrive)) * 0.25) < 1e-6, '58: …y se mide desde que terminó el respiro, no desde la llegada', [late.cost - costOf(late), (ar.start - sa(ar.arrive)) * 0.25]);
done();
