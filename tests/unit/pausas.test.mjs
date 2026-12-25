// v58.52 · Extensión Caminatas 2: pausas entre lugares (definido con Franco el 24 y el 25/12/2026).
// La pausa es una marca más de cada visita del día (S.assign[i].pause = { m, n? }): «después de este lugar, paro m minutos».
//   A · el dato (src/lib/pausas.js): duraciones de 15 a 240 minutos de a 15, nombre opcional de hasta 30 caracteres.
//   B · el motor (src/lib/optimizer.js): la pausa corre lo que sigue, no es espera ni traslado y no reordena el día.
import { store, t, done } from './fakeenv.mjs';
const safe = async (name, fn) => { try { await fn(); } catch (e) { t(false, name + ': la sección se interrumpió: ' + String(e && e.message).slice(0, 200)); } };

// =====================================================================================================================
// A · el dato
// =====================================================================================================================
const P = await import('../../src/lib/pausas.js').catch(e => ({ falta: String(e && e.message).slice(0, 120) }));
await safe('A', () => {
  t(!P.falta, 'A: existe src/lib/pausas.js', P.falta);
  if (P.falta) return;
  const ops = P.pauseOptions();
  t(ops.length === 16 && ops[0] === 15 && ops[15] === 240 && ops.every((m, i) => m === 15 * (i + 1)), 'A: se elige de 15 minutos a 4 horas, de a 15 (16 duraciones)', ops);
  t(P.PAUSE_STEP === 15 && P.PAUSE_MIN === 15 && P.PAUSE_MAX === 240 && P.PAUSE_NAME_MAX === 30, 'A: paso de 15, mínimo 15, máximo 240, nombre de hasta 30', [P.PAUSE_STEP, P.PAUSE_MIN, P.PAUSE_MAX, P.PAUSE_NAME_MAX]);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  t(same(P.cleanPause({ m: 30 }), { m: 30 }), 'A: una pausa de 30 minutos sin nombre vale', P.cleanPause({ m: 30 }));
  t(same(P.cleanPause({ m: 30, n: '  Tomar   un café \n' }), { m: 30, n: 'Tomar un café' }), 'A: el nombre se guarda sin espacios de más ni saltos de línea', P.cleanPause({ m: 30, n: '  Tomar   un café \n' }));
  t(same(P.cleanPause({ m: 15 }), { m: 15 }) && same(P.cleanPause({ m: 240 }), { m: 240 }), 'A: valen las dos puntas, 15 minutos y 4 horas');
  for (const malo of [{ m: 0 }, { m: 20 }, { m: 255 }, { m: '30' }, { m: 30.5 }, { m: -15 }, { m: NaN }, {}, null, undefined, 'x', [], 30])
    t(P.cleanPause(malo) === null, 'A: no vale como pausa: ' + JSON.stringify(malo === undefined ? 'undefined' : malo), P.cleanPause(malo));
  t(same(P.cleanPause({ m: 30, n: '' }), { m: 30 }) && same(P.cleanPause({ m: 30, n: '   ' }), { m: 30 }), 'A: un nombre vacío no se guarda', P.cleanPause({ m: 30, n: '   ' }));
  t(same(P.cleanPause({ m: 30, n: 5 }), { m: 30 }) && same(P.cleanPause({ m: 30, n: { a: 1 } }), { m: 30 }), 'A: un nombre que no es texto no se guarda', P.cleanPause({ m: 30, n: 5 }));
  t(P.cleanPause({ m: 30, n: 'x'.repeat(40) }).n === 'x'.repeat(30), 'A: un nombre de 40 letras queda en 30', P.cleanPause({ m: 30, n: 'x'.repeat(40) }).n.length);
  t(P.cleanPause({ m: 30, n: 'a\u0000b\tc' }).n === 'a b c', 'A: los caracteres de control pasan a ser un espacio', P.cleanPause({ m: 30, n: 'a\u0000b\tc' }).n);
  t([...P.cleanPause({ m: 30, n: '☕'.repeat(31) }).n].length === 30 && [...P.cleanPause({ m: 30, n: '🍝'.repeat(31) }).n].length === 30, 'A: un emoji cuenta como un carácter y no se corta por la mitad', P.cleanPause({ m: 30, n: '🍝'.repeat(31) }).n.length);
  t(same(P.cleanPause({ m: 45, n: 'Café', otra: 1, s: 600 }), { m: 45, n: 'Café' }), 'A: lo que no es duración ni nombre no se guarda', P.cleanPause({ m: 45, n: 'Café', otra: 1 }));
  t(P.cleanPauseName('<b>x</b>') === '<b>x</b>', 'A: el nombre es texto tal cual (lo escapa quien lo muestra)', P.cleanPauseName('<b>x</b>'));
  t(P.pauseMin({ m: 45 }) === 45 && P.pauseMin({ m: 50 }) === 0 && P.pauseMin(null) === 0 && P.pauseMin(undefined) === 0, 'A: los minutos de una pausa válida, o 0', [P.pauseMin({ m: 45 }), P.pauseMin({ m: 50 }), P.pauseMin(null)]);
  t(P.pauseLabel({ m: 30 }) === 'Pausa', 'A: sin nombre se llama «Pausa»', P.pauseLabel({ m: 30 }));
  t(P.pauseLabel({ m: 30, n: 'Tomar un café' }) === 'Pausa · Tomar un café', 'A: con nombre, «Pausa · Tomar un café»', P.pauseLabel({ m: 30, n: 'Tomar un café' }));
  t(P.pauseLabel(null) === 'Pausa', 'A: sin dato, «Pausa»', P.pauseLabel(null));
  const orig = { pause: { m: 45, n: 'x' } }, k = P.keepPause(orig);
  t(same(k, { pause: { m: 45, n: 'x' } }) && k.pause !== orig.pause, 'A: al rearmar una visita, su pausa se copia (no es el mismo objeto)', k);
  t(same(P.keepPause({}), {}) && same(P.keepPause(null), {}) && same(P.keepPause({ pause: { m: 7 } }), {}), 'A: sin pausa válida no se copia nada', [P.keepPause({}), P.keepPause(null), P.keepPause({ pause: { m: 7 } })]);
});

