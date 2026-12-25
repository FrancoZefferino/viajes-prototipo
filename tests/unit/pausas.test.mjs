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
const hm0 = s => { const [h, m] = String(s).split(':').map(Number); return h * 60 + m; };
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

// =====================================================================================================================
// C · la pausa en el día (src/lib/pausadia.js): entre qué lugares se puede poner, qué se pierde y cuánto puede durar
// =====================================================================================================================
const PD = await import('../../src/lib/pausadia.js').catch(e => ({ falta: String(e && e.message).slice(0, 120) }));
const mismo = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const foto = () => JSON.stringify(S.assign);   // para comprobar que probar una pausa no cambia el viaje

await safe('C1', () => {
  t(!PD.falta, 'C: existe src/lib/pausadia.js', PD.falta);
  if (PD.falta) return;
  const ids = ['r-trevi', 'r-navona', 'r-espana'];
  armar(ROMA, ids);
  const a = dia(ids), o = a.o;
  t(mismo(PD.dayGaps(a.sim.steps), [{ id: o[0], next: o[1], i: 0 }, { id: o[1], next: o[2], i: 1 }]), 'C1: con tres lugares hay dos huecos: entre el 1.º y el 2.º, y entre el 2.º y el 3.º', PD.dayGaps(a.sim.steps));
  armar(ROMA, ['r-trevi']);
  t(mismo(PD.dayGaps(dia(['r-trevi']).sim.steps), []), 'C1: con un solo lugar no hay dónde poner una pausa', PD.dayGaps(dia(['r-trevi']).sim.steps));
  t(mismo(PD.dayGaps([]), []), 'C1: un día vacío no tiene huecos');
  // un paseo en tramos, con lugares en su camino: el hueco del paseo es el de después de su último tramo
  const idsP = ['w-sena', 'orsay', 'louvre'];
  armar(PARIS, [...idsP, 'chaillot']);
  const oP = opt.planDay(idsP, opt.makeCtx(S, DIA)), orden = [...oP.filter(x => x !== 'chaillot'), 'chaillot'];
  const simP = opt.simulate(orden, opt.makeCtx(S, DIA)), gaps = PD.dayGaps(simP.steps);
  const delPaseo = gaps.filter(g => g.id === 'w-sena');
  const ultTramo = simP.steps.map((x, i) => (rootOf(x) === 'w-sena' ? i : -1)).filter(i => i >= 0).pop();
  t(delPaseo.length === 1 && delPaseo[0].i === ultTramo && delPaseo[0].next === 'chaillot', 'C1: el paseo tiene un solo hueco, después de su último tramo', gaps);
  t(new Set(gaps.map(g => g.id)).size === gaps.length, 'C1: ningún lugar tiene dos huecos', gaps.map(g => g.id));
  t(gaps.every(g => g.id !== g.next), 'C1: un hueco nunca queda entre dos tramos del mismo paseo', gaps);
});

await safe('C2', () => {
  if (PD.falta) return;
  const ids = ['r-trevi', 'r-navona', 'r-espana'];
  armar(ROMA, ids);
  const o = dia(ids).o, antes = foto();
  const r = PD.pauseTrial(DIA, o[0], 30);
  t(r && r.lost.length === 0 && r.best === 30, 'C2: 30 minutos entre lugares abiertos todo el día no hacen perder nada', r && [r.lost.length, r.best]);
  t(foto() === antes, 'C2: probar una pausa no cambia el viaje');
  const r4 = PD.pauseTrial(DIA, o[0], 240);
  t(r4.lost.length === 0 && r4.best === 240, 'C2: ni 4 horas (plazas y fuentes no cierran)', [r4.lost.map(x => x.key), r4.best]);
  t(PD.pauseTrial(DIA, 'no-existe', 30) === null, 'C2: un lugar que no está ese día no tiene qué probar', PD.pauseTrial(DIA, 'no-existe', 30));
});

await safe('C3', () => {
  if (PD.falta) return;
  const ids = ['louvre', 'orsay'];
  armar(PARIS, ids);
  const o = dia(ids).o, antes = foto();
  const r = PD.pauseTrial(DIA, o[0], 240);
  t(r.lost.length === 1 && r.lost[0].rootId === o[1] && r.lost[0].kind === 'late', 'C3: con 4 horas de pausa se pierde el segundo museo (terminaría después del cierre)', r.lost.map(x => [x.rootId, x.kind]));
  t(r.lost[0].step && r.lost[0].step.end > hm0(r.lost[0].step.it.close), 'C3: el aviso trae las horas de esa visita', r.lost[0].step && [mm(r.lost[0].step.start), mm(r.lost[0].step.end), r.lost[0].step.it.close]);
  t(Number.isInteger(r.best) && r.best % 15 === 0 && r.best >= 15 && r.best < 240, 'C3: se recomienda una pausa más corta, de las que se pueden elegir', r.best);
  t(PD.pauseTrial(DIA, o[0], r.best).lost.length === 0, 'C3: con la pausa recomendada no se pierde nada', r.best);
  t(PD.pauseTrial(DIA, o[0], r.best + 15).lost.length === 1, 'C3: y es la más larga posible: con 15 minutos más ya se pierde', r.best + 15);
  t(foto() === antes, 'C3: probar no cambia el viaje');
  // con la pausa ya guardada, lo que se pierde se le sigue atribuyendo a ella
  visita(o[0]).pause = { m: 240 };
  const r2 = PD.pauseTrial(DIA, o[0], 240);
  t(r2.lost.length === 1 && r2.best === r.best, 'C3: una pausa ya guardada se mide igual (se compara contra el día sin ella)', [r2.lost.length, r2.best]);
  t(JSON.stringify(visita(o[0]).pause) === '{"m":240}', 'C3: y la pausa guardada queda como estaba', visita(o[0]).pause);
});

await safe('C4', () => {
  if (PD.falta) return;
  // El Coliseo cierra a las 18:30 y la visita dura 2 horas. Se busca un día donde termine a menos de 15 minutos del cierre sin pausa:
  // ahí no entra ni la pausa más corta. La Fontana lleva hora fijada (h) y el Coliseo «no antes de» media hora antes: así el Coliseo va
  // después de la Fontana (si fuera primero, se llegaría tarde a la hora fijada) y su comienzo depende solo de h.
  const ids = ['r-trevi', 'r-coliseo'];
  armar(ROMA, ids);
  const cierre = hm0(BY_ID['r-coliseo'].close);
  let justo = null;
  for (let h = 14 * 60; h <= 17 * 60 && justo == null; h += 5) {
    S.assign = [{ uid: 'u0', id: 'r-trevi', day: DIA, time: mm(h) }, { uid: 'u1', id: 'r-coliseo', day: DIA, after: mm(h - 30) }];
    const a = dia(ids), col = a.sim.steps.find(x => x.id === 'r-coliseo');
    if (a.o.join() === 'r-trevi,r-coliseo' && !col.late && col.end <= cierre && col.end > cierre - 15) justo = h;
  }
  t(justo != null, 'C4: se encontró un día donde el Coliseo termina a menos de 15 minutos del cierre', justo && mm(justo));
  if (justo == null) return;
  const a = dia(ids);
  t(PD.lostOf(a.sim).length === 0, 'C4: sin pausa no se pierde nada', a.sim.steps.map(x => [x.id, mm(x.start), mm(x.end)]));
  const r = PD.pauseTrial(DIA, 'r-trevi', 30);
  t(r.lost.length === 1 && r.lost[0].rootId === 'r-coliseo' && r.lost[0].kind === 'late', 'C4: con 30 minutos de pausa se pierde el Coliseo', r.lost.map(x => [x.rootId, x.kind]));
  t(r.best === 0, 'C4: y no hay pausa más corta que entre: la recomendación es no poner ninguna', r.best);
  const r15 = PD.pauseTrial(DIA, 'r-trevi', 15);
  t(r15.lost.length === 1 && r15.best === 0, 'C4: con la pausa más corta (15 minutos) pasa lo mismo', [r15.lost.length, r15.best]);
});

await safe('C5', () => {
  if (PD.falta) return;
  const ids = ['r-trevi', 'r-coliseo'];
  armar(ROMA, ids);
  S.tickets = [{ id: 't1', placeId: 'r-coliseo', date: '2027-01-20', time: '11:00', qty: 1, price: 18, pv: 2, cur: '€' }];
  const r = PD.pauseTrial(DIA, 'r-trevi', 240);
  t(r.lost.length === 1 && r.lost[0].rootId === 'r-coliseo' && r.lost[0].kind === 'tarde', 'C5: con 4 horas de pausa no se llega a la entrada de las 11:00, y se dice así (no como un cierre)', r.lost.map(x => [x.rootId, x.kind]));
  t(r.lost[0].step.fixed === 11 * 60 && r.lost[0].step.arrive > 11 * 60, 'C5: el aviso trae la hora de la entrada y la hora a la que se llegaría', [mm(r.lost[0].step.fixed), mm(r.lost[0].step.arrive)]);
  t(r.best >= 0 && r.best < 240 && r.best % 15 === 0 && PD.pauseTrial(DIA, 'r-trevi', r.best || 15).lost.length === (r.best ? 0 : 1), 'C5: la recomendación es la pausa más larga con la que se llega', r.best);
});

