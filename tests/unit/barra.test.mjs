// v58.51 · La barra nueva: «Hasta X km al día». La tabla es fija y la movilidad no la cambia.
import { store, t, done } from './fakeenv.mjs';
const { walkLimits, walkLevel, walkHint, WALK_TOL, MAX_LEG_KM, MAX_DAY_KM } = await import('../../src/lib/prefs.js');
const TABLA = [[1, 2, 0.3], [2, 4, 0.5], [3, 6, 0.8], [4, 8, 1.2], [5, 10, 1.5], [6, 12, 2], [7, 14, 2], [8, 16, 2], [9, 18, 2], [10, 20, 2]];
for (const [f, day, leg] of TABLA) for (const priority of ['ahorrar', 'equilibrado', 'comodidad', 'otra']) {
  const l = walkLimits({ fitness: f, priority });
  t(l.day === day && l.leg === leg, `58.51: nivel ${f}, ${priority}: ${day} km al día y tramo de ${leg} km`, l);
}
t(WALK_TOL === 0.1 && MAX_LEG_KM === 2 && MAX_DAY_KM === 20, '58.51: franja de 10 %, tramo máximo de 2 km y día máximo de 20 km', [WALK_TOL, MAX_LEG_KM, MAX_DAY_KM]);
for (const [raro, nivel] of [[undefined, 6], [null, 6], [0, 6], ['x', 6], [-3, 1], [11, 10], [6.4, 6], ['7', 7]])
  t(walkLevel({ fitness: raro }) === nivel, `58.51: un nivel guardado «${raro}» se lee como ${nivel}`, walkLevel({ fitness: raro }));
t(walkHint(6) === 'Hasta 12 km al día, aprox. Los traslados largos van en transporte.', '58.51: texto bajo la barra, nivel 6', walkHint(6));
t(walkHint(1).startsWith('Hasta 2 km al día') && walkHint(10).startsWith('Hasta 20 km al día'), '58.51: el texto sigue la tabla en las dos puntas', [walkHint(1), walkHint(10)]);
t(walkHint(6, true) === 'Hasta 12 km al día, aprox.', '58.51: texto corto, para el asistente', walkHint(6, true));

