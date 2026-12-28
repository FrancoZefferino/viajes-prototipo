// v58.58 · Caminatas 5B: lo que se camina hasta las estaciones suma al total del día (definido con Franco el 27/12/2026).
// Hasta la v58.57 un tramo en transporte sumaba 0 m al «A pie» del día; desde la v58.55 la app mostraba aparte «Hasta las estaciones (estimado,
// no suma al total)». Medido el 27/12/2026 en días armados de 7 ciudades: en el nivel 2 el día decía 1,2 km de mediana y había 0,9 km más hasta
// las estaciones (hasta 2,7).
// Qué hace esta versión:
//   1. En un tramo en transporte público al que se le muestra una línea, lo que se camina hasta sus estaciones (estimado) se guarda en el tramo
//      y suma al total del día: el número con el que el día se compara contra el máximo (el aviso de los días que superan la preferencia).
//   2. EL ARMADO NO CAMBIA: contar las estaciones no pasa ningún tramo a transporte, no cambia minutos ni el orden del día. La primera versión
//      de este cambio sí pasaba tramos a pie a transporte cuando el día superaba el máximo por las estaciones; la revisión independiente del
//      27/12/2026 mostró que esos tramos eran cortos y sin línea (tardaban el doble que a pie), que muchas veces el día igual no entraba y que
//      algún día llegaba tarde a una hora fija. Se sacó: el día queda con su número real y lo dice.
//   3. Donde no se sabe no se cuenta nada: ciudades sin estaciones cargadas (240 de 250), Venecia (no se sugiere línea), tramos en taxi, en auto,
//      en tren o en barco, y tramos en transporte sin una línea que los una. No hay regla «sin transporte cerca».
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
const st = await import('../../src/lib/state.js'), trip = await import('../../src/lib/trip.js'), opt = await import('../../src/lib/optimizer.js');
const L = await import('../../src/lib/lineas.js'), cam = await import('../../src/lib/caminata.js'), exc = await import('../../src/lib/exceso.js');
const { CITIES, getCity } = await import('../../src/data/cities.js');
const DATOS = await import('../../src/data/index.js');
const { S, freshState } = st;
const reset = (p = {}, city = 'paris', hotel = null) => { store.clear(); for (const k of Object.keys(S)) delete S[k]; const f = freshState(); Object.assign(S, { ...f, onboarded: true, prefs: { ...f.prefs, ...p }, trip: { city, days: 0, start: '2027-03-01', legs: [{ id: 'LP', city, start: '2027-03-01', end: '2027-03-04', hotel }] } }); trip.syncTrip(); };
const dia = (ids, p, city, hotel) => { reset(p, city, hotel); const ctx = opt.makeCtx(S, 0); return { ctx, sim: opt.simulate(ids, ctx) }; };
const tramos = sim => [...sim.steps.map(s => s.leg), sim.back].filter(Boolean);
const casi = (a, b) => Math.abs(a - b) < 1e-6;
const modos = sim => tramos(sim).map(l => l.mode + (l.capped ? '*' : '')).join(' ');
// todo lo que decide el armado en un día, sin lo que agrega esta versión (estKm)
const armado = sim => JSON.stringify([tramos(sim).map(l => [l.mode, !!l.capped, !!l.forced, l.min, l.km, l.label || '']), sim.steps.map(s => [s.id, s.arrive, s.start, s.end, s.late, s.lateClose]), sim.cost, sim.end, sim.travel, sim.walkKm, sim.transitLegs]);
const hotelDe = city => { const c = getCity(city).center; return { name: 'Hotel de prueba', lat: c[1] + 0.004, lng: c[0] + 0.006 }; };

// ---- a) legsOverCap no cambia: reparte como desde la v58.51 (del tramo más largo al más corto, hasta entrar en la franja)
t(JSON.stringify(opt.legsOverCap([1, 3, 2], 1, 4)) === '[1]' && JSON.stringify(opt.legsOverCap([1, 3, 2], 5, 4)) === '[1,2,0]' && JSON.stringify(opt.legsOverCap([0.5, 0.4], 1, 6)) === '[]' && opt.legsOverCap.length === 3,
  '58.58: el reparto del máximo del día (legsOverCap) es el de siempre: tres argumentos, del tramo más largo al más corto', [opt.legsOverCap([1, 3, 2], 1, 4), opt.legsOverCap([1, 3, 2], 5, 4), opt.legsOverCap.length]);