await safe('C6', () => {
  if (PD.falta) return;
  // El Coliseo fijado a las 17:30: termina a las 19:30, una hora después del cierre, con o sin pausa. La pausa no tiene la culpa.
  const ids = ['r-trevi', 'r-navona', 'r-coliseo'];
  armar(ROMA, ids);
  visita('r-coliseo').time = '17:30';
  const a = dia(ids);
  t(fit.problemsOf(a.sim).some(x => x.rootId === 'r-coliseo' && x.kind === 'late'), 'C6: sin ninguna pausa, el Coliseo ya termina después del cierre', a.sim.steps.map(x => [x.id, mm(x.start), mm(x.end)]));
  const primero = a.o[0];
  const r = PD.pauseTrial(DIA, primero, 30);
  t(r.lost.length === 0 && r.best === 30, 'C6: una pausa de 30 minutos a la mañana no carga con lo que ya estaba mal', [r.lost.map(x => x.key), r.best]);
});

await safe('C7', () => {
  if (PD.falta) return;
  const ids = ['r-trevi', 'r-navona', 'r-espana'];
  armar(ROMA, ids);
  const o = dia(ids).o;
  visita(o[0]).pause = { m: 30 }; visita(o[2]).pause = { m: 60, n: 'Café' };
  const ev = fit.evalDay(DIA), filas = PD.dayPauses(DIA, ev);
  t(filas.length === 2, 'C7: el día muestra sus dos pausas', filas.map(f => f.id));
  const f0 = filas.find(f => f.id === o[0]), f2 = filas.find(f => f.id === o[2]);
  t(f0 && f0.active === true && f0.i === 0 && f0.m === 30 && f0.from === ev.sim.steps[0].end && f0.to === f0.from + 30, 'C7: la primera cuenta: va de la salida del lugar a 30 minutos después', f0 && [f0.active, f0.i, mm(f0.from), mm(f0.to)]);
  t(f0 && f0.lost.length === 0 && f0.best === 30, 'C7: …y no hace perder nada', f0 && [f0.lost.length, f0.best]);
  t(f2 && f2.active === false && f2.i === -1 && f2.m === 60 && f2.n === 'Café', 'C7: la del último lugar no cuenta, y se informa así', f2);
  t(filas[0].id === o[0] && filas[1].id === o[2], 'C7: van en el orden del recorrido', filas.map(f => f.id));
  // una pausa que hace perder algo lo trae en su fila
  armar(PARIS, ['louvre', 'orsay']);
  const oP = dia(['louvre', 'orsay']).o;
  visita(oP[0]).pause = { m: 240 };
  const fp = PD.dayPauses(DIA, fit.evalDay(DIA));
  t(fp.length === 1 && fp[0].lost.length === 1 && fp[0].lost[0].rootId === oP[1] && fp[0].best < 240, 'C7: la fila de una pausa que hace perder un lugar dice cuál y cuánto puede durar', fp.map(f => [f.id, f.lost.map(x => x.rootId), f.best]));
  // una pausa inválida guardada (20 minutos) no es una pausa
  visita(oP[0]).pause = { m: 20 };
  t(PD.dayPauses(DIA, fit.evalDay(DIA)).length === 0, 'C7: una duración que no se puede elegir no se muestra como pausa');
});

await safe('C8', () => {
  if (PD.falta) return;
  // «Ver solo por fuera»: el Louvre a las 09:30, después la Ópera Garnier (cierra 17:00) y el Palacio Real (cierra 17:30); los dos últimos se ven por fuera.
  const ids = ['louvre', 'garnier', 'wd-Q329948'];
  armar(PARIS, ids);
  visita('louvre').time = '09:30';
  const a = dia(ids), o = a.o;
  t(o[0] === 'louvre', 'C8: el Louvre, con hora fijada a las 09:30, va primero', o);
  const medio = o[1], ultimo = o[2], antes = foto();
  const r = PD.pauseTrial(DIA, medio, 240);
  t(r.lost.length === 1 && r.lost[0].rootId === ultimo && r.lost[0].kind === 'late', 'C8: 4 horas de pausa antes del último lugar hacen que termine después de su cierre', [o, r.lost.map(x => [x.rootId, x.kind])]);
  const r2 = PD.pauseTrial(DIA, medio, 240, [ultimo]);
  t(r2.lost.length === 0 && r2.best === 240, 'C8: si ese lugar se ve solo por fuera, la pausa de 4 horas entra', [r2.lost.map(x => x.key), r2.best]);
  t(foto() === antes && !visita(ultimo).outside, 'C8: probar «solo por fuera» no cambia el viaje', visita(ultimo));
  t(r.active === true && r2.active === true, 'C8: en los dos casos la pausa cuenta (hay un lugar después)', [r.active, r2.active]);
});

await safe('C9', () => {
  if (PD.falta) return;
  // Pasar un lugar a «solo por fuera» vuelve a ordenar el día (ya no depende de su horario): la prueba tiene que dar lo mismo que hacerlo de verdad.
  // Con el día del ejemplo de Franco (Inválidos, Campo de Marte, Torre Eiffel, Trocadero, Arco del Triunfo) y una pausa de 4 horas después del Trocadero.
  const ids = ['invalides', 'champdemars', 'eiffel', 'chaillot', 'arco'];
  armar(PARIS, ids);
  const o = dia(ids).o;
  t(o.join() === 'invalides,champdemars,eiffel,chaillot,arco', 'C9: el día del ejemplo queda en el orden del ejemplo', o);
  const antes = foto();
  const libre = PD.pauseTrial(DIA, 'chaillot', 240);
  t(libre.lost.length === 0 && libre.best === 240 && libre.active === true, 'C9: 4 horas de pausa antes del Arco del Triunfo (cierra a las 23:00) no hacen perder nada', [libre.lost.map(x => x.key), libre.best, libre.active]);
  const prueba = PD.pauseTrial(DIA, 'chaillot', 240, ['arco']);
  t(foto() === antes, 'C9: probar no cambia el viaje');
  visita('arco').outside = true;
  // (revisión del 25/12/2026) lo que se pierde por una pausa lleva su jornada, porque puede estar en la siguiente del mismo día: se compara con la jornada
  const sin = new Set(PD.lostOf(fit.evalDay(DIA).sim, DIA).map(x => x.key));
  visita('chaillot').pause = { m: 240 };
  const ev = fit.evalDay(DIA), real = PD.lostOf(ev.sim, DIA).filter(x => !sin.has(x.key)).map(x => x.key), cuenta = ev.sim.steps.some(x => rootOf(x) === 'chaillot' && x.pause > 0);
  t(mismo(prueba.lost.map(x => x.key), real) && prueba.active === cuenta, 'C9: probar «solo por fuera» da lo mismo que aplicarlo de verdad, con el día vuelto a ordenar', [prueba.lost.map(x => x.key), real, prueba.active, cuenta, ev.order]);
  // una pausa en el último lugar del día: no cuenta, y la prueba lo dice
  armar(PARIS, ids);
  const fin = PD.pauseTrial(DIA, 'arco', 60);
  t(fin.active === false && fin.lost.length === 0 && fin.best === 60, 'C9: probar una pausa en el último lugar del día dice que no cuenta', fin && [fin.active, fin.lost.length, fin.best]);
});

// =====================================================================================================================
// D · compartir (src/lib/share.js): la pausa viaja en el enlace y en la copia, y se ve en el texto y en el PDF
// =====================================================================================================================
const SHR = await import('../../src/lib/share.js'), BK = await import('../../src/lib/backup.js');
globalThis.location = { origin: 'https://x.test', pathname: '/' };
const TRIP3 = () => ({ city: 'paris', days: 3, legs: [{ id: 'L1', city: 'paris', start: '2027-03-09', end: '2027-03-11', hotel: null }] });

await safe('D1', () => {
  const assign = [{ id: 'louvre', day: 1, pause: { m: 30, n: ' Café ' } }, { id: 'orsay', day: 1, pause: { m: 20 } }, { id: 'eiffel', day: 1 }, { id: 'arco', day: 2, pause: 'x' }];
  for (const backup of [false, true]) {
    const quien = backup ? 'la copia' : 'el enlace';
    const c = SHR.cleanTripCore({ trip: TRIP3(), assign }, { backup });
    const q = id => c.assign.find(a => a.id === id);
    t(c.assign.length === 4 && mismo(q('louvre').pause, { m: 30, n: 'Café' }), `D1: ${quien} conserva la pausa, con el nombre limpio`, q('louvre'));
    t(!('pause' in q('orsay')) && !('pause' in q('eiffel')) && !('pause' in q('arco')), `D1: ${quien} no guarda una pausa inválida ni inventa una`, c.assign);
    t(!Object.values(c.dropped).some(Boolean), `D1: una pausa inválida no cuenta como dato perdido (${quien})`, c.dropped);
  }
  // el mismo lugar dos veces el mismo día (solo llega de una copia vieja o un enlace armado a mano): queda una visita, con la pausa que el día ya usaba
  const c2 = SHR.cleanTripCore({ trip: TRIP3(), assign: [{ id: 'louvre', day: 1, pause: { m: 45 } }, { id: 'louvre', day: 1 }] });
  t(c2.assign.length === 1 && mismo(c2.assign[0].pause, { m: 45 }), 'D1: de una visita repetida queda una, con su pausa', c2.assign);
});