// ---- v58.51 · el armado: cada tramo contra su tope y el día contra su máximo (src/lib/optimizer.js)
import '../support/cargar-todo.mjs';
const st = await import('../../src/lib/state.js'), trip = await import('../../src/lib/trip.js'), opt = await import('../../src/lib/optimizer.js');
const { walksLeg, legsOverCap } = opt, { S, freshState } = st;
const L = f => walkLimits({ fitness: f });
// a) «Balanceado»: el tramo es un tope duro
t(walksLeg(L(3), 'equilibrado', 0.8, 11, 13) === true, '58.51: nivel 3, Balanceado: 800 m se caminan');
t(walksLeg(L(3), 'equilibrado', 0.81, 11, 40) === false, '58.51: …y 810 m no, aunque el transporte tarde mucho más');
t(walksLeg(L(6), undefined, 2, 27, 5) === true, '58.51: sin movilidad guardada vale la regla de Balanceado');
// b) «Priorizar el ahorro»: hasta 50 % más, nunca más de 2 km, si el transporte ahorra menos de 8 minutos
t(walksLeg(L(1), 'ahorrar', 0.45, 6, 12) === true, '58.51: nivel 1, Ahorro: 450 m justos se caminan');
t(walksLeg(L(3), 'ahorrar', 1.2, 16, 14) === true, '58.51: nivel 3, Ahorro: 1,2 km se caminan si el transporte ahorra 2 minutos');
t(walksLeg(L(3), 'ahorrar', 1.2, 22, 14) === false, '58.51: …y no, si ahorra 8');
t(walksLeg(L(3), 'ahorrar', 1.25, 16, 14) === false, '58.51: …ni pasado el 50 %');
t(walksLeg(L(5), 'ahorrar', 2.0, 27, 20) === true && walksLeg(L(5), 'ahorrar', 2.1, 28, 27) === false, '58.51: nivel 5, Ahorro: el estirón frena en 2 km');
t(walksLeg(L(8), 'ahorrar', 2.1, 28, 27) === false, '58.51: nivel 8, Ahorro: nunca más de 2 km');
// c) «Priorizar la comodidad»: transporte si llega 4 minutos antes o más, aun dentro del tope
t(walksLeg(L(6), 'comodidad', 1.5, 20, 16) === false, '58.51: nivel 6, Comodidad: 1,5 km van en transporte si ahorra 4 minutos');
t(walksLeg(L(6), 'comodidad', 1.5, 20, 16.5) === true, '58.51: …y se caminan si ahorra 3 y medio');
t(walksLeg(L(1), 'comodidad', 0.3, 4, 12) === true, '58.51: nivel 1, Comodidad: 300 m se caminan');
t(walksLeg(L(6), 'comodidad', 2.1, 28, 27) === false, '58.51: Comodidad tampoco pasa el tope');
// d) el máximo del día, con franja de 10 % y sin piso de 600 m
const idx = (...a) => JSON.stringify(legsOverCap(...a));
t(idx([1, 0.4, 0.3], 11.5, 12) === '[]', '58.51: 13,2 km con máximo de 12: está en la franja, no se toca nada', idx([1, 0.4, 0.3], 11.5, 12));
t(idx([1, 0.4, 0.3], 11.6, 12) === '[0]', '58.51: 13,3 km: pasa el tramo más largo y frena al entrar en la franja', idx([1, 0.4, 0.3], 11.6, 12));
t(idx([0.3, 1.2, 0.8], 5, 6) === '[1]', '58.51: pasa primero el más largo, no el primero del día', idx([0.3, 1.2, 0.8], 5, 6));
t(idx([0.3, 1.2, 0.8], 6, 6) === '[1,2]', '58.51: …y sigue por el siguiente si hace falta', idx([0.3, 1.2, 0.8], 6, 6));
t(idx([0.5, 0.4], 2, 2) === '[0,1]', '58.51: en el nivel 1 también pasan los tramos de menos de 600 m', idx([0.5, 0.4], 2, 2));
t(idx([], 3.7, 2) === '[]', '58.51: sin tramos a pie no hay nada que pasar');
t(idx([0.3, 1.2, 0.8], 2, 12) === '[]', '58.51: el máximo no es una meta: un día de 4,3 km con máximo de 12 queda igual');
// e) tramos reales de París, en simulate()
const reset = (prefs = {}, city = 'paris') => { store.clear(); for (const k of Object.keys(S)) delete S[k]; const f = freshState(); Object.assign(S, { ...f, onboarded: true, prefs: { ...f.prefs, ...prefs }, trip: { city, days: 0, start: '2027-01-19', legs: [{ id: 'LP', city, start: '2027-01-19', end: '2027-01-22', hotel: null }] } }); trip.syncTrip(); };
const leg = (a, b, prefs) => { reset(prefs); return opt.simulate([a, b], opt.makeCtx(S, 1)).steps[1].leg; };
const CASOS = [
  ['notredame', 'saintechapelle', 1, 'ahorrar', 'transit'],     // 0,58 km; estirón hasta 0,45
  ['notredame', 'saintechapelle', 2, 'equilibrado', 'transit'], // tope 0,5
  ['notredame', 'saintechapelle', 2, 'ahorrar', 'walk'],        // estirón hasta 0,75
  ['notredame', 'saintechapelle', 3, 'equilibrado', 'walk'],    // tope 0,8
  ['louvre', 'orsay', 3, 'equilibrado', 'transit'],             // 0,89 km; tope 0,8
  ['louvre', 'orsay', 3, 'ahorrar', 'walk'],                    // estirón hasta 1,2
  ['louvre', 'orsay', 4, 'equilibrado', 'walk'],                // tope 1,2
  ['louvre', 'orangerie', 4, 'equilibrado', 'transit'],         // 1,32 km; tope 1,2
  ['louvre', 'orangerie', 4, 'ahorrar', 'walk'],                // estirón; el transporte ahorra 3 minutos
  ['louvre', 'orangerie', 6, 'comodidad', 'walk'],              // ahorra 3 minutos: menos de 4
  ['louvre', 'notredame', 5, 'equilibrado', 'transit'],         // 1,77 km; tope 1,5
  ['louvre', 'notredame', 5, 'ahorrar', 'transit'],             // entra en el estirón, pero ahorra 8 minutos
  ['louvre', 'notredame', 6, 'equilibrado', 'walk'],            // tope 2
  ['louvre', 'notredame', 10, 'equilibrado', 'walk'],           // del 6 al 10 no cambia
  ['louvre', 'notredame', 6, 'comodidad', 'transit'],           // ahorra 8 minutos: 4 o más
  ['eiffel', 'rodin', 10, 'ahorrar', 'transit'],                // 2,08 km: nunca más de 2
];
// v58.56 · Caminatas 5A: desde ahora, sin elegir «¿Cómo te vas a mover?», lo que el nivel 1 no camina va en taxi. Esta tabla prueba qué se camina
// y qué no (eso no cambió), así que se fija «transporte público» para todos los niveles; el taxi del nivel 1 está en tests/unit/taxi.test.mjs
// y en la última línea de este bloque.
for (const [a, b, f, priority, modo] of CASOS) { const l = leg(a, b, { fitness: f, priority, move: 'publico' }); t(l.mode === modo, `58.51: ${a} → ${b}, nivel ${f}, ${priority}: ${modo === 'walk' ? 'a pie' : 'en transporte'}`, [l.mode, l.walkKm]); }
{ const l = leg('notredame', 'saintechapelle', { fitness: 1, priority: 'ahorrar' }); t(l.mode === 'taxi', '58.56: notredame → saintechapelle, nivel 1, sin elegir cómo moverse: en taxi (antes de la 58.56 iba en transporte)', [l.mode, l.walkKm]); }

