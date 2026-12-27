// v58.58 · Caminatas 5B: lo que se camina hasta las estaciones cuenta (definido con Franco el 27/12/2026).
// Hasta la v58.57 un tramo en transporte sumaba 0 m al «A pie» del día; desde la v58.55 la app mostraba aparte «Hasta las estaciones (estimado,
// no suma al total)». Medido el 27/12/2026 en días armados de 7 ciudades: en el nivel 2 el día decía 1,2 km de mediana y había 0,9 km más hasta
// las estaciones (hasta 2,7). Lo que decidió Franco:
//   1. La caminata hasta las estaciones suma al total del día y cuenta para el máximo, cuando al tramo se le muestra una línea. Sigue siendo estimada.
//   2. No hay una regla general «sin transporte cerca».
//   3. Los minutos de cada tramo quedan como estaban.
// Donde no hay datos de estaciones (240 de las 250 ciudades), en Venecia (no se sugiere línea) y en los tramos en taxi, en auto o en tren, no
// se sabe cuánto se camina y no se cuenta nada: el armado queda igual que en la v58.57.
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
const st = await import('../../src/lib/state.js'), trip = await import('../../src/lib/trip.js'), opt = await import('../../src/lib/optimizer.js');
const L = await import('../../src/lib/lineas.js'), cam = await import('../../src/lib/caminata.js'), exc = await import('../../src/lib/exceso.js');
const { CITIES } = await import('../../src/data/cities.js');
const { S, freshState } = st;
const reset = (p = {}, city = 'paris') => { store.clear(); for (const k of Object.keys(S)) delete S[k]; const f = freshState(); Object.assign(S, { ...f, onboarded: true, prefs: { ...f.prefs, ...p }, trip: { city, days: 0, start: '2027-03-01', legs: [{ id: 'LP', city, start: '2027-03-01', end: '2027-03-04', hotel: null }] } }); trip.syncTrip(); };
const dia = (ids, p, city, cache) => { reset(p, city); const ctx = opt.makeCtx(S, 0); return { ctx, sim: opt.simulate(ids, ctx, cache) }; };
const tramos = sim => [...sim.steps.map(s => s.leg), sim.back].filter(Boolean);
const casi = (a, b) => Math.abs(a - b) < 1e-6;
const modos = sim => tramos(sim).map(l => l.mode + (l.capped ? '*' : '')).join(' ');

// ---- a) el reparto del máximo del día (legsOverCap): por lo que de verdad baja la caminata
const loc = (...a) => { try { return opt.legsOverCap(...a); } catch (e) { return 'error: ' + e.message; } };
t(JSON.stringify(loc([1, 3, 2], 1, 4)) === '[1]' && JSON.stringify(loc([1, 3, 2], 0.2, 4)) === '[1]' && JSON.stringify(loc([1, 3, 2], 5, 4)) === '[1,2,0]' && JSON.stringify(loc([0.5, 0.4], 1, 6)) === '[]',
  '58.58: sin el dato nuevo, legsOverCap reparte como siempre (del tramo más largo al más corto, hasta entrar en la franja)', [loc([1, 3, 2], 1, 4), loc([1, 3, 2], 5, 4)]);
// 0,8 km y 0,6 km a pie; pasar el primero a transporte ahorra solo 0,3 (hay que caminar 0,5 hasta las estaciones) y el segundo ahorra los 0,6
t(JSON.stringify(loc([0.8, 0.6], 5.4, 6, [0.3, 0.6])) === '[1]', '58.58: con lo que ahorra cada tramo, pasa primero a transporte el que más baja la caminata (no el más largo) y se resta lo que ahorra, no lo que mide', loc([0.8, 0.6], 5.4, 6, [0.3, 0.6]));
t(JSON.stringify(loc([0.8, 0.6], 5.9, 6, [0.3, 0.6])) === '[1,0]', '58.58: …y si no alcanza, sigue con el que le sigue', loc([0.8, 0.6], 5.9, 6, [0.3, 0.6]));
t(JSON.stringify(loc([0.5], 6.5, 6, [0])) === '[]' && JSON.stringify(loc([0.5], 6.5, 6, [-0.1])) === '[]' && JSON.stringify(loc([0.5, 0.4], 6.5, 6, [0, 0.4])) === '[1]',
  '58.58: un tramo que en transporte no baja la caminata (se camina lo mismo o más hasta las estaciones) no se pasa', [loc([0.5], 6.5, 6, [0]), loc([0.5, 0.4], 6.5, 6, [0, 0.4])]);