// ---- b) París, nivel 2 (máximo 4 km, franja 4,4): Vincennes, Rodin, Torre Eiffel, Quai Branly y Place des Vosges, en ese orden y sin alojamiento.
// En la v58.57: traslados a pie 0,47 km (Eiffel–Branly) + 5 visitas = 1,5 km, y aparte unos 3,1 km hasta las estaciones de los otros tres tramos.
const PARIS2 = ['vincennes', 'rodin', 'eiffel', 'branly', 'vosges'];
const b = dia(PARIS2, { fitness: 2 }, 'paris'), tb = tramos(b.sim), enTr = tb.filter(l => l.mode === 'transit');
const esperado = enTr.map(l => L.kmHastaEstaciones(L.rutaDeTramo(l, 'paris', b.ctx.profile)));
t(enTr.length === 3 && enTr.every(l => typeof l.estKm === 'number') && enTr.every((l, i) => casi(l.estKm, esperado[i])) && esperado.every(k => k > 0),
  '58.58: cada tramo en transporte dice cuánto se camina hasta sus estaciones (estKm): lo mismo que muestra el bloque de la línea', [enTr.map(l => l.estKm), esperado]);
const sumaEst = esperado.reduce((s, k) => s + k, 0);
t(typeof b.sim.estKm === 'number' && casi(b.sim.estKm, sumaEst) && sumaEst > 2.5 && sumaEst < 3.8, '58.58: el día suma lo de todos sus tramos (unos 3,1 km en este día)', [b.sim.estKm, sumaEst]);
const gb = cam.desgloseDia(b.sim);
t(typeof gb.estaciones === 'number' && casi(gb.estaciones, sumaEst), '58.58: el desglose «A pie» trae el renglón de las estaciones', gb.estaciones);
t(casi(cam.totalDia(gb), Math.round((cam.visto(gb.traslados) + cam.visto(gb.paseos) + cam.visto(gb.visitas) + cam.visto(gb.estaciones || 0)) * 10) / 10) && cam.totalDia(gb) > cam.visto(gb.traslados) + cam.visto(gb.paseos) + cam.visto(gb.visitas) + 2,
  '58.58: el total del día es la suma de los CUATRO renglones tal como se ven (antes las estaciones no sumaban)', [cam.totalDia(gb), gb]);
// el armado no se mueve: el tramo a pie Eiffel–Branly (470 m) sigue a pie aunque con las estaciones el día pase la franja
const eb = tb.find(l => l.from.id === 'eiffel' && l.to.id === 'branly');
t(eb && eb.mode === 'walk' && !eb.capped && eb.estKm === undefined && modos(b.sim) === 'transit transit walk transit', '58.58: contar las estaciones no pasa ningún tramo a transporte: el tramo a pie del día sigue a pie', modos(b.sim));
t(exc.pasaFranja(cam.totalDia(gb), 4) && casi(cam.totalDia(gb), 4.6), '58.58: …y el día queda con su número real (≈ 4,6 km con máximo 4): supera la franja y se sabe', cam.totalDia(gb));
t(enTr.every(l => l.min === Math.round(opt.TUNE.transitBase + l.straight * opt.TUNE.transitDetour / opt.TUNE.transitSpeed * 60)), '58.58: los minutos de un tramo en transporte no cambian (la fórmula de siempre, no los de la línea)', enTr.map(l => l.min));
const ovb = (() => { reset({ fitness: 2 }, 'paris'); return exc.walkOver(0, b.sim); })();
t(ovb && casi(ovb.total, cam.totalDia(gb)) && casi(ovb.estacionesKm, gb.estaciones) && casi(ovb.over, 0.6), '58.58: el aviso del día que supera la preferencia cuenta las estaciones y sabe cuánto del total viene de ahí', ovb && [ovb.total, ovb.estacionesKm, ovb.over]);