// f) más nivel nunca camina menos, con las tres movilidades
const D = await import('../../src/data/index.js');
const PRIOS = ['ahorrar', 'equilibrado', 'comodidad'];
const monotono = (pares, city, tag) => {
  const malos = []; let vistos = 0;
  for (const [a, b] of pares) for (const priority of PRIOS) {
    let antes = null;
    for (let f = 1; f <= 10; f++) {
      reset({ fitness: f, priority }, city);
      const l = opt.simulate([a, b], opt.makeCtx(S, 1)).steps[1].leg;
      if (!l || l.boat || l.mode === 'train') break;
      vistos++;
      if (antes === 'walk' && l.mode !== 'walk') malos.push([a, b, priority, f]);
      antes = l.mode;
    }
  }
  t(vistos >= 100 && !malos.length, `58.51: ${tag}: un tramo que se camina en un nivel también se camina en el siguiente, con las tres movilidades (${vistos} casos)`, malos.slice(0, 4));
};
monotono([...new Set(CASOS.map(c => c[0] + '>' + c[1]))].map(x => x.split('>')), 'paris', 'París');
// m) Lisboa: subidas (25 % más lento a pie) y transporte propio
const LIS = D.cityItems('lisboa').filter(it => it.cat !== 'paseo' && it.cat !== 'excursion').slice(0, 8).map(it => it.id);
monotono(LIS.flatMap((a, i) => LIS.slice(i + 1).map(b => [a, b])), 'lisboa', 'Lisboa');

// g) lo fijado a mano manda: «Ir a pie» en un tramo largo, con el nivel 1 y el día pasado de la franja
reset({ fitness: 1, priority: 'equilibrado' });
const clave = opt.simulate(['eiffel', 'orsay'], opt.makeCtx(S, 1)).steps[1].leg.key;
S.legPrefs = { [clave]: 'walk' };
let sim = opt.simulate(['eiffel', 'orsay'], opt.makeCtx(S, 1)), l = sim.steps[1].leg;
t(l.mode === 'walk' && l.forced === true && !l.capped && l.walkKm > 2.2, '58.51: nivel 1 con «Ir a pie» fijado en Eiffel → Orsay (3 km): se respeta, aunque el día pase de 2,2 km', [l.mode, l.forced, l.capped, l.walkKm]);
S.legPrefs = {};