await safe('D2-D3', async () => {
  const st = { ...freshState(), onboarded: true, trip: TRIP3(),
    assign: [{ uid: 'a1', id: 'louvre', day: 1, pause: { m: 30, n: 'Café' } }, { uid: 'a2', id: 'garnier', day: 1, outside: true, pause: { m: 45 } }, { uid: 'a3', id: 'eiffel', day: 1 }] };
  const core = SHR.publicCore(st, 'Viaje', false);
  const shown = [{ date: '2027-03-10', city: 'paris', stops: [
    { id: 'louvre', fromM: 600, toM: 780, pause: { m: 30, n: 'Café' } },
    { id: 'garnier', fromM: 830, toM: 850, outside: true, pause: { m: 45 } },
    { id: 'eiffel', fromM: 920, toM: 1040 }] }];
  const pl = SHR.toPayload(core, shown);
  t(mismo(pl.days[0].stops[2], ['eiffel', 920, 1040]), 'D2: una parada sin pausa va en el enlace igual que antes (tres datos)', pl.days[0].stops[2]);
  t(mismo(pl.days[0].stops[0], ['louvre', 600, 780, 0, 30, 'Café']), 'D2: con pausa lleva los minutos y el nombre', pl.days[0].stops[0]);
  t(mismo(pl.days[0].stops[1], ['garnier', 830, 850, 1, 45]), 'D2: «por fuera» y con pausa sin nombre: la marca y los minutos', pl.days[0].stops[1]);
  const r = await SHR.makeLink(core, shown);
  t(r.ok === true, 'D2: el enlace con pausas se arma y pasa su comprobación', r.ok ? 'ok' : r);
  if (!r.ok) return;
  const back = await SHR.decodeLink(r.url.slice(r.url.indexOf('#')));
  t(typeof back === 'object' && mismo(back.core.assign.find(a => a.id === 'louvre').pause, { m: 30, n: 'Café' }) && mismo(back.core.assign.find(a => a.id === 'garnier').pause, { m: 45 }), 'D2: quien abre el enlace recibe las pausas en el viaje', typeof back === 'object' ? back.core.assign : back);
  t(mismo(back.shown[0].stops[0].pause, { m: 30, n: 'Café' }), 'D2: la vista previa trae la pausa con su nombre', back.shown[0].stops[0]);
  t(back.shown[0].stops[1].outside === true && mismo(back.shown[0].stops[1].pause, { m: 45 }), 'D2: una parada «por fuera» con pausa conserva las dos cosas', back.shown[0].stops[1]);
  t(!('pause' in back.shown[0].stops[2]) && !('pause' in back.core.assign.find(a => a.id === 'eiffel')), 'D2: lo que no tiene pausa no trae pausa', back.shown[0].stops[2]);
  // D3: un enlace armado a mano
  const abrir = async cambio => { const p = JSON.parse(JSON.stringify(pl)); cambio(p); const u = await SHR.encodeLink(p); return SHR.decodeLink(u.slice(u.indexOf('#'))); };
  const h1 = await abrir(p => { p.days[0].stops[0] = ['louvre', 600, 780, 0, 999, '<b>x']; });
  t(typeof h1 === 'object' && !('pause' in h1.shown[0].stops[0]), 'D3: una duración que no se puede elegir (999) no se muestra como pausa', typeof h1 === 'object' ? h1.shown[0].stops[0] : h1);
  const h2 = await abrir(p => { p.days[0].stops[0] = ['louvre', 600, 780, 0, 30, '<b>x</b>']; });
  t(mismo(h2.shown[0].stops[0].pause, { m: 30, n: '<b>x</b>' }), 'D3: el nombre llega como texto, tal cual (lo escapa la pantalla)', h2.shown[0].stops[0]);
  const h3 = await abrir(p => { p.days[0].stops[0] = ['louvre', 600, 780, 0, '30']; p.days[0].stops[1] = ['garnier', 830, 850, 1, 45, 7]; });
  t(!('pause' in h3.shown[0].stops[0]) && mismo(h3.shown[0].stops[1].pause, { m: 45 }), 'D3: minutos que no son un número no valen; un nombre que no es texto se ignora', h3.shown[0].stops.slice(0, 2));
  const h4 = await abrir(p => { p.assign[0].pause = { m: 30, n: 'x'.repeat(500), otra: { a: 1 } }; p.assign[1].pause = { m: 9999 }; });
  t(mismo(h4.core.assign[0].pause, { m: 30, n: 'x'.repeat(30) }) && !('pause' in h4.core.assign[1]), 'D3: en el viaje, un nombre larguísimo se recorta a 30 y una duración imposible se descarta', h4.core.assign.slice(0, 2));
});

await safe('D4-D5', () => {
  const dia1 = { label: 'Día 2', city: 'París', dateTxt: 'mié 10 mar', hotel: null, free: false, cut: 'Pausa de 12:00 a 16:00', transfers: [], stops: [
    { name: 'Louvre', from: '10:00', to: '12:00', pause: { from: '12:00', to: '12:30', label: 'Pausa · Tomar un café' } },
    { name: 'Orsay', from: '12:55', to: '15:25', outside: true, pause: { from: '15:25', to: '16:25', label: 'Pausa' } },
    { name: 'Torre Eiffel', from: '16:50', to: '18:50' }] };
  const m = { title: 'Viaje', sub: 'marzo', days: [dia1, { label: 'Día 3', city: 'París', dateTxt: '', hotel: null, free: false, transfers: [], stops: [{ name: 'Arco', from: '10:00', to: '11:00' }] }] };
  const L = SHR.modelToText(m).split('\n'), i = L.indexOf('• 10:00–12:00  Louvre');
  t(i > 0 && L[i + 1] === '• 12:00–12:30  Pausa · Tomar un café' && L[i + 2] === '• 12:55–15:25  Orsay (por fuera)', 'D4: el texto pone la pausa en su renglón, entre los dos lugares', L.slice(i, i + 3));
  t(L[i + 3] === '• 15:25–16:25  Pausa' && L[i + 4] === '• 16:50–18:50  Torre Eiffel', 'D4: una pausa sin nombre dice «Pausa»', L.slice(i + 3, i + 5));
  t(L.includes('Pausa de 12:00 a 16:00') && L.indexOf('Pausa de 12:00 a 16:00') < i, 'D4: la pausa por horario de un día va arriba de sus visitas', L);
  const j = L.indexOf('Día 3 · París');
  t(j > 0 && L[j + 1] === '• 10:00–11:00  Arco' && L.filter(x => /Pausa/.test(x)).length === 3, 'D4: un día sin pausas queda como siempre', L.slice(j, j + 3));
  const B = SHR.modelToBlocks(m), k = B.findIndex(b => b.t === 'li' && b.text === '10:00–12:00  Louvre');
  t(k > 0 && B[k + 1].t === 'li' && B[k + 1].text === '12:00–12:30  Pausa · Tomar un café', 'D5: el PDF pone la pausa en su renglón, después del lugar', B.slice(k, k + 2));
  t(B.some(b => b.t === 'note' && b.text === 'Pausa de 12:00 a 16:00'), 'D5: y la pausa por horario del día, como una nota', B.filter(b => b.t === 'note'));
  t(B.filter(b => /Pausa/.test(b.text || '')).length === 3, 'D5: en el PDF hay tres renglones de pausa, ni uno más', B.filter(b => /Pausa/.test(b.text || '')).map(b => b.text));
});

await safe('D6', () => {
  const raw = { ...freshState(), onboarded: true, trip: TRIP3(),
    assign: [{ uid: 'a1', id: 'louvre', day: 1, pause: { m: 30, n: 'Café' } }, { uid: 'a2', id: 'orsay', day: 1, pause: { m: 1000 } }, { uid: 'a3', id: 'eiffel', day: 9999, pause: { m: 60 } }] };
  const r = BK.restoreTrip(raw, () => 'n' + Math.random().toString(36).slice(2, 8));
  t(!!r && r.state.assign.length === 3, 'D6: la copia se restaura con sus tres visitas', r && r.state.assign.length);
  if (!r) return;
  const q = id => r.state.assign.find(a => a.id === id);
  t(mismo(q('louvre').pause, { m: 30, n: 'Café' }), 'D6: la pausa vuelve igual de una copia de seguridad', q('louvre'));
  t(!('pause' in q('orsay')), 'D6: una duración imposible no se restaura', q('orsay'));
  t(mismo(q('eiffel').pause, { m: 60 }), 'D6: también la de una visita que quedó fuera de las fechas del viaje', q('eiffel'));
  t(!Object.values(r.dropped || {}).some(Boolean), 'D6: nada de esto cuenta como dato perdido', r.dropped);
});