// ---- b) París, nivel 2 (máximo 4 km, franja 4,4): Vincennes, Rodin, Torre Eiffel, Quai Branly y Place des Vosges, en ese orden y sin alojamiento.
// En la v58.57: traslados a pie 0,47 km (Eiffel–Branly) + 5 visitas = 1,5 km, y aparte unos 3,1 km hasta las estaciones de los otros tres tramos.
const PARIS2 = ['vincennes', 'rodin', 'eiffel', 'branly', 'vosges'];
const b = dia(PARIS2, { fitness: 2 }, 'paris'), tb = tramos(b.sim), enTr = tb.filter(l => l.mode === 'transit');
const esperado = enTr.map(l => L.kmHastaEstaciones(L.rutaDeTramo(l, 'paris', b.ctx.profile)));
t(enTr.length >= 3 && enTr.every(l => typeof l.estKm === 'number') && enTr.every((l, i) => casi(l.estKm, esperado[i])) && esperado.filter(k => k > 0).length >= 3,
  '58.58: cada tramo en transporte dice cuánto se camina hasta sus estaciones (estKm): lo mismo que muestra el bloque de la línea', [enTr.map(l => l.estKm), esperado]);
const sumaEst = esperado.reduce((s, k) => s + k, 0);
t(typeof b.sim.estKm === 'number' && casi(b.sim.estKm, sumaEst) && sumaEst > 2.5 && sumaEst < 3.8, '58.58: el día suma lo de todos sus tramos (unos 3,1 km en este día)', [b.sim.estKm, sumaEst]);
const gb = cam.desgloseDia(b.sim);
t(typeof gb.estaciones === 'number' && casi(gb.estaciones, sumaEst), '58.58: el desglose «A pie» trae el renglón de las estaciones', gb.estaciones);
t(casi(cam.totalDia(gb), Math.round((cam.visto(gb.traslados) + cam.visto(gb.paseos) + cam.visto(gb.visitas) + cam.visto(gb.estaciones || 0)) * 10) / 10) && cam.totalDia(gb) > cam.visto(gb.traslados) + cam.visto(gb.paseos) + cam.visto(gb.visitas) + 2,
  '58.58: el total del día es la suma de los CUATRO renglones tal como se ven (antes las estaciones no sumaban)', [cam.totalDia(gb), gb]);
// con las estaciones el día daría 4,6 km (más que 4,4): el tramo a pie Eiffel–Branly (470 m, sin línea que tomar) pasa a transporte y el día entra
const eb = tb.find(l => l.from.id === 'eiffel' && l.to.id === 'branly');
t(eb && eb.mode === 'transit' && eb.capped === true && (eb.estKm || 0) === 0, '58.58: el máximo del día cuenta las estaciones: el único tramo a pie del día pasa a transporte (queda marcado como pasado por el máximo)', eb && [eb.mode, eb.capped, eb.estKm]);
t(!exc.pasaFranja(cam.totalDia(gb), 4) && cam.totalDia(gb) > 3.8, '58.58: …y así el día queda dentro de la franja (≈ 4,1 km con máximo 4)', cam.totalDia(gb));
// lo que NO cambia: los minutos de cada tramo en transporte son los de la fórmula de siempre
t(enTr.every(l => l.min === Math.round(opt.TUNE.transitBase + l.straight * opt.TUNE.transitDetour / opt.TUNE.transitSpeed * 60)), '58.58: los minutos de un tramo en transporte no cambian (la fórmula de siempre, no los de la línea)', enTr.map(l => l.min));
// un tramo que el viajero fijó «a pie» no se toca, aunque el día se pase
reset({ fitness: 2 }, 'paris');
{ const ctx = opt.makeCtx(S, 0), k = opt.legKey(tb.find(l => l.from.id === 'eiffel').from, tb.find(l => l.to.id === 'branly').to); ctx.prefs = { [k]: 'walk' };
  const s2 = opt.simulate(PARIS2, ctx), f = tramos(s2).find(l => l.from.id === 'eiffel' && l.to.id === 'branly');
  t(f && f.mode === 'walk' && f.forced === true && exc.pasaFranja(cam.totalDia(cam.desgloseDia(s2)), 4), '58.58: un tramo fijado a pie sigue a pie, y el día queda con su número real (pasado)', f && [f.mode, cam.totalDia(cam.desgloseDia(s2))]); }