// g2) lo fijado a mano cuenta contra el máximo del día: con «Ir a pie» en Eiffel → Orsay, un tramo corto sin fijar del mismo día pasa a
// transporte, y queda marcado (`capped`: de ahí sale la nota «según tu límite de distancia a pie»). Lo pidió la revisión independiente:
// sin este caso, sacar del total los km fijados a mano o borrar la marca no hacía fallar ninguna prueba.
const { distKm } = await import('../../src/lib/utils.js');
const CERCA = D.cityItems('paris').filter(it => ['monumento', 'museo', 'parque'].includes(it.cat) && !['eiffel', 'orsay'].includes(it.id) && distKm(it, D.BY_ID.eiffel) > 1.5);
let par = null;
for (const a of CERCA) { const b = CERCA.find(x => x !== a && distKm(a, x) * 1.3 > 0.1 && distKm(a, x) * 1.3 <= 0.28); if (b) { par = [a.id, b.id]; break; } }
t(!!par, '58.51: (control) en París hay dos lugares a menos de 300 m a pie entre sí, lejos de la Torre Eiffel', par);
if (par) {
  const DIA = [...par, 'eiffel', 'orsay'];
  reset({ fitness: 1, priority: 'equilibrado', move: 'publico' });   // v58.56: «transporte público» elegido (sin elegir, el nivel 1 va en taxi: abajo)
  sim = opt.simulate(DIA, opt.makeCtx(S, 1)); l = sim.steps[1].leg;
  t(l.mode === 'walk' && !l.capped && sim.steps[3].leg.mode === 'transit', '58.51: (de partida) nivel 1, sin nada fijado: el tramo corto se camina (el día queda bajo el máximo) y Eiffel → Orsay va en transporte', [par, l.mode, l.walkKm, sim.steps[3].leg.mode]);
  S.legPrefs = { [clave]: 'walk' };
  sim = opt.simulate(DIA, opt.makeCtx(S, 1)); l = sim.steps[1].leg;
  const fijo = sim.steps[3].leg;
  t(fijo.mode === 'walk' && fijo.forced === true && !fijo.capped, '58.51: con «Ir a pie» fijado, Eiffel → Orsay se camina y no lleva la marca del máximo', [fijo.mode, fijo.forced, fijo.capped]);
  t(l.mode === 'transit', '58.51: los km fijados a mano cuentan contra el máximo del día: el tramo corto sin fijar pasa a transporte', [l.mode, l.walkKm]);
  t(l.capped === true && !l.forced, '58.51: …y queda marcado como pasado por el máximo del día (`capped`), no como elección manual', [l.capped, l.forced]);
  // v58.56: lo mismo sin elegir cómo moverse (nivel 1 → taxi): el tramo corto que el máximo del día saca de «a pie» va en taxi, con la misma marca
  reset({ fitness: 1, priority: 'equilibrado' }); S.legPrefs = { [clave]: 'walk' };
  sim = opt.simulate(DIA, opt.makeCtx(S, 1)); l = sim.steps[1].leg;
  t(l.mode === 'taxi' && l.capped === true && !l.forced && sim.steps[3].leg.mode === 'walk', '58.56: nivel 1 sin elegir cómo moverse: el tramo corto que pasa el máximo del día va en taxi, marcado igual (`capped`)', [l.mode, l.capped, l.forced, sim.steps[3].leg.mode]);
  S.legPrefs = {};
}