// =====================================================================================================================
// F · la pausa sigue a su lugar (src/lib/pausadia.js y src/lib/entradas.js)
// =====================================================================================================================
await safe('F1', () => {
  if (PD.falta) return;
  const hay = ['takePauses', 'givePauses', 'settlePauses', 'groupPause'].filter(k => typeof PD[k] !== 'function');
  t(!hay.length, 'F: existen takePauses, givePauses, settlePauses y groupPause', hay);
  if (hay.length) return;
  // «Replanificar»: el asistente reemplaza las visitas de un día por otras nuevas. La pausa sigue a su lugar.
  armar(PARIS, ['louvre', 'orsay', 'eiffel']);
  visita('louvre').pause = { m: 30, n: 'Café' }; visita('orsay').pause = { m: 1000 }; visita('eiffel').pause = { m: 60 };
  const pz = PD.takePauses(S.assign.slice());
  t(pz instanceof Map && pz.size === 2 && mismo(pz.get('louvre'), { m: 30, n: 'Café' }) && mismo(pz.get('eiffel'), { m: 60 }) && !pz.has('orsay'), 'F1: de las visitas que se reemplazan se toman las pausas que valen, por lugar', pz instanceof Map ? [...pz] : pz);
  // el armado devuelve: el Louvre otro día, la Torre Eiffel el mismo día, un lugar nuevo y (no debería) el Louvre otra vez
  const nuevas = [{ uid: 'n1', id: 'louvre', day: 2, auto: true }, { uid: 'n2', id: 'eiffel', day: DIA, auto: true }, { uid: 'n3', id: 'arco', day: DIA, auto: true }, { uid: 'n4', id: 'louvre', day: 3, auto: true }];
  S.assign = nuevas.slice();
  const dadas = PD.givePauses(pz, nuevas);
  t(mismo(nuevas[0].pause, { m: 30, n: 'Café' }) && mismo(nuevas[1].pause, { m: 60 }) && !('pause' in nuevas[2]), 'F1: cada lugar que vuelve recibe su pausa, aunque haya cambiado de día; un lugar nuevo, ninguna', nuevas);
  t(!('pause' in nuevas[3]), 'F1: una sola vez por lugar', nuevas[3]);
  t(nuevas[0].pause !== pz.get('louvre'), 'F1: lo que recibe es una copia (no el mismo objeto)');
  t(dadas instanceof Map && dadas.size === 2 && dadas.get(nuevas[0]) === 'louvre' && dadas.get(nuevas[1]) === 'eiffel', 'F1: givePauses dice a qué visitas les dio pausa y de qué lugar era', dadas instanceof Map ? [...dadas].map(([e, id]) => [e.uid, id]) : dadas);
  t(mismo(PD.settlePauses(pz, dadas), []), 'F1: si después nada cambia, no se perdió ninguna', PD.settlePauses(pz, dadas));
  // el repaso del armado cambia la Torre Eiffel por otro lugar parecido (cambia el id de esa misma visita): la pausa era de la Torre
  nuevas[1].id = 'arco';
  const perdidas = PD.settlePauses(pz, dadas);
  t(!('pause' in nuevas[1]) && mismo(perdidas, ['eiffel']), 'F1: si el repaso cambia ese lugar por otro, la pausa se quita y se informa de qué lugar era', [nuevas[1], perdidas]);
  // … y saca el Louvre (esa visita ya no está en el viaje)
  S.assign = S.assign.filter(a => a !== nuevas[0]);
  t(mismo(PD.settlePauses(pz, dadas), ['louvre', 'eiffel']), 'F1: la pausa de una visita que el repaso sacó también se informa', PD.settlePauses(pz, dadas));
  // un lugar que no volvió
  armar(PARIS, ['louvre', 'orsay']);
  visita('louvre').pause = { m: 30 };
  const pz2 = PD.takePauses(S.assign.slice()), n2 = [{ uid: 'n1', id: 'orsay', day: DIA }];
  S.assign = n2.slice();
  const d2 = PD.givePauses(pz2, n2);
  t(d2.size === 0 && mismo(PD.settlePauses(pz2, d2), ['louvre']), 'F1: si el lugar no vuelve, su pausa se pierde y se informa', PD.settlePauses(pz2, d2));
  // una visita que sigue en el viaje con ese lugar y su pausa (otro día que no se rearmó): no se informa como perdida
  S.assign = [{ uid: 'k1', id: 'louvre', day: 3, pause: { m: 45 } }, ...n2];
  t(mismo(PD.settlePauses(pz2, d2), []), 'F1: si ese lugar sigue en el viaje con una pausa, no se informa nada', PD.settlePauses(pz2, d2));
  // una visita nueva que ya trae pausa no se pisa
  const pz3 = new Map([['louvre', { m: 30 }]]), n3 = [{ uid: 'n1', id: 'louvre', day: DIA, pause: { m: 90 } }];
  S.assign = n3.slice();
  t(PD.givePauses(pz3, n3).size === 0 && mismo(n3[0].pause, { m: 90 }), 'F1: una visita que ya trae su pausa no se pisa', n3[0]);
  t(PD.takePauses([]).size === 0 && PD.givePauses(new Map(), []).size === 0 && mismo(PD.settlePauses(new Map(), new Map()), []), 'F1: sin pausas no hace nada');
});

await safe('F2', () => {
  if (PD.falta || typeof PD.groupPause !== 'function') return;
  // un lugar repetido el mismo día (solo pasa con una copia o un enlace viejos): la pausa de ese lugar es la de la última visita del grupo que tenga una
  armar(PARIS, ['louvre', 'louvre', 'orsay']);
  S.assign[0].pause = { m: 30, n: 'Café' };
  t(mismo(PD.groupPause(DIA, 'louvre'), { m: 30, n: 'Café' }), 'F2: la pausa de un lugar repetido es la de la visita que la tenga', PD.groupPause(DIA, 'louvre'));
  S.assign[1].pause = { m: 45 };
  t(mismo(PD.groupPause(DIA, 'louvre'), { m: 45 }) && opt.makeCtx(S, DIA).pause.louvre === 45, 'F2: con dos, la última: la misma que usa el armado', [PD.groupPause(DIA, 'louvre'), opt.makeCtx(S, DIA).pause]);
  const filas = PD.dayPauses(DIA);
  t(filas.length === 1 && filas[0].id === 'louvre' && filas[0].m === 45 && !('n' in filas[0]), 'F2: y el día la muestra una sola vez, con esos datos', filas);
  S.assign[1].pause = { m: 7 };
  t(mismo(PD.groupPause(DIA, 'louvre'), { m: 30, n: 'Café' }), 'F2: una que no vale no cuenta', PD.groupPause(DIA, 'louvre'));
  t(PD.groupPause(DIA, 'orsay') === null && PD.groupPause(DIA, 'nada') === null && PD.groupPause(2, 'louvre') === null, 'F2: sin pausa, nada', [PD.groupPause(DIA, 'orsay'), PD.groupPause(2, 'louvre')]);
});

await safe('F3', async () => {
  const EN = await import('../../src/lib/entradas.js');
  armar(PARIS, ['louvre', 'orsay']);
  visita('louvre').pause = { m: 30, n: 'Café' }; visita('louvre').outside = true;
  // se compra una entrada del Louvre para el día siguiente: la visita pasa al día de la entrada. La pausa va con ella; «por fuera» no (con entrada se entra)
  S.tickets = [{ id: 't1', placeId: 'louvre', date: '2027-03-11', time: '10:00' }];
  const r = EN.placeTicket('louvre', 2, { move: true }), v = S.assign.filter(a => a.id === 'louvre');
  t(r.moved === DIA && v.length === 1 && v[0].day === 2 && mismo(v[0].pause, { m: 30, n: 'Café' }) && !v[0].outside, 'F3: al comprar una entrada para otro día, la visita pasa a ese día con su pausa', [r, v]);
  // si el lugar ya estaba ese día, no se toca
  armar(PARIS, ['louvre', 'orsay']);
  visita('louvre').pause = { m: 45 };
  S.tickets = [{ id: 't1', placeId: 'louvre', date: '2027-03-10', time: '10:00' }];
  EN.placeTicket('louvre', DIA, { move: true });
  t(mismo(visita('louvre').pause, { m: 45 }), 'F3: una entrada para el mismo día deja la pausa donde estaba', visita('louvre'));
});