// ---- c) un día que se pasa solo por las estaciones y no tiene arreglo: París, nivel 3 (máximo 6, franja 6,6), con un paseo a pie
const PARIS3 = ['pantheon', 'acclimatation', 'notredame', 'saintechapelle', 'vertgalant', 'marmottan', 'w-vendome'];
const c = dia(PARIS3, { fitness: 3 }, 'paris'), gc = cam.desgloseDia(c.sim), tc = tramos(c.sim);
t(tc.filter(l => l.capped).length === 2 && tc.filter(l => l.mode === 'walk').length === 0, '58.58: en un día muy repartido pasan a transporte los dos tramos a pie que quedaban', modos(c.sim));
t(exc.pasaFranja(cam.totalDia(gc), 6) && gc.estaciones > 4, '58.58: …y si aun así no entra, el día queda con su número real, con las estaciones contadas (unos 5 km)', [cam.totalDia(gc), gc.estaciones]);
const ov = exc.walkOver(0, c.sim);
t(ov && typeof ov.estacionesKm === 'number' && casi(ov.estacionesKm, gc.estaciones) && casi(ov.total, cam.totalDia(gc)), '58.58: el aviso del día que supera la preferencia sabe cuánto de ese total es hasta las estaciones', ov && [ov.total, ov.estacionesKm]);

// ---- d) donde no se sabe, no se cuenta nada (y el armado no cambia)
const sinNada = (ids, p, city) => { const r = dia(ids, p, city), g = cam.desgloseDia(r.sim); return { est: r.sim.estKm, g: g.estaciones, algun: tramos(r.sim).some(l => (l.estKm || 0) > 0), modos: modos(r.sim), total: cam.totalDia(g), tres: Math.round((cam.visto(g.traslados) + cam.visto(g.paseos) + cam.visto(g.visitas)) * 10) / 10 }; };
const taxi = sinNada(PARIS2, { fitness: 2, move: 'taxi' }, 'paris');
t(taxi.est === 0 && taxi.g === 0 && !taxi.algun && taxi.total === taxi.tres && /walk/.test(taxi.modos) && !/\*/.test(taxi.modos), '58.58: en taxi no hay estaciones que contar: el mismo día queda como en la v58.57 (el tramo de 470 m se camina)', taxi);
const auto = sinNada(PARIS2, { fitness: 2, move: 'auto' }, 'paris');
t(auto.est === 0 && !auto.algun && auto.total === auto.tres && /walk/.test(auto.modos), '58.58: en auto tampoco', auto);
const madrid = dia(['m-palacio', 'm-arqueologico', 'm-espana', 'm-cibeles', 'm-alcala'], { fitness: 2 }, 'madrid');
t(madrid.sim.estKm > 2 && tramos(madrid.sim).some(l => l.capped), '58.58: vale en cualquier ciudad con estaciones cargadas (Madrid)', [madrid.sim.estKm, modos(madrid.sim)]);
const DATOS = await import('../../src/data/index.js');
const ROMA = DATOS.cityItems('roma').filter(i => ['monumento', 'museo'].includes(i.cat) && !i.access).slice(0, 5).map(i => i.id);
const roma = sinNada(ROMA, { fitness: 2 }, 'roma');
t(ROMA.length === 5 && roma.est === 0 && roma.g === 0 && !roma.algun && roma.total === roma.tres, '58.58: una ciudad sin estaciones cargadas (Roma) no cuenta nada: sin datos no se deduce', roma);
const VENECIA = DATOS.cityItems('venecia').filter(i => ['monumento', 'museo'].includes(i.cat) && !i.access).slice(0, 5).map(i => i.id);
const ven = sinNada(VENECIA, { fitness: 2 }, 'venecia');
t(VENECIA.length === 5 && ven.est === 0 && !ven.algun && ven.total === ven.tres, '58.58: en Venecia tampoco (ahí la app no sugiere línea: «cerca» no ve el agua)', ven);
// nivel alto: el máximo queda lejos y nada pasa a transporte por las estaciones
const alto = dia(PARIS2, { fitness: 6 }, 'paris');
t(!tramos(alto.sim).some(l => l.capped) && alto.sim.estKm >= 0, '58.58: con un máximo holgado (nivel 6) ningún tramo cambia por contar las estaciones', modos(alto.sim));