// =====================================================================================================================
// B · el motor
// =====================================================================================================================
await import('../support/cargar-todo.mjs');   // las ciudades se cargan a pedido; acá se usan lugares de Roma y de París
const st = await import('../../src/lib/state.js'), trip = await import('../../src/lib/trip.js'), opt = await import('../../src/lib/optimizer.js');
const fit = await import('../../src/lib/dayfit.js'), D = await import('../../src/data/index.js');
const { S, freshState } = st, { BY_ID } = D;
const mm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m % 60)).padStart(2, '0');
const reset = (over = {}) => { store.clear(); for (const k of Object.keys(S)) delete S[k]; Object.assign(S, { ...freshState(), onboarded: true, ...over }); };
const ROMA = () => ({ trip: { city: 'roma', days: 0, start: '2027-01-19', legs: [{ id: 'LR', city: 'roma', start: '2027-01-19', end: '2027-01-22', hotel: null }] } });
const PARIS = () => ({ trip: { city: 'paris', days: 0, start: '2027-03-09', legs: [{ id: 'LP', city: 'paris', start: '2027-03-09', end: '2027-03-12', hotel: null }] } });
const DIA = 1;   // miércoles 20/01/2027 en Roma y miércoles 10/03/2027 en París: abren el Louvre (cierra los martes) y Orsay (cierra los lunes)
const armar = (base, ids, d = DIA) => { reset(base()); trip.syncTrip(); S.assign = ids.map((id, i) => ({ uid: 'u' + i, id, day: d })); };
const visita = id => S.assign.find(a => a.id === id && a.day === DIA);
const rootOf = s => s.it.parent || s.it.id;
const dia = (ids, extra) => { const c = opt.makeCtx(S, DIA, extra), o = opt.planDay(ids, c); return { c, o, sim: opt.simulate(o, c) }; };

await safe('E1-E2', () => {
  const ids = ['r-trevi', 'r-navona', 'r-espana'];
  armar(ROMA, ids);
  const a = dia(ids), o = a.o, s0 = a.sim;
  t(s0.pauseMin === 0 && s0.steps.every(s => s.pause === 0), 'E1: sin pausas, ningún paso lleva pausa y el día suma 0', [s0.pauseMin, s0.steps.map(s => s.pause)]);
  visita(o[0]).pause = { m: 30 };
  const b = dia(ids), s1 = b.sim;
  t(b.o.join() === o.join(), 'E1: con la pausa el orden es el mismo', [o, b.o]);
  t(s1.steps[0].pause === 30 && s1.steps[1].pause === 0 && s1.steps[2].pause === 0, 'E1: la pausa de 30 queda después del primer lugar', s1.steps.map(s => s.pause));
  t(s1.steps[0].arrive === s0.steps[0].arrive && s1.steps[0].start === s0.steps[0].start && s1.steps[0].end === s0.steps[0].end, 'E1: la visita anterior a la pausa no cambia de hora', [mm(s0.steps[0].end), mm(s1.steps[0].end)]);
  for (const k of [1, 2])
    t(s1.steps[k].arrive === s0.steps[k].arrive + 30 && s1.steps[k].start === s0.steps[k].start + 30 && s1.steps[k].end === s0.steps[k].end + 30, `E1: la visita ${k + 1} se corre 30 minutos (llegada, comienzo y salida)`, [mm(s0.steps[k].arrive), mm(s1.steps[k].arrive)]);
  t(s1.end === s0.end + 30, 'E1: el día termina 30 minutos después', [mm(s0.end), mm(s1.end)]);
  t(s1.travel === s0.travel, 'E1: la pausa no cuenta como traslado', [s0.travel, s1.travel]);
  t(s1.cost === s0.cost, 'E1: ni como espera ni castigo (el costo del recorrido es el mismo)', [s0.cost, s1.cost]);
  t(s1.pauseMin === 30, 'E1: el día suma 30 minutos de pausa', s1.pauseMin);
  t(s1.walkKm === s0.walkKm && s1.transitLegs === s0.transitLegs, 'E1: la pausa no cambia lo que se camina ni los tramos en transporte', [s0.walkKm, s1.walkKm]);
  // E8: el repaso de los días (lib/dayfit.js) usa la misma simulación: ve la pausa
  t(fit.evalDay(DIA).sim.pauseMin === 30, 'E8: el repaso de los días ve la pausa (misma simulación que dibuja el día)', fit.evalDay(DIA).sim.pauseMin);
  // E2: en el último lugar del día no cuenta
  delete visita(o[0]).pause; visita(o[2]).pause = { m: 60 };
  const s2 = dia(ids).sim;
  t(s2.steps[2].pause === 0 && s2.pauseMin === 0, 'E2: una pausa en el último lugar del día no cuenta', [s2.steps.map(s => s.pause), s2.pauseMin]);
  t(s2.end === s0.end, 'E2: …y el día termina a la misma hora', [mm(s0.end), mm(s2.end)]);
});