// =====================================================================================================================
// G · los textos del aviso y lo que se pierde por varias pausas juntas
// =====================================================================================================================
const EST = await import('../../src/lib/estado.js');
await safe('G1', () => {
  const hay = ['lostShort', 'lostLong', 'jointLost'].filter(k => typeof PD[k] !== 'function');
  t(!hay.length, 'G: existen lostShort, lostLong y jointLost', hay);
  if (hay.length) return;
  armar(PARIS, ['louvre']);
  // un lugar de París por cada estado del horario: lo estimado no se presenta como confirmado (regla de datos del proyecto)
  const de = estado => Object.values(BY_ID).find(it => it.city === 'paris' && !it.parent && it.close && EST.hoursState(it) === estado);
  const marca = { confirmado: '', estimado: ' (estimado)', sinDato: ' (sin confirmar)', manual: ' (aprox.)' };
  for (const [estado, m] of Object.entries(marca)) {
    const it = de(estado);
    t(!!it, `G1: hay un lugar de París con horario «${estado}»`);
    if (!it) continue;
    const l = { key: it.id + '|late', rootId: it.id, kind: 'late', step: { it, id: it.id, start: 18 * 60 + 30, end: 19 * 60 + 45 } };
    t(PD.lostLong(l, 240) === `Con una pausa de 4 h, la visita a «${it.name}» sería de 18:30 a 19:45 y cierra a las ${it.close}${m}.`,
      `G1: el aviso dice a qué hora cierra y, si el horario es «${estado}», lo marca${m ? ' con «' + m.trim() + '»' : ' sin agregado'}`, PD.lostLong(l, 240));
  }
  const A = BY_ID.garnier, B = BY_ID.orsay, C = BY_ID.louvre;
  const late = it => ({ key: it.id + '|late', rootId: it.id, kind: 'late', step: { it, id: it.id, start: 600, end: 660 } });
  const tarde = it => ({ key: it.id + '|tarde', rootId: it.id, kind: 'tarde', step: { it, id: it.id, fixed: 11 * 60, arrive: 11 * 60 + 20, late: true } });
  t(PD.lostLong(tarde(A), 45) === `Con una pausa de 45 min no llegás a «${A.name}» a las 11:00: llegarías a las 11:20.`, 'G1: a una hora fija, el aviso dice la hora y a qué hora se llegaría', PD.lostLong(tarde(A), 45));
  // un tramo de un paseo: el nombre y el cierre son los del paseo, que es lo que está en el itinerario
  const tramo = Object.values(BY_ID).find(it => it.parent && BY_ID[it.parent]);
  if (tramo) { const raiz = BY_ID[tramo.parent], l = { key: raiz.id + '|tarde', rootId: raiz.id, kind: 'tarde', step: { it: tramo, id: tramo.id, fixed: 600, arrive: 615, late: true } };
    t(PD.lostLong(l, 15).includes(`«${raiz.name}»`), 'G1: de un paseo en tramos se nombra el paseo, no el tramo', PD.lostLong(l, 15)); }
  // el aviso corto (la fila del día)
  t(PD.lostShort([late(A)]) === `Con esta pausa no entra «${A.name}».`, 'G1: corto, un lugar que ya cerró', PD.lostShort([late(A)]));
  t(PD.lostShort([late(A), late(B)]) === `Con esta pausa no entran «${A.name}» y «${B.name}».`, 'G1: corto, dos lugares', PD.lostShort([late(A), late(B)]));
  t(PD.lostShort([late(A), late(B), late(C)]) === `Con esta pausa no entran «${A.name}», «${B.name}» y «${C.name}».`, 'G1: corto, tres lugares', PD.lostShort([late(A), late(B), late(C)]));
  t(PD.lostShort([tarde(A)]) === `Con esta pausa no llegás a tiempo a «${A.name}».`, 'G1: corto, una hora fija', PD.lostShort([tarde(A)]));
  t(PD.lostShort([tarde(A), late(B)]) === `Con esta pausa no entran en su horario «${A.name}» y «${B.name}».`, 'G1: corto, una hora fija y un cierre', PD.lostShort([tarde(A), late(B)]));
  // el mismo aviso cuando es por varias pausas juntas (lo dice el día, no una fila)
  t(PD.lostShort([late(A)], true) === `Con las pausas de este día no entra «${A.name}».`, 'G1: corto, por varias pausas juntas', PD.lostShort([late(A)], true));
  t(PD.lostShort([tarde(A), tarde(B)], true) === `Con las pausas de este día no llegás a tiempo a «${A.name}» y «${B.name}».`, 'G1: corto, varias pausas y horas fijas', PD.lostShort([tarde(A), tarde(B)], true));
});

await safe('G2', () => {
  if (typeof PD.jointLost !== 'function') return;
  // El Louvre a las 09:30, el Palacio Real y la Ópera (cierra a las 17:00). Con 4 horas de pausa después del Palacio Real la Ópera no entra;
  // con 4 horas después del Louvre, tampoco. Con las dos, ninguna la «explica» sola: sacando una, la otra la sigue haciendo perder.
  const ids = ['louvre', 'wd-Q329948', 'garnier'];
  const base = () => { armar(PARIS, ids); visita('louvre').time = '09:30'; };
  const claves = l => l.map(x => x.key).sort();
  base();
  t(PD.lostOf(dia(ids).sim).length === 0 && mismo(PD.jointLost(DIA, PD.dayPauses(DIA)), []), 'G2: sin pausas no se pierde nada', claves(PD.lostOf(dia(ids).sim)));
  base(); visita('wd-Q329948').pause = { m: 240 };
  let rows = PD.dayPauses(DIA);
  t(rows.length === 1 && rows[0].lost.some(l => l.rootId === 'garnier'), 'G2: con una sola pausa, lo que se pierde lo dice su fila', rows.map(x => [x.id, claves(x.lost)]));
  t(mismo(PD.jointLost(DIA, rows), []), 'G2: … y el día no agrega nada', claves(PD.jointLost(DIA, rows)));
  base(); visita('louvre').pause = { m: 240 }; visita('wd-Q329948').pause = { m: 240, n: 'Almuerzo' };
  const antes = foto();
  rows = PD.dayPauses(DIA);
  const hoy = PD.lostOf(dia(ids).sim, DIA), dichas = new Set(rows.flatMap(x => x.lost.map(l => l.key)));
  t(hoy.some(l => l.rootId === 'garnier') && !dichas.has(DIA + ':garnier|late'), 'G2: con dos pausas de 4 horas la Ópera se pierde y ninguna fila lo dice (cada una, sola, ya la hace perder)', [claves(hoy), [...dichas]]);
  const j = PD.jointLost(DIA, rows);
  t(j.some(l => l.rootId === 'garnier' && l.kind === 'late' && l.step), 'G2: el día lo dice: la Ópera se pierde por las pausas en conjunto', claves(j));
  t(j.every(l => !dichas.has(l.key)), 'G2: lo que ya dice una fila no se repite', [claves(j), [...dichas]]);
  t(foto() === antes, 'G2: mirar eso no cambia el viaje');
  // lo que ya se perdía sin ninguna pausa no es culpa de las pausas. (La revisión del 25/12/2026 mostró que esta comprobación pasaba aunque el código
  // no comparara nada: con la Ópera a hora fijada, sin pausas «terminaba después del cierre» y con pausas «se llegaba tarde», que son dos avisos
  // distintos. Ahora la Ópera va con «no antes de las 16:30»: termina después del cierre con pausas y sin ellas, el mismo aviso las dos veces.)
  base(); visita('garnier').after = '16:30'; visita('louvre').pause = { m: 240 }; visita('wd-Q329948').pause = { m: 240 };
  const sinP = (() => { const v = S.assign.map(a => a.pause); S.assign.forEach(a => { delete a.pause; }); const r = claves(PD.lostOf(dia(ids).sim, DIA)); S.assign.forEach((a, i) => { if (v[i]) a.pause = v[i]; }); return r; })();
  rows = PD.dayPauses(DIA);
  const conP = claves(PD.lostOf(fit.evalDay(DIA).sim, DIA));
  t(mismo(sinP, [DIA + ':garnier|late']) && conP.includes(DIA + ':garnier|late'), 'G2: (armado) la Ópera «no antes de las 16:30» termina después del cierre con pausas y sin ellas', [sinP, conP]);
  t(rows.filter(x => x.active).length === 2 && rows.every(x => !x.lost.some(l => l.rootId === 'garnier')), 'G2: (armado) hay dos pausas que cuentan y ninguna fila carga con la Ópera', rows.map(x => [x.id, x.active, claves(x.lost)]));
  t(!PD.jointLost(DIA, rows).some(l => l.rootId === 'garnier'), 'G2: lo que se pierde igual sin ninguna pausa no se le achaca a las pausas', [sinP, claves(PD.jointLost(DIA, rows))]);
  // … pero llegar tarde a una hora fijada sí es algo nuevo, aunque esa visita ya terminara después del cierre: a una entrada no se llega tarde sin enterarse
  base(); visita('garnier').time = '16:30'; visita('louvre').pause = { m: 240 }; visita('wd-Q329948').pause = { m: 240 };
  rows = PD.dayPauses(DIA);
  const jt = PD.jointLost(DIA, rows);
  t(jt.some(l => l.rootId === 'garnier' && l.kind === 'tarde'), 'G2: si por las pausas se llega tarde a una hora fijada, el día lo dice (aunque esa visita ya terminara después del cierre)', [claves(jt), rows.map(x => claves(x.lost))]);
  // acortando una, la otra pasa a explicarlo sola: su fila lo dice y el día ya no
  base(); visita('louvre').pause = { m: 15 }; visita('wd-Q329948').pause = { m: 240 };
  rows = PD.dayPauses(DIA);
  const fila = rows.find(x => x.id === 'wd-Q329948');
  t(fila && fila.lost.some(l => l.rootId === 'garnier') && !PD.jointLost(DIA, rows).some(l => l.rootId === 'garnier'), 'G2: si una sola pausa lo explica, lo dice su fila y no el día', [rows.map(x => [x.id, claves(x.lost)]), claves(PD.jointLost(DIA, rows))]);
});