// ---- c) EL ARMADO NO CAMBIA. Los mismos días, simulados contando las estaciones y sin contarlas (ctx.sinEst, como hace la búsqueda del orden):
// modos, minutos, km, horas de cada visita, costo y fin tienen que ser idénticos. Y en cada tramo, estKm es lo que dice el bloque de la línea.
{ let seed = 2027; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  let dias = 0, distintos = [], malEst = [], conEst = 0, sobre = 0, capped = 0;
  for (const city of ['paris', 'londres', 'madrid', 'lisboa', 'berlin', 'oporto']) {
    DATOS.setCityData(city);
    const lugares = DATOS.cityItems(city).filter(i => ['monumento', 'museo', 'parque'].includes(i.cat) && !i.access), paseos = DATOS.cityItems(city).filter(i => i.cat === 'paseo' && i.km <= 3);
    for (const p of [{ fitness: 1, move: 'publico' }, { fitness: 2 }, { fitness: 3 }, { fitness: 4, priority: 'comodidad' }, { fitness: 2, move: 'taxi' }]) for (let k = 0; k < 8; k++) {
      const ids = []; while (ids.length < 3 + (k % 4)) { const x = lugares[Math.floor(rnd() * lugares.length)].id; if (!ids.includes(x)) ids.push(x); }
      if (k % 3 === 0 && paseos.length) ids.push(paseos[Math.floor(rnd() * paseos.length)].id);
      reset(p, city, k % 2 ? hotelDe(city) : null);
      const ctx = opt.makeCtx(S, 0), fijada = k % 4 === 3 ? { [ids[1]]: 14 * 60 } : {};   // algunos días, con una visita a hora fija
      ctx.fixed = { ...ctx.fixed, ...fijada };
      const con = opt.simulate(ids, ctx), sin = opt.simulate(ids, { ...ctx, sinEst: true });
      dias++;
      if (armado(con) !== armado(sin)) distintos.push([city, p.fitness, ids.join(',')]);
      for (const l of tramos(con)) {
        const debe = l.mode === 'transit' ? L.kmHastaEstaciones(L.rutaDeTramo(l, city, ctx.profile)) : undefined;
        if (debe === undefined ? l.estKm !== undefined : !casi(l.estKm, debe)) malEst.push([city, l.mode, l.estKm, debe]);
        if (l.capped) capped++;
      }
      if (!casi(con.estKm, tramos(con).reduce((s, l) => s + (l.estKm || 0), 0)) || sin.estKm !== 0 || tramos(sin).some(l => l.estKm !== undefined)) malEst.push([city, 'día', con.estKm, sin.estKm]);
      if (con.estKm > 0) conEst++;
      if (exc.pasaFranja(cam.totalDia(cam.desgloseDia(con)), opt.walkLimits(ctx.profile).day) && !exc.pasaFranja(cam.totalDia(cam.desgloseDia(sin)), opt.walkLimits(ctx.profile).day)) sobre++;
    }
  }
  t(dias === 240 && distintos.length === 0, '58.58: en 240 días de 6 ciudades con estaciones, contar las estaciones no cambia nada del armado (modos, minutos, horas, costo, fin)', distintos.slice(0, 3));
  t(malEst.length === 0, '58.58: en cada tramo en transporte, estKm es lo que dice el bloque de su línea; los demás tramos no lo llevan; el día es la suma', malEst.slice(0, 3));
  t(conEst >= 80 && sobre >= 5 && capped >= 1, '58.58: la muestra sirve: hay días con estaciones contadas, días que superan la franja solo por ellas y tramos pasados por el máximo de siempre', [conEst, sobre, capped]); }

// ---- d) donde no se sabe, no se cuenta nada
const sinNada = (ids, p, city) => { const r = dia(ids, p, city), g = cam.desgloseDia(r.sim); return { est: r.sim.estKm, g: g.estaciones, algun: tramos(r.sim).some(l => (l.estKm || 0) > 0), modos: modos(r.sim), total: cam.totalDia(g), tres: Math.round((cam.visto(g.traslados) + cam.visto(g.paseos) + cam.visto(g.visitas)) * 10) / 10 }; };
const taxi = sinNada(PARIS2, { fitness: 2, move: 'taxi' }, 'paris');
t(taxi.est === 0 && taxi.g === 0 && !taxi.algun && taxi.total === taxi.tres && taxi.modos === 'taxi taxi walk taxi', '58.58: en taxi no hay estaciones que contar: el día es el de la v58.57', taxi);
const auto = sinNada(PARIS2, { fitness: 2, move: 'auto' }, 'paris');
t(auto.est === 0 && !auto.algun && auto.total === auto.tres && auto.modos === 'auto auto walk auto', '58.58: en auto tampoco', auto);
// …pero vale por tramo: quien va en taxi y fija un tramo «en transporte público» camina hasta las estaciones de ese tramo
{ reset({ fitness: 2, move: 'taxi' }, 'paris'); const ctx = opt.makeCtx(S, 0), k = opt.legKey(DATOS.BY_ID.vincennes, DATOS.BY_ID.rodin); ctx.prefs = { [k]: 'transit' };
  const s = opt.simulate(PARIS2, ctx), f = tramos(s)[0];
  t(f.mode === 'transit' && f.forced && f.estKm > 0.5 && casi(s.estKm, f.estKm) && casi(cam.desgloseDia(s).estaciones, f.estKm), '58.58: un tramo fijado a mano «en transporte público» cuenta sus estaciones, aunque el resto del día vaya en taxi', [f.mode, f.estKm, s.estKm]); }