// h) las preferencias de una ciudad mandan sobre las generales
reset({ fitness: 6, priority: 'equilibrado' });
S.cityPrefs = { paris: { ...S.prefs, fitness: 3 } };
l = opt.simulate(['louvre', 'orsay'], opt.makeCtx(S, 1)).steps[1].leg;
t(l.mode === 'transit', '58.51: general en 6 y París en 3: Louvre → Orsay (0,89 km) va en transporte, porque en París el tramo es de 800 m', [l.mode, l.walkKm]);
S.cityPrefs = {};
l = opt.simulate(['louvre', 'orsay'], opt.makeCtx(S, 1)).steps[1].leg;
t(l.mode === 'walk', '58.51: …y al volver a las generales (nivel 6) se camina', l.mode);

// k) un día vacío o de un solo lugar, sin alojamiento
reset({ fitness: 1 });
for (const [orden, tag] of [[[], 'vacío'], [['louvre'], 'de un solo lugar']]) {
  let r = null, error = null;
  try { r = opt.simulate(orden, opt.makeCtx(S, 1)); } catch (e) { error = String(e); }
  t(!error && Number.isFinite(r.walkKm) && r.walkKm >= 0, `58.51: un día ${tag}, sin alojamiento, se calcula sin fallar`, error || (r && r.walkKm));
}

// l) barco y tren no dependen de la barra
const noPie = (orden, city, f) => { reset({ fitness: f, priority: 'equilibrado' }, city); const s = opt.simulate(orden, opt.makeCtx(S, 1)); return [...s.steps.map(x => x.leg), s.back].filter(x => x && (x.boat || x.mode === 'train')).map(x => x.key + ':' + x.mode).sort().join('|'); };
const VEN = D.cityItems('venecia').filter(it => it.cat !== 'paseo').slice(0, 6).map(it => it.id);
const venecia = D.cityItems('venecia').filter(it => it.cat !== 'paseo').map(it => it.id);
let conBarco = 0, distintos = [];
for (let i = 0; i + 1 < venecia.length; i += 2) { const o = [venecia[i], venecia[i + 1]], a = noPie(o, 'venecia', 1), b = noPie(o, 'venecia', 10); if (a) conBarco++; if (a !== b) distintos.push(o); }
t(noPie(VEN, 'venecia', 1) === noPie(VEN, 'venecia', 10) && !distintos.length, '58.51: Venecia: los tramos en barco son los mismos en el nivel 1 y en el 10', distintos.slice(0, 3));
t(conBarco > 0, '58.51: (control) hay pares de Venecia que cruzan de isla', conBarco);
const EXC = D.cityItems('paris').filter(it => it.cat === 'excursion').map(it => it.id);
const excMal = EXC.filter(id => { const a = noPie(['louvre', id], 'paris', 1), b = noPie(['louvre', id], 'paris', 10); return !a || a !== b; });
t(EXC.length > 0 && !excMal.length, `58.51: París: las ${EXC.length} excursiones siguen en tren o en barco, igual en el nivel 1 y en el 10`, excMal.slice(0, 3));

// i, j) días armados de verdad (París y Roma, niveles 1, 2, 3 y 6). El armado trabaja contra el reloj: se miran propiedades, no itinerarios.
const { armarDias } = await import('../../scripts/dev/medir-caminata.mjs');
const dias = armarDias({ ciudades: ['paris', 'roma'], niveles: [1, 2, 3, 6], maxMs: 1200 });
t(dias.length >= 24, '58.51: (control) se armaron los días de París y Roma en los niveles 1, 2, 3 y 6', dias.length);
const pasados = dias.filter(x => x.total > x.max * 1.1 + 1e-9 && x.quedaTramoAPie);
t(!pasados.length, '58.51: ningún día armado queda sobre el máximo más 10 % teniendo todavía un tramo a pie sin fijar', pasados.slice(0, 3));
const otros = dias.filter(x => Math.abs(x.total - x.motor) > 0.01);
// (j) compara dos cuentas del mismo día: los km que informa simulate() más 200 m por visita, contra el desglose que se muestra. No mira el
// total que usa el recorte del paso 3: eso lo cubren (i) y el caso g2.
t(!otros.length, '58.51: los km a pie que informa el armado, más 200 m por visita, dan el total del desglose que se ve (traslados + paseos + visitas)', otros.slice(0, 3));

done();