// =====================================================================================================================
// H · lo que encontró la revisión independiente (25/12/2026)
//   H1 · un día de cambio de ciudad son dos jornadas: la pausa de la primera también corre la segunda (sin traslado cargado, Roma empieza cuando termina París)
//   H2 · el repaso final del asistente no ve las pausas. Franco eligió (25/12/2026): «dejarlo así. Sale el aviso y vos decidís si sacás un lugar o acortás una pausa»
//   H3 · compartir un día con un paseo en tramos y un lugar en su camino: ninguna pausa se pierde ni cambia de hora
// =====================================================================================================================
const DOS_CIUDADES = () => ({ trip: { city: 'paris', days: 0, start: '2027-03-09', legs: [{ id: 'A', city: 'paris', start: '2027-03-09', end: '2027-03-10', hotel: null }, { id: 'B', city: 'roma', start: '2027-03-10', end: '2027-03-12', hotel: null }] } });
const cambio = (roma, extra = {}) => { reset({ ...DOS_CIUDADES(), ...extra }); trip.syncTrip(); S.assign = [...['arco', 'chaillot', 'eiffel'].map((id, i) => ({ uid: 'p' + i, id, day: 1 })), ...roma.map((id, i) => ({ uid: 'r' + i, id, day: 2 }))]; };
const en = (id, d) => S.assign.find(a => a.id === id && a.day === d);
const COL = 'r-coliseo', PAN = 'r-panteon';

await safe('H1', () => {
  for (const [caso, extra] of [['sin traslado cargado', {}], ['con el traslado omitido', { transfers: { 'A>B': { skip: true } } }]]) {
    cambio([COL], extra);
    const J = trip.journeys();
    t(J.length > 2 && J[1].date === J[2].date && J[1].city === 'paris' && J[2].city === 'roma', `H1 (${caso}): el 10/3 son dos jornadas, París y después Roma`, J.map(j => [j.k, j.date, j.city]));
    const A = fit.evalAll(), primero = A[1].order[0], col0 = A[2].sim.steps.find(x => x.id === COL);
    t(!!col0 && !col0.lateClose && col0.start >= A[1].sim.end && PD.lostOf(A[1].sim).length + PD.lostOf(A[2].sim).length === 0, `H1 (${caso}): sin pausa todo entra; el Coliseo va después de lo de París`, [mm(A[1].sim.end), col0 && mm(col0.start)]);
    const antes = foto(), r = PD.pauseTrial(1, primero, 240);
    t(!!r && r.lost.length === 1 && r.lost[0].rootId === COL && r.lost[0].kind === 'late' && r.lost[0].day === 2, `H1 (${caso}): 4 horas de pausa en París hacen perder el Coliseo, que está en la jornada siguiente del mismo día`, r && r.lost.map(x => [x.day, x.rootId, x.kind]));
    t(!!r && r.active === true && r.best >= 15 && r.best < 240 && r.best % 15 === 0, `H1 (${caso}): y se recomienda una pausa más corta`, r && [r.active, r.best]);
    const rb = PD.pauseTrial(1, primero, r.best || 15), rm = PD.pauseTrial(1, primero, (r.best || 0) + 15);
    t(r.best > 0 && rb.lost.length === 0 && rm.lost.some(x => x.rootId === COL), `H1 (${caso}): la recomendada es la más larga con la que el Coliseo entra`, [r.best, rb.lost.length, rm.lost.length]);
    const fuera = PD.pauseTrial(1, primero, 240, [COL]);
    t(!!fuera && fuera.active && fuera.lost.length === 0, `H1 (${caso}): probando el Coliseo «solo por fuera» (está en la otra jornada), ya no se pierde`, fuera && fuera.lost.map(x => x.key));
    const conDia = PD.pauseTrial(1, primero, 240, [{ id: COL, day: 2 }]), otroDia = PD.pauseTrial(1, primero, 240, [{ id: COL, day: 1 }]), lejos = PD.pauseTrial(1, primero, 240, [{ id: COL, day: 3 }]);
    t(!!conDia && conDia.active && conDia.lost.length === 0, `H1 (${caso}): lo mismo diciendo en qué jornada está (como lo pide la pantalla)`, conDia && conDia.lost.map(x => x.key));
    t(otroDia.lost.length === 1 && lejos.lost.length === 1 && !en(COL, 2).outside, `H1 (${caso}): y si se dice una jornada donde no está, no se marca nada`, [otroDia.lost.length, lejos.lost.length, en(COL, 2).outside]);
    t(foto() === antes, `H1 (${caso}): probar no cambia el viaje`);
    en(primero, 1).pause = { m: 240 };
    const B = fit.evalAll(), filas = PD.dayPauses(1, B[1]), col = B[2].sim.steps.find(x => x.id === COL), l0 = filas[0] && filas[0].lost[0];
    t(filas.length === 1 && filas[0].active && filas[0].lost.length === 1 && l0.rootId === COL && l0.day === 2 && filas[0].best === r.best, `H1 (${caso}): la fila de la pausa, en París, avisa que se pierde el Coliseo`, filas.map(x => [x.id, x.active, x.best, x.lost.map(l => l.key)]));
    const it = BY_ID[COL], suf = EST.hoursSuffix(it);
    t(!!l0 && PD.lostLong(l0, 240) === `Con una pausa de 4 h, la visita a «${it.name}» sería de ${mm(col.start)} a ${mm(col.end)} y cierra a las ${it.close}${suf ? ' ' + suf : ''}.`, `H1 (${caso}): y el aviso da las horas del Coliseo con esa pausa`, l0 && PD.lostLong(l0, 240));
    t(mismo(PD.jointLost(1, filas, B[1]), []) && mismo(PD.dayPauses(2, B[2]), []), `H1 (${caso}): con una sola pausa el día no agrega nada, y Roma no tiene pausas`, [PD.jointLost(1, filas, B[1]).map(l => l.key), PD.dayPauses(2, B[2])]);
  }
});

await safe('H1-conjunto', () => {
  // A · dos pausas de 4 horas en París. Cada una, sola, ya hace perder el Coliseo: ninguna fila lo explica y lo tiene que decir el día de París.
  cambio([COL]);
  const o = fit.evalAll()[1].order;
  en(o[0], 1).pause = { m: 240 }; en(o[1], 1).pause = { m: 240 };
  let E = fit.evalAll(), filas = PD.dayPauses(1, E[1]);
  t(filas.length === 2 && filas.every(x => x.active && !x.lost.some(l => l.rootId === COL)), 'H1: con dos pausas de 4 horas en París, ninguna fila carga sola con el Coliseo', filas.map(x => [x.id, x.active, x.lost.map(l => l.key)]));
  const jA = PD.jointLost(1, filas, E[1]);
  t(jA.some(l => l.rootId === COL && l.day === 2 && l.kind === 'late'), 'H1: … y el día de París dice que por las pausas en conjunto se pierde el Coliseo', jA.map(l => l.key));
  t(PD.lostShort(jA.filter(l => l.rootId === COL), true) === `Con las pausas de este día no entra «${BY_ID[COL].name}».`, 'H1: con el texto de siempre', PD.lostShort(jA.filter(l => l.rootId === COL), true));
  // B · Roma con dos lugares y una pausa propia: sus horas salen de la jornada de Roma, que arranca cuando termina París (con su pausa)
  cambio([COL, PAN]);
  en(fit.evalAll()[1].order[0], 1).pause = { m: 60 };
  const r1 = fit.evalAll()[2].order[0];
  en(r1, 2).pause = { m: 45, n: 'Helado' };
  const antes = foto();
  E = fit.evalAll();
  const fR = PD.dayPauses(2, E[2]), paso = E[2].sim.steps.find(x => x.pause > 0);
  t(E[2].order[0] === r1 && fR.length === 1 && fR[0].active && fR[0].id === r1 && !!paso && fR[0].from === paso.end && fR[0].to === paso.end + 45 && paso.start >= E[1].sim.end, 'H1: una pausa en Roma, el mismo día que París: su fila da las horas de la jornada de Roma, que empieza cuando termina París', [E[2].order, fR.map(x => [x.id, x.active, mm(x.from || 0), mm(x.to || 0)]), mm(E[1].sim.end)]);
  t(foto() === antes, 'H1: mirar eso no cambia el viaje');
});