const madrid = dia(['m-palacio', 'm-arqueologico', 'm-espana', 'm-cibeles', 'm-alcala'], { fitness: 2 }, 'madrid');
t(madrid.sim.estKm > 2 && casi(cam.desgloseDia(madrid.sim).estaciones, madrid.sim.estKm), '58.58: vale en cualquier ciudad con estaciones cargadas (Madrid)', [madrid.sim.estKm, modos(madrid.sim)]);
const ROMA = DATOS.cityItems('roma').filter(i => ['monumento', 'museo'].includes(i.cat) && !i.access).slice(0, 5).map(i => i.id);
const roma = sinNada(ROMA, { fitness: 2 }, 'roma');
t(ROMA.length === 5 && roma.est === 0 && roma.g === 0 && !roma.algun && roma.total === roma.tres && /transit/.test(roma.modos), '58.58: una ciudad sin estaciones cargadas (Roma) no cuenta nada: sin datos no se deduce', roma);
const VENECIA = DATOS.cityItems('venecia').filter(i => ['monumento', 'museo'].includes(i.cat) && !i.access).slice(0, 5).map(i => i.id);
const ven = sinNada(VENECIA, { fitness: 2 }, 'venecia');
t(VENECIA.length === 5 && ven.est === 0 && !ven.algun && ven.total === ven.tres && /transit/.test(ven.modos), '58.58: en Venecia tampoco (ahí la app no sugiere línea: «cerca» no ve el agua)', ven);
// una excursión (tren) no cuenta estaciones: Versalles
{ const v = dia(['louvre', 'versalles'], { fitness: 3 }, 'paris'), tv = tramos(v.sim);
  t(tv.some(l => l.mode === 'train') && tv.filter(l => l.mode !== 'transit').every(l => l.estKm === undefined) && casi(v.sim.estKm, tv.reduce((s, l) => s + (l.estKm || 0), 0)), '58.58: el tren de una excursión no cuenta estaciones', [modos(v.sim), v.sim.estKm]); }

// ---- e) la búsqueda del orden no mira las estaciones: orderDay simula miles de veces y buscar la línea de cada tramo en cada prueba la hacía entre
// 11 y 20 veces más lenta (medido el 27/12/2026). Las estaciones se cuentan con el orden ya elegido.
{ reset({ fitness: 3 }, 'paris', hotelDe('paris'));
  const ctx = opt.makeCtx(S, 0), ids = ['w-marais', 'conciergerie', 'notredame', 'petitpalais', 'branly', 'eiffel'];
  const find0 = CITIES.find; let n = 0; CITIES.find = function (...a) { n++; return find0.apply(this, a); };
  try {
    const s2 = opt.simulate(ids, { ...ctx, sinEst: true }, new Map()); const deBusqueda = n; n = 0;
    const s1 = opt.simulate(ids, ctx); const final = n; n = 0;
    // cada simulación consulta la ciudad una vez (cityTune); buscar la línea de un tramo la consulta una vez más por tramo en transporte
    t(deBusqueda === 1 && s2.estKm === 0 && final === 1 + tramos(s1).filter(l => l.mode === 'transit').length && s1.estKm > 1, '58.58: una simulación de la búsqueda del orden no busca líneas (ni una consulta de más); la del día ya ordenado busca una por tramo en transporte', [deBusqueda, final, s1.estKm]);
    // orderDay: cada simulación lee una vez «¿cómo te vas a mover?» del perfil (moveMode) y consulta una vez la ciudad. Si la búsqueda mirara
    // estaciones, habría además una consulta a la ciudad por cada tramo en transporte de cada orden probado (miles).
    let mv = 0; const ctxP = { ...ctx, profile: new Proxy(ctx.profile, { get(o, k) { if (k === 'move') mv++; return o[k]; } }) };
    n = 0; const orden = opt.orderDay(ids, ctxP); const ciudad = n, sims = mv;
    t(orden.length === 6 && sims >= 24 && ciudad - sims >= 0 && ciudad - sims < 20, '58.58: orderDay prueba decenas de órdenes sin buscar ninguna línea (una consulta a la ciudad por simulación, no una por tramo)', [orden.join('>'), sims, ciudad]);
  } finally { CITIES.find = find0; } }

done();