await safe('E3', () => {
  const ids = ['louvre', 'orsay'];
  armar(PARIS, ids);
  // El orden sin pausa y el orden con pausa se piden con claves distintas de la memoria del armado (la clave lleva startMin; 1 o 2 minutos
  // no cambian nada: el día arranca a las 09:30). Así el orden con pausa se calcula de verdad y no sale de la memoria.
  const o0 = opt.planDay(ids, opt.makeCtx(S, DIA, { startMin: 2 }));
  // En cualquiera de los dos órdenes, 4 horas de pausa dejan la segunda visita después del cierre (los dos cierran a las 18:00):
  // un armado que mirara la pausa daría vuelta el día para esquivarla (en el último lugar la pausa no cuenta).
  visita(o0[0]).pause = { m: 240 };
  const c1 = opt.makeCtx(S, DIA, { startMin: 1 }), o1 = opt.planDay(ids, c1), sim1 = opt.simulate(o1, c1);
  t(o1.join() === o0.join(), 'E3: poner una pausa de 4 horas no reordena el día', [o0, o1]);
  const i0 = sim1.steps.findIndex(s => s.id === o0[0]), i1 = sim1.steps.findIndex(s => s.id === o0[1]);
  t(i0 === 0 && sim1.steps[0].pause === 240, 'E3: la pausa queda después del primer lugar', sim1.steps.map(s => [s.id, s.pause]));
  t(i1 === 1 && sim1.steps[1].lateClose === true, 'E3: la segunda visita termina después del cierre, y se marca', [mm(sim1.steps[i1].start), mm(sim1.steps[i1].end), sim1.steps[i1].it.close]);
  const pr = fit.problemsOf(sim1);
  t(pr.length === 1 && pr[0].rootId === o0[1] && pr[0].kind === 'late', 'E3: el día avisa que esa visita no entra en su horario', pr.map(x => [x.rootId, x.kind]));
});

await safe('E4', () => {
  const ids = ['w-sena', 'orsay', 'louvre'];
  armar(PARIS, [...ids, 'chaillot']);
  const c0 = opt.makeCtx(S, DIA), o = opt.planDay(ids, c0), orden = [...o.filter(x => x !== 'chaillot'), 'chaillot'];   // un lugar al final que no es del paseo
  visita('w-sena').pause = { m: 30 };
  const c = opt.makeCtx(S, DIA), sim = opt.simulate(orden, c);
  const K = sim.steps.map((s, i) => (rootOf(s) === 'w-sena' ? i : -1)).filter(i => i >= 0);
  t(K.length >= 1, `E4: el paseo está en el día (${K.length} tramo${K.length === 1 ? '' : 's'}; orden: ${orden.join(' → ')})`, orden);
  t(sim.steps[K[K.length - 1]].pause === 30, 'E4: la pausa del paseo va después de su último tramo', sim.steps.map(s => [s.id, s.pause]));
  t(K.slice(0, -1).every(i => sim.steps[i].pause === 0), 'E4: …y no entre sus tramos', K.map(i => sim.steps[i].pause));
  t(sim.pauseMin === 30 && sim.steps.filter(s => s.pause > 0).length === 1, 'E4: se aplica una sola vez', [sim.pauseMin, sim.steps.map(s => s.pause)]);
  // la pausa de un lugar que se visita en el camino del paseo va después de ese lugar
  delete visita('w-sena').pause; visita('orsay').pause = { m: 45 };
  const sim2 = opt.simulate(orden, opt.makeCtx(S, DIA)), iO = sim2.steps.findIndex(s => s.id === 'orsay');
  t(sim2.steps[iO].pause === 45 && sim2.pauseMin === 45, 'E4: la pausa de un lugar visitado durante el paseo va después de ese lugar', sim2.steps.map(s => [s.id, s.pause]));
});