await safe('H2', () => {
  t(typeof PD.repairWithPauses === 'function', 'H2: existe repairWithPauses (el repaso del asistente, sin pausas, y después las pausas vuelven a su lugar)');
  if (typeof PD.repairWithPauses !== 'function') return;
  const UNO = () => ({ trip: { city: 'paris', days: 0, start: '2027-03-10', legs: [{ id: 'L', city: 'paris', start: '2027-03-10', end: '2027-03-10', hotel: null }] } });
  const nuevas = ids => ids.map((id, i) => ({ uid: 'n' + i, id, day: 0, auto: true }));
  const repaso = fresh => () => fit.repairDays({ days: [0], made: fresh, must: new Set(), spare: {}, capOf: {}, slack: true, pace: 'normal' });
  const TRES = ['louvre', 'orsay', 'garnier'], estan = ids => ids.every(id => S.assign.some(a => a.id === id && a.day === 0)) && S.assign.length === ids.length;
  // «Replanificar»: el asistente armó la Ópera, el Louvre y Orsay (los tres opcionales) y el primero del día tenía una pausa de 4 horas
  reset(UNO()); trip.syncTrip();
  let fresh = nuevas(TRES); S.assign = [...fresh];
  const primero = fit.evalDay(0).order[0];
  let r = PD.repairWithPauses(new Map([[primero, { m: 240, n: 'Almuerzo' }]]), fresh, repaso(fresh), [0]);
  t(estan(TRES) && r.fit.notes.length === 0, 'H2: «Replanificar»: el repaso no saca ni cambia un lugar por culpa de una pausa', [S.assign.map(a => a.id), r.fit.notes]);
  t(mismo(en(primero, 0).pause, { m: 240, n: 'Almuerzo' }) && S.assign.filter(a => a.pause).length === 1 && mismo(r.sinPausa, []), 'H2: … y la pausa vuelve a su lugar', [S.assign.map(a => [a.id, a.pause]), r.sinPausa]);
  let filas = PD.dayPauses(0);
  t(filas.length === 1 && filas[0].active && filas[0].lost.length >= 1, 'H2: la pausa cuenta y su fila avisa lo que se pierde: decide la persona', filas.map(x => [x.id, x.active, x.lost.map(l => l.key)]));
  t(r.porPausas.length === filas[0].lost.length && r.porPausas.every(x => x.day === 0 && filas[0].lost.some(l => l.rootId === x.id)), 'H2: el asistente recibe qué visitas no entran por las pausas, para avisarlo al terminar', r.porPausas);
  // «Completar»: la Ópera ya estaba, con su pausa; el asistente sumó el Louvre y Orsay
  reset(UNO()); trip.syncTrip();
  const mia = { uid: 'k0', id: 'garnier', day: 0, pause: { m: 240, n: 'Almuerzo' } };
  fresh = nuevas(['louvre', 'orsay']); S.assign = [mia, ...fresh];
  let visto = 'no corrió';
  r = PD.repairWithPauses(new Map(), fresh, () => { visto = S.assign.filter(a => a.pause !== undefined).length; return repaso(fresh)(); }, [0]);
  t(visto === 0, 'H2: «Completar»: mientras repasa, el asistente no ve ninguna pausa (tampoco la de una visita que ya tenías)', visto);
  t(estan(TRES) && r.fit.notes.length === 0 && mismo(mia.pause, { m: 240, n: 'Almuerzo' }), 'H2: … no saca lo que agregó y tu pausa queda como estaba', [S.assign.map(a => [a.id, a.pause]), r.fit.notes]);
  t(r.porPausas.length >= 1 && r.porPausas.every(x => x.day === 0 && ['louvre', 'orsay'].includes(x.id)), 'H2: … y avisa lo que no entra por esa pausa', r.porPausas);
  // el repaso sigue haciendo lo de siempre con lo que no entra aunque no haya pausas: con el Museo Rodin, el día no da
  reset(UNO()); trip.syncTrip();
  fresh = nuevas([...TRES, 'rodin']); S.assign = [...fresh];
  const sinPz = repaso(fresh)(), quedo = S.assign.map(a => a.id).sort().join();
  reset(UNO()); trip.syncTrip();
  fresh = nuevas([...TRES, 'rodin']); S.assign = [...fresh];
  const PZ4 = { garnier: 30, rodin: 45, louvre: 15, orsay: 60 };   // los cuatro tenían pausa
  r = PD.repairWithPauses(new Map(Object.entries(PZ4).map(([id, m]) => [id, { m }])), fresh, repaso(fresh), [0]);
  t(sinPz.removed.length === 1 && mismo(r.fit.notes, sinPz.notes) && S.assign.map(a => a.id).sort().join() === quedo, 'H2: lo que no entra sin pausas se sigue arreglando igual que antes (acá, saca un museo)', [sinPz.notes, r.fit.notes, quedo]);
  const ido = sinPz.removed[0] && sinPz.removed[0].id;   // (revisión, ronda 2) vale saque el museo que saque: antes solo se miraba si era el Rodin
  t(!!PZ4[ido] && mismo(r.sinPausa, [ido]) && !S.assign.some(a => a.id === ido) && Object.keys(PZ4).filter(id => id !== ido).every(id => mismo(en(id, 0).pause, { m: PZ4[id] })),
    'H2: la pausa del lugar que el repaso sacó se va con él (y se informa); las de los que quedaron, quedan', [ido, r.sinPausa, S.assign.map(a => [a.id, a.pause])]);
  // día de cambio de ciudad: se vuelve a armar solo Roma (jornada 2); la pausa está en París (jornada 1, el mismo día), que no se tocó
  cambio([COL]);
  const pri = fit.evalAll()[1].order[0], roma = en(COL, 2);
  en(pri, 1).pause = { m: 240 }; roma.auto = true;
  r = PD.repairWithPauses(new Map(), [roma], () => ({ notes: [], removed: [] }), [2]);
  t(mismo(r.porPausas, [{ id: COL, day: 2 }]), 'H2: si se arma solo la segunda ciudad de un día de cambio, también se avisa lo que no entra por una pausa de la primera', r.porPausas);
  t(mismo(PD.chainDays(1), [1, 2]) && mismo(PD.chainDays(2), [2]) && mismo(PD.chainDays(0), [0]) && mismo(PD.chainDays(99), [99]), 'H2: (ayuda) chainDays da la jornada y las que le siguen ese mismo día; una jornada que no existe queda sola', [PD.chainDays(1), PD.chainDays(2), PD.chainDays(0), PD.chainDays(99)]);
  // si el repaso falla, las pausas no quedan escondidas
  reset(UNO()); trip.syncTrip();
  S.assign = [{ uid: 'k0', id: 'garnier', day: 0, pause: { m: 60 } }, { uid: 'k1', id: 'louvre', day: 0 }];
  let cayo = '';
  try { PD.repairWithPauses(new Map(), [], () => { throw new Error('se rompió'); }, [0]); } catch (e) { cayo = e.message; }
  t(cayo === 'se rompió' && mismo(en('garnier', 0).pause, { m: 60 }), 'H2: si el repaso falla, el error sigue su camino y las pausas quedan como estaban', [cayo, en('garnier', 0).pause]);
});

await safe('H3', async () => {
  t(typeof SHR.shareStops === 'function', 'H3: existe shareStops (las paradas de un día, como se comparten)');
  if (typeof SHR.shareStops !== 'function') return;
  // Orillas del Sena con el Puente Alejandro III en su camino: tramo del paseo, puente, tramo que sigue, y después las Catacumbas
  const ids = ['w-sena', 'madeleine', 'alexandre', 'catacumbas'];
  const modelo = () => { const ev = fit.evalDay(DIA); return { ev, stops: SHR.shareStops(ev.sim.steps, new Map(PD.dayPauses(DIA, ev).filter(x => x.active).map(x => [x.i, x]))) }; };
  const hhmm = x => hm0(x), enOrden = L => L.every((x, i) => i === 0 || hhmm(x.slice(2, 7)) >= hhmm(L[i - 1].slice(2, 7)));
  const texto = stops => SHR.modelToText({ title: 't', sub: 's', days: [{ label: 'Día 2', city: 'París', stops, transfers: [] }] }).split('\n').filter(x => x.startsWith('• '));
  armar(PARIS, ids);
  const st = fit.evalDay(DIA).sim.steps, iP = st.findIndex(x => x.id === 'alexandre');
  const forma = iP > 0 && iP < st.length - 2 && st[iP - 1].it.parent === 'w-sena' && st[iP + 1].it.parent === 'w-sena' && !st[iP + 1].it.first;
  t(forma, 'H3: (armado) el puente queda en el camino del paseo y después hay otro lugar', st.map(x => x.id));
  if (!forma) return;
  // sin pausas, como siempre: el tramo que sigue no es una parada nueva, estira la hora de fin de la anterior
  const m0 = modelo().stops, p0 = m0.find(x => x.id === 'alexandre');
  t(m0.length === st.length - 1 && p0.fromM === Math.round(st[iP].start) && p0.toM === Math.round(st[iP + 1].end) && m0.every(x => !x.pause), 'H3: sin pausas, las paradas quedan como en la v58.51', m0.map(x => [x.id, x.from, x.to]));
  // las dos pausas: «Café» después del puente y «Siesta» después del paseo
  visita('alexandre').pause = { m: 30, n: 'Café' }; visita('w-sena').pause = { m: 60, n: 'Siesta' };
  let { ev, stops } = modelo();
  let pasos = ev.sim.steps, pte = pasos.find(x => x.id === 'alexandre'), sigue = pasos[pasos.indexOf(pte) + 1], con = stops.filter(x => x.pause);
  t(con.length === 2 && con[0].id === 'alexandre' && con[0].pause.label === 'Pausa · Café' && con[1].id === 'w-sena' && con[1].pause.label === 'Pausa · Siesta', 'H3: compartir lleva las dos pausas, cada una después de lo suyo', stops.map(x => [x.id, x.from, x.to, x.pause && x.pause.label]));
  t(con.length === 2 && con[0].toM === Math.round(pte.end) && con[0].pause.from === mm(pte.end) && con[0].pause.to === mm(pte.end + 30) && con[0].pause.m === 30 && con[0].pause.n === 'Café', 'H3: la del puente, a su hora: la parada del puente termina cuando termina el puente', con[0]);
  t(con.length === 2 && con[1].fromM === Math.round(sigue.start) && con[1].toM === Math.round(sigue.end) && con[1].pause.from === mm(sigue.end) && con[1].pause.to === mm(sigue.end + 60), 'H3: el tramo que sigue es una parada más (el paseo, otra vez) y su pausa va después', con[1]);
  t(stops.every(x => !x.pause || mm(x.toM) === x.pause.from), 'H3: toda pausa empieza cuando termina su parada (la vista del enlace la dibuja así)', stops.filter(x => x.pause).map(x => [x.to, x.pause.from]));
  const conTk = SHR.shareStops(ev.sim.steps, new Map(PD.dayPauses(DIA, ev).filter(x => x.active).map(x => [x.i, x])), s => 'e-' + s.id), iA = conTk.findIndex(x => x.id === 'alexandre');
  t(conTk.length === stops.length && conTk[iA].ticket === 'e-alexandre' && conTk[iA + 1].ticket === null && conTk.filter(x => x.ticket).length === conTk.length - 1 && stops.every(x => x.ticket === null),
    'H3: la hora de la entrada de cada parada la da quien comparte (el tramo que sigue de un paseo no tiene una propia)', conTk.map(x => [x.id, x.ticket]));
  let L = texto(stops);
  t(L.filter(x => /Pausa · /.test(x)).length === 2 && enOrden(L), 'H3: en el texto están las dos y los renglones van en orden de hora', L);
  // el enlace: lo que se ve al abrirlo
  const core = SHR.publicCore(S, 'Viaje', false), shown = [{ date: '2027-03-10', city: 'paris', stops }];
  const lk = await SHR.makeLink(core, shown);
  t(lk.ok === true, 'H3: el enlace de ese día se arma y pasa su comprobación', lk.ok ? 'ok' : lk);
  if (lk.ok) {
    const back = await SHR.decodeLink(lk.url.slice(lk.url.indexOf('#'))), bs = typeof back === 'object' ? back.shown[0].stops : [];
    t(bs.length === stops.length && bs.every((x, i) => x.id === stops[i].id && x.fromM === stops[i].fromM && x.toM === stops[i].toM && mismo(x.pause || null, stops[i].pause ? { m: stops[i].pause.m, n: stops[i].pause.n } : null)), 'H3: quien abre el enlace ve las mismas paradas y las mismas pausas', bs.map(x => [x.id, x.fromM, x.toM, x.pause]));
    t(bs.filter(x => x.pause).every((x, i) => mm(x.toM) === con[i].pause.from && mm(x.toM + x.pause.m) === con[i].pause.to), 'H3: … a las mismas horas que en el día', bs.filter(x => x.pause).map(x => [mm(x.toM), mm(x.toM + x.pause.m)]));
  }
  // solo «Café»
  delete visita('w-sena').pause;
  ({ ev, stops } = modelo()); pasos = ev.sim.steps; pte = pasos.find(x => x.id === 'alexandre'); con = stops.filter(x => x.pause); L = texto(stops);
  t(con.length === 1 && con[0].id === 'alexandre' && con[0].toM === Math.round(pte.end) && con[0].pause.from === mm(pte.end) && enOrden(L), 'H3: con una sola pausa, después del puente: el puente termina a su hora y la pausa va a continuación', L);
  // solo «Siesta» (después del paseo): el tramo que sigue estira la parada del puente, como siempre, y la pausa va a continuación
  delete visita('alexandre').pause; visita('w-sena').pause = { m: 60, n: 'Siesta' };
  ({ ev, stops } = modelo()); pasos = ev.sim.steps; sigue = pasos[pasos.findIndex(x => x.id === 'alexandre') + 1]; con = stops.filter(x => x.pause); L = texto(stops);
  t(stops.length === m0.length && con.length === 1 && con[0].id === 'alexandre' && con[0].toM === Math.round(sigue.end) && con[0].pause.from === mm(sigue.end) && enOrden(L), 'H3: con la pausa solo después del paseo, las paradas son las de siempre y la pausa empieza cuando termina el último tramo', L);
});