// ---- e) las estaciones se cuentan DESPUÉS de elegir el orden del día, no en cada prueba del orden (así se aprobó: buscar la línea dentro de la
// búsqueda la hacía entre 11 y 20 veces más lenta, medido el 27/12/2026). El orden de un día es entonces el mismo que en la v58.57.
// París, nivel 3, con alojamiento: Conciergerie, Notre-Dame, Petit Palais, Quai Branly, Torre Eiffel y el paseo del Marais. En la v58.57 el orden es
// Marais (al revés) → Conciergerie → Notre-Dame → …; contando las estaciones en cada prueba salía Notre-Dame → Conciergerie → Marais → … (otro día).
{ const centro = (await import('../../src/data/cities.js')).getCity('paris').center, hotel = { name: 'Hotel de prueba', lat: centro[1] + 0.004, lng: centro[0] + 0.006 };
  reset({ fitness: 3 }, 'paris'); S.trip.legs[0].hotel = hotel; trip.syncTrip();
  const ctx = opt.makeCtx(S, 0), orden = opt.planDay(['w-marais', 'conciergerie', 'notredame', 'petitpalais', 'branly', 'eiffel'], ctx);
  t(orden.join('>') === 'w-marais~inv>conciergerie>notredame>petitpalais>branly>eiffel', '58.58: el orden del día se elige como en la v58.57: las estaciones no entran en la búsqueda del orden', orden.join('>'));
  const s1 = opt.simulate(orden, ctx);
  t(s1.estKm > 1.5 && tramos(s1).filter(l => l.estKm > 0).length >= 3, '58.58: …y en el día ya ordenado sí se cuentan', [s1.estKm, modos(s1)]);
  // lo mismo dicho de otra forma: una simulación «de búsqueda» (ctx.sinEst, como las hace orderDay) no busca ninguna línea
  const find0 = CITIES.find; let n = 0; CITIES.find = function (...a) { n++; return find0.apply(this, a); };
  try {
    const s2 = opt.simulate(orden, { ...ctx, sinEst: true }, new Map()); const deBusqueda = n; n = 0;
    opt.simulate(orden, ctx); const final = n;
    // cada simulación consulta la ciudad una vez (cityTune); buscar la línea de un tramo la consulta una vez más por tramo
    t(deBusqueda === 1 && s2.estKm === 0 && !tramos(s2).some(l => l.estKm > 0) && final >= 4, '58.58: una simulación de la búsqueda del orden no busca líneas (ni una consulta de más); la del día ya ordenado, sí', [deBusqueda, final, s2.estKm]);
  } finally { CITIES.find = find0; } }

done();