await safe('E5', () => {
  const ids = ['r-trevi', 'r-coliseo'];
  armar(ROMA, ids);
  S.tickets = [{ id: 't1', placeId: 'r-coliseo', date: '2027-01-20', time: '11:00', qty: 1, price: 18, pv: 2, cur: '€' }];
  const a = dia(ids);
  t(a.o.join() === 'r-trevi,r-coliseo', 'E5: con entrada a las 11:00, el Coliseo va después de la Fontana', a.o);
  t(a.sim.steps[1].late === false && a.sim.steps[1].start === 11 * 60, 'E5: sin pausa se llega a la entrada de las 11:00', [mm(a.sim.steps[1].arrive), a.sim.steps[1].late]);
  visita('r-trevi').pause = { m: 240 };
  const b = dia(ids);
  t(b.o.join() === 'r-trevi,r-coliseo', 'E5: la pausa no cambia el orden', b.o);
  t(b.sim.steps[1].late === true && b.sim.steps[1].arrive > 11 * 60, 'E5: con 4 horas de pausa se llega tarde a la entrada, y se marca', [mm(b.sim.steps[1].arrive), b.sim.steps[1].late]);
});

await safe('E6', () => {
  armar(ROMA, ['r-trevi', 'r-navona', 'r-espana']);
  t(JSON.stringify(opt.makeCtx(S, DIA).pause) === '{}', 'E6: sin pausas, el día no trae ninguna', opt.makeCtx(S, DIA).pause);
  visita('r-trevi').pause = { m: 30, n: 'Café' }; visita('r-navona').pause = { m: 20 };
  S.assign.push({ uid: 'otro', id: 'r-panteon', day: 2, pause: { m: 60 } });
  const c = opt.makeCtx(S, DIA);
  t(JSON.stringify(c.pause) === JSON.stringify({ 'r-trevi': 30 }), 'E6: el día trae solo sus pausas válidas (ni la de 20 minutos ni la de otro día)', c.pause);
  t(JSON.stringify(opt.makeCtx(S, 2).pause) === JSON.stringify({ 'r-panteon': 60 }), 'E6: y el otro día, la suya', opt.makeCtx(S, 2).pause);
});

await safe('E7', () => {
  const ids = ['r-trevi', 'r-navona', 'r-espana'];
  armar(ROMA, ids);
  S.cuts = { 'LR:1': { s: 9 * 60, a: 13 * 60, b: 16 * 60, e: 20 * 60 } };
  const o = dia(ids).o;
  visita(o[0]).pause = { m: 30 };
  let sim = null, err = '';
  try { sim = dia(ids).sim; } catch (e) { err = String(e && e.message); }
  t(sim && !err, 'E7: un día con la pausa por hora de reloj y una pausa entre lugares no se rompe', err);
  if (!sim) return;
  t(sim.cut && sim.cut.a === 13 * 60, 'E7: la pausa por hora de reloj se sigue aplicando', sim.cut);
  t(sim.steps[0].pause === 30 && sim.pauseMin === 30, 'E7: y la pausa entre lugares también', [sim.steps.map(s => s.pause), sim.pauseMin]);
  t(sim.dayStart === 9 * 60, 'E7: el día sigue arrancando a la hora de su pausa por reloj', mm(sim.dayStart));
});

await safe('E9', () => {
  // «Hasta las…» elegido para el día: la pausa empuja el final del día, y el aviso de siempre lo ve (no hay aviso nuevo para eso)
  const ids = ['r-trevi', 'r-navona', 'r-espana'];
  armar(ROMA, ids);
  const a = dia(ids), fin = a.sim.end;
  S.limits = { 'LR:1': fin };
  const b = dia(ids);
  t(b.sim.limitMax === fin && b.sim.overLimit === 0, 'E9: sin pausa, el día termina justo a la hora elegida en «Hasta las…»', [mm(fin), b.sim.limitMax, b.sim.overLimit]);
  visita(b.o[0]).pause = { m: 45 };
  const c = dia(ids);
  t(c.o.join() === b.o.join(), 'E9: la pausa no cambia el orden', [b.o, c.o]);
  t(c.sim.overLimit === 45, 'E9: con una pausa de 45 minutos, el día se pasa 45 minutos de «Hasta las…» (lo avisa el día, como siempre)', c.sim.overLimit);
});

done();