await safe('H5', () => {
  // (revisión, ronda 2) partes del código nuevo que ninguna prueba hacía fallar si se rompían
  if (typeof PD.repairWithPauses !== 'function') return;
  const nada = () => ({ notes: [], removed: [] });
  const ids = ['louvre', 'wd-Q329948', 'garnier'], base = () => { armar(PARIS, ids); visita('louvre').time = '09:30'; };
  // dos pausas que SOLO juntas hacen perder la Ópera: las dos filas la nombran; el aviso del asistente, una sola vez
  base();
  const tope = PD.pauseTrial(DIA, 'wd-Q329948', 240).best, m = Math.floor(tope / 15 / 2) * 15 + 15;
  visita('louvre').pause = { m }; visita('wd-Q329948').pause = { m };
  let rows = PD.dayPauses(DIA);
  t(tope >= 15 && m <= tope && 2 * m > tope && rows.length === 2 && rows.every(x => x.active && x.lost.some(l => l.rootId === 'garnier')), 'H5: (armado) dos pausas que solo juntas hacen perder la Ópera: cada fila la nombra', [tope, m, rows.map(x => [x.id, x.lost.map(l => l.key)])]);
  let r = PD.repairWithPauses(new Map(), [], nada, [DIA]);
  t(mismo(r.porPausas, [{ id: 'garnier', day: DIA }]), 'H5: el aviso del asistente la nombra una sola vez', r.porPausas);
  const otro = PD.repairWithPauses(new Map(), [], nada, [DIA + 1]).porPausas, ninguno = PD.repairWithPauses(new Map(), [], nada, []).porPausas;
  t(mismo(otro, []) && mismo(ninguno, []), 'H5: y solo mira las fechas que se armaron (lo de otro día ya lo avisa su fila)', [otro, ninguno]);
  // dos pausas de 4 horas: cada una, sola, ya hace perder la Ópera; ninguna fila la nombra y lo dice el día. El asistente también lo avisa
  base(); visita('louvre').pause = { m: 240 }; visita('wd-Q329948').pause = { m: 240 };
  rows = PD.dayPauses(DIA);
  const j = PD.jointLost(DIA, rows);
  r = PD.repairWithPauses(new Map(), [], nada, [DIA]);
  t(rows.every(x => !x.lost.some(l => l.rootId === 'garnier')) && j.some(l => l.rootId === 'garnier') && r.porPausas.filter(x => x.id === 'garnier' && x.day === DIA).length === 1,
    'H5: lo que se pierde por varias pausas juntas (ninguna fila lo dice) también entra en el aviso del asistente', [rows.map(x => x.lost.map(l => l.key)), j.map(l => l.key), r.porPausas]);
  t(new Set(r.porPausas.map(x => x.day + ':' + x.id)).size === r.porPausas.length, 'H5: sin repetir ninguna', r.porPausas);
  // día de cambio de ciudad: lo que en la segunda ciudad ya se perdía sin pausas no se le achaca a las pausas de la primera
  cambio([COL]); en(COL, 2).after = '17:30';
  const o = fit.evalAll()[1].order;
  en(o[0], 1).pause = { m: 15 }; en(o[1], 1).pause = { m: 15 };
  const E = fit.evalAll(), fP = PD.dayPauses(1, E[1]);
  t(PD.lostOf(E[2].sim, 2).some(l => l.rootId === COL) && fP.length === 2 && fP.every(x => x.active && !x.lost.length),
    'H5: (armado) el Coliseo «no antes de las 17:30» termina después del cierre con pausas y sin ellas; París tiene dos pausas cortas que no hacen perder nada', [PD.lostOf(E[2].sim, 2).map(l => l.key), fP.map(x => [x.id, x.active, x.lost.map(l => l.key)])]);
  t(mismo(PD.jointLost(1, fP, E[1]), []), 'H5: el día de París no le achaca a sus pausas lo que en Roma se pierde igual sin ellas', PD.jointLost(1, fP, E[1]).map(l => l.key));
});

await safe('H4', () => {
  // las sugerencias de «termina temprano» se guardan en memoria por día: su clave lleva las pausas, para no mostrar una cuenta hecha con otras pausas
  t(typeof PD.pauseKey === 'function', 'H4: existe pauseKey (las pausas de un día, en una línea)');
  if (typeof PD.pauseKey !== 'function') return;
  armar(PARIS, ['invalides', 'eiffel', 'chaillot']);
  const sin = PD.pauseKey(DIA);
  visita('invalides').pause = { m: 30 };
  const a30 = PD.pauseKey(DIA);
  visita('invalides').pause = { m: 45, n: 'Café' };
  const a45 = PD.pauseKey(DIA);
  delete visita('invalides').pause; visita('eiffel').pause = { m: 45 };
  const b45 = PD.pauseKey(DIA);
  visita('chaillot').pause = { m: 240 };
  const b45c = PD.pauseKey(DIA);
  t(sin === '' && new Set([sin, a30, a45, b45, b45c]).size === 5, 'H4: cambia si cambia la duración de una pausa o el lugar donde está (también la del último lugar, que hoy no cuenta)', [sin, a30, a45, b45, b45c]);
  visita('eiffel').pause = { m: 45, n: 'Otro nombre' };
  t(PD.pauseKey(DIA) === b45c && PD.pauseKey(DIA + 1) === '', 'H4: el nombre no la cambia (no mueve ninguna hora) y otro día no tiene nada', [PD.pauseKey(DIA), PD.pauseKey(DIA + 1)]);
  visita('eiffel').pause = { m: 50 };
  t(PD.pauseKey(DIA) === PD.pauseKey(DIA).replace('eiffel', '') && !PD.pauseKey(DIA).includes('eiffel'), 'H4: una pausa que no vale no entra', PD.pauseKey(DIA));
});

done();
