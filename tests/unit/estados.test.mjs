// 0A «Datos con estado, fuente y fecha» (v58.6, incidencias B07 y 98 / B09 de la auditoría de la v58.4):
//  · B07: un precio válido es un número finito mayor o igual a 0; todo lo demás es «sin dato» en todos los orígenes y nunca sale «Gratis».
//  · estado (confirmado, estimado, sin dato), fuente y fecha de horarios y precios; horario «sin dato» con una ventana razonable; informe por ciudad.
import { store, t, done } from './fakeenv.mjs';
import { readFileSync } from 'node:fs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const D = await import('../../src/data/index.js');
const P = await import('../../src/lib/price.js');
const { isFree } = await import('../../src/lib/explore.js');
const st = await import('../../src/lib/state.js');
const bud = await import('../../src/lib/budget.js');
const trip = await import('../../src/lib/trip.js');
const { priceKind, isFreeKind, isPaidKind, isFreePlace, FREE_CATS } = P;
const openAirPlace = it => P.openAir(it);
const { S, freshState } = st;
const { CITIES } = await import('../../src/data/cities.js');
const V587 = JSON.parse(readFileSync(new URL('./fixtures/ids-v587.json', import.meta.url), 'utf8'));   // los lugares de las 63 ciudades de la v58.7
const VIEJOS = new Set(Object.values(V587).flat());
// lo que todavía no existe no tiene que tirar la prueba entera: se anota como falla de esa verificación
const ex = f => { try { return f(); } catch (e) { return 'error: ' + e.message; } };
const valid = v => ex(() => P.priceValid(v));
const rep = v => (typeof v === 'string' ? JSON.stringify(v) : Object.is(v, -0) ? '-0' : String(v));

// =====================================================================
// B07 · precio válido
// =====================================================================
const VALORES = [[0, true], [12, true], [0.5, true], [1e6, true], [null, false], [undefined, false], [NaN, false], [-1, false], ['5', false], ['', false], [Infinity, false], [-Infinity, false], [true, false], [[], false], [{}, false]];
for (const [v, ok] of VALORES) t(ex(() => P.priceValid(v)) === ok, `B07 precio válido: ${rep(v)} → ${ok ? 'sí' : 'no (es «sin dato»)'}`, ex(() => P.priceValid(v)));
t(bud.priceKnown === P.priceValid || ex(() => [0, 12, null, NaN, -1, '5'].every(v => bud.priceKnown(v) === P.priceValid(v))) === true, 'B07 el presupuesto usa la misma regla de precio válido que el filtro «gratis»');

// de dónde viene el lugar × qué precio trae → qué tipo sale (lo que miran el filtro, las etiquetas, el planificador y el presupuesto)
const ORIGEN = {
  confirmado: v => ({ id: 'wd-Q1', cat: 'monumento', name: 'Iglesia de San Jorge', price: v, est: 'v', closed: [], city: 'madrid' }),
  estimado: v => ({ id: 'wd-Q2', cat: 'monumento', name: 'Iglesia de San Jorge', price: v, est: 'pv', closed: [], city: 'madrid' }),
  'estimado, parque': v => ({ id: 'wd-Q3', cat: 'parque', name: 'Parque Central', price: v, est: 'pv', closed: [], city: 'madrid' }),
  'a mano': v => ({ id: 'm-x', cat: 'museo', name: 'Un museo', price: v, closed: [], city: 'madrid' }),
  propio: v => ({ id: 'u1abc', cat: 'monumento', name: 'Mi lugar', price: v, mine: true, closed: [], city: 'madrid' }),
};
const ESPERADO = {   // [0, 12, inválido]
  confirmado: ['libre', 'pago', 'sinDato'],
  estimado: ['sinDato', 'estPago', 'sinDato'],
  'estimado, parque': ['estLibre', 'estPago', 'sinDato'],
  'a mano': ['libre', 'pago', 'sinDato'],
  propio: ['libre', 'pago', 'sinDato'],
};
const INVALIDOS = [null, undefined, NaN, -1, '5'];
for (const [origen, mk] of Object.entries(ORIGEN)) {
  const [e0, e12, eInv] = ESPERADO[origen];
  t(ex(() => priceKind(mk(0))) === e0, `B07 ${origen}: precio 0 → «${e0}»`, ex(() => priceKind(mk(0))));
  t(ex(() => priceKind(mk(12))) === e12, `B07 ${origen}: precio 12 → «${e12}»`, ex(() => priceKind(mk(12))));
  for (const v of INVALIDOS) t(ex(() => priceKind(mk(v))) === eInv, `B07 ${origen}: precio ${rep(v)} → «${eInv}» (nunca gratis, nunca de pago sin importe)`, ex(() => priceKind(mk(v))));
}
// y lo que lee el filtro «gratis» y el armado
for (const v of INVALIDOS) {
  for (const [origen, mk] of Object.entries(ORIGEN)) {
    t(ex(() => isFree(mk(v))) === false && ex(() => isFreePlace(mk(v))) === false, `B07 «gratis»: un lugar ${origen} con precio ${rep(v)} no es gratis (ni en el filtro ni en el armado)`, [ex(() => isFree(mk(v))), ex(() => isFreePlace(mk(v)))]);
  }
}
t(ex(() => isFreePlace({ id: 'r1', cat: 'restaurante', price: NaN })) === false && ex(() => isFreePlace({ id: 'r1', cat: 'restaurante', price: null })) === false && isFreePlace({ id: 'r2', cat: 'restaurante', price: 0 }) === true, 'B07 un restaurante: 0 es «sin entrada»; vacío o NaN no se da por gratis');

// el presupuesto: un lugar cuyo precio no vale no suma nada y cuenta como «sin precio»
const legs2 = () => ({ trip: { city: 'paris', days: 0, start: '2027-01-01', legs: [{ id: 'LP', city: 'paris', start: '2027-01-01', end: '2027-01-03', hotel: null }, { id: 'LR', city: 'roma', start: '2027-01-04', end: '2027-01-06', hotel: null }] } });
const reset = (over = {}) => { store.clear(); for (const k of Object.keys(S)) delete S[k]; Object.assign(S, { ...freshState(), onboarded: true, ...over }); };
const sintetico = (id, cat, price, est) => (D.BY_ID[id] = { id, cat, name: 'Lugar de prueba ' + id, city: 'paris', lat: 48.86, lng: 2.34, open: '09:00', close: '18:00', closed: [], visit: 60, ticket: false, price, desc: '', tip: '', est, wiki: null });
const lineasDe = (cat, price, est) => {
  const id = 'z-b07-' + cat + '-' + rep(price).replace(/\W/g, '_') + '-' + est;
  sintetico(id, cat, price, est);
  reset({ ...legs2(), assign: [{ uid: 'q1', id, day: 1 }], budget: { ...freshState().budget, people: 2 } });
  trip.syncTrip();
  const r = { place: bud.lines().filter(l => l.src === 'place'), unknown: bud.unknownPrices() };
  delete D.BY_ID[id];   // el lugar de prueba no queda en el catálogo
  return r;
};
for (const v of INVALIDOS) {
  const r = ex(() => lineasDe('monumento', v, 'v'));
  t(r.place && r.place.length === 0, `B07 presupuesto: un monumento confirmado con precio ${rep(v)} no suma nada`, r.place && r.place.map(l => l.amount));
  t(r.unknown === 1, `B07 presupuesto: …y cuenta como «sin precio» (el total es parcial)`, r.unknown);
  const rr = ex(() => lineasDe('restaurante', v, ''));
  t(rr.place && rr.place.length === 0, `B07 presupuesto: un restaurante con precio ${rep(v)} no suma nada`, rr.place && rr.place.map(l => l.amount));
}
{
  const r12 = ex(() => lineasDe('monumento', 12, 'v')), r0 = ex(() => lineasDe('monumento', 0, 'v'));
  t(r12.place && r12.place.length === 1 && r12.place[0].amount === 24 && r12.unknown === 0, 'B07 presupuesto: (control) un monumento de 12 por persona y 2 personas suma 24', r12);
  t(r0.place && r0.place.length === 0 && r0.unknown === 0, 'B07 presupuesto: (control) un monumento gratis confirmado no suma y no cuenta como «sin precio»', r0);
}

// una entrada sin importe propio toma el precio del lugar, pero solo si vale (si no, no suma y cuenta como «sin precio»)
const lineasDeEntrada = price => {
  const id = 'z-b07-tk-' + rep(price).replace(/\W/g, '_');
  sintetico(id, 'monumento', price, 'v');
  reset({ ...legs2(), assign: [], tickets: [{ id: 't1', placeId: id, date: '2027-01-02', qty: 2, price: null }] });
  trip.syncTrip();
  const r = { tk: bud.lines().filter(l => l.src === 'ticket'), unknown: bud.unknownPrices() };
  delete D.BY_ID[id];
  return r;
};
for (const v of [...INVALIDOS, Infinity]) {
  const r = ex(() => lineasDeEntrada(v));
  t(r.tk && r.tk.length === 0 && r.unknown === 1, `B07 entradas: una entrada sin importe para un lugar con precio ${rep(v)} no suma nada y cuenta como «sin precio»`, r);
}
{
  const r = ex(() => lineasDeEntrada(12));
  t(r.tk && r.tk.length === 1 && r.tk[0].amount === 24 && r.unknown === 0, 'B07 entradas: (control) con el precio del lugar en 12 y 2 entradas suma 24', r);
}

// el armado con tope de gasto por día: un precio que no vale cuesta 0 (no se sabe), no «infinito» ni un texto pegado al total
{
  const { autoPlan } = await import('../../src/lib/autoplan.js');
  const { perDayFrom, defaultPrefs } = await import('../../src/lib/prefs.js');
  const { getCity } = await import('../../src/data/cities.js');
  const PD = { ...perDayFrom(defaultPrefs().interests), paseo: 0, tienda: 0, excursion: 0 };
  const armar = price => {
    D.setCityData('madrid');
    const id = 'z-b07-plan-' + rep(price).replace(/\W/g, '_'), c = getCity('madrid');
    const guardados = D.ITEMS.splice(0, D.ITEMS.length);
    D.ITEMS.push(sintetico(id, 'monumento', price, 'v')); D.BY_ID[id].city = 'madrid'; D.BY_ID[id].lat = 40.4168; D.BY_ID[id].lng = -3.7038;
    try {
      const r = autoPlan({ start: '2027-03-01', dates: ['2027-03-01'], days: 1, perDay: { ...PD, monumento: 1 }, pace: 'normal', hotel: { lat: 40.4168, lng: -3.7038 }, maxMs: 600, center: { lat: c.center[1], lng: c.center[0] }, dayBudget: 5 });
      return r.assign.map(a => a.id);
    } finally { D.ITEMS.splice(0, D.ITEMS.length, ...guardados); delete D.BY_ID[id]; }
  };
  for (const v of [Infinity, '12', NaN, -1, null]) {
    const ids = ex(() => armar(v));
    t(Array.isArray(ids) && ids.some(id => id.startsWith('z-b07-plan-')), `B07 armado: con tope de gasto, un lugar con precio ${rep(v)} se arma igual (su costo es 0, no se sabe)`, ids);
  }
  const caro = ex(() => armar(12));
  t(Array.isArray(caro) && !caro.some(id => id.startsWith('z-b07-plan-')), 'B07 armado: (control) un lugar de 12 con tope de 5 por día no entra', caro);
  const barato = ex(() => armar(3));
  t(Array.isArray(barato) && barato.some(id => id.startsWith('z-b07-plan-')), 'B07 armado: (control) un lugar de 3 con tope de 5 por día entra', barato);
}

// el filtro «gratis» y el presupuesto dicen lo mismo en TODO el catálogo (63 ciudades)
{
  const todos = Object.values(D.BY_ID).filter(it => FREE_CATS.includes(it.cat));
  const malos = todos.filter(it => { const k = priceKind(it); return (isFreeKind(k) && it.price > 0) || (isPaidKind(k) && !(it.price > 0)) || (valid(it.price) !== true && k !== 'sinDato'); });
  t(todos.length > 4000, `B07 catálogo: ${todos.length} lugares con precio revisados`, todos.length);
  t(malos.length === 0, 'B07 catálogo: lo que el filtro da por gratis no cuesta nada, lo de pago cuesta y el precio inválido es «sin dato»', malos.slice(0, 5).map(it => it.id + ':' + it.price));
  const invalidos = Object.values(D.BY_ID).filter(it => valid(it.price) !== true);
  t(invalidos.length === 0, 'B07 catálogo: ningún lugar de las 63 ciudades tiene un precio vacío, NaN, negativo o de texto', invalidos.slice(0, 5).map(it => it.id));
}

// =====================================================================
// 0A · estado, fuente y fecha de horarios y precios (B09 / incidencia 98)
// confirmado = viene de la fuente · estimado = según el tipo de lugar · sin dato = no se sabe (nunca se da por gratis ni por «siempre abierto»)
// manual = cargado a mano, sin verificar · propio = lo cargaste vos
// =====================================================================
const E = await import('../../src/lib/estado.js').catch(e => ({ __error: e.message }));
const FU = await import('../../src/data/fuentes.js').catch(e => ({ __error: e.message }));
t(!E.__error && !FU.__error, '0A existen src/lib/estado.js y src/data/fuentes.js', [E.__error, FU.__error]);
const call = (f, ...a) => ex(() => E[f](...a));
const wd = (extra = {}) => ({ id: 'wd-Q9', cat: 'monumento', name: 'Iglesia de San Jorge', price: 0, open: '09:00', close: '18:00', closed: [], visit: 30, city: 'madrid', est: 'v', ...extra });

// ---- horario
const HORARIO = [
  ['importado con horario de OpenStreetMap', wd({ est: 'v' }), 'confirmado'],
  ['importado con horario estimado por tipo', wd({ est: 'hv' }), 'estimado'],
  ['importado con horario y precio estimados', wd({ est: 'hpv' }), 'estimado'],
  ['importado sin dato de horario (marca s)', wd({ est: 'hspv', open: '09:00', close: '19:00' }), 'sinDato'],
  ['restaurante importado con horario estimado', wd({ cat: 'restaurante', est: 'hv', meal: true }), 'estimado'],
  ['lugar armado a mano', { id: 'eiffel', cat: 'monumento', name: 'Torre Eiffel', price: 36, open: '09:30', close: '23:00', closed: [], city: 'paris' }, 'manual'],
  ['excursión armada a mano', { id: 'x-versalles', cat: 'excursion', name: 'Versalles', price: 20, open: '09:00', close: '18:00', closed: [], city: 'paris' }, 'manual'],
  ['lugar tuyo', { id: 'u1', cat: 'monumento', name: 'Mi café', mine: true, open: '00:00', close: '23:59', closed: [], city: 'madrid' }, 'propio'],
  ['paseo a pie', { id: 'w-paris1', cat: 'paseo', name: 'Paseo', km: 2, visit: 40, city: 'paris' }, null],
];
for (const [que, it, esp] of HORARIO) t(call('hoursState', it) === esp, `0A estado del horario: ${que} → ${esp}`, call('hoursState', it));

// ---- precio
const PRECIO = [
  ['importado, precio de OpenStreetMap', wd({ price: 12, est: 'v' }), 'confirmado'],
  ['importado, gratis confirmado', wd({ price: 0, est: 'v' }), 'confirmado'],
  ['importado, precio estimado', wd({ price: 12, est: 'pv' }), 'estimado'],
  ['importado, 0 estimado en una plaza (aire libre)', wd({ price: 0, est: 'pv', name: 'Plaza Mayor' }), 'estimado'],
  ['importado, 0 estimado en una iglesia (podría cobrar)', wd({ price: 0, est: 'pv' }), 'sinDato'],
  ['importado con precio vacío', wd({ price: null, est: 'v' }), 'sinDato'],
  ['armado a mano', { id: 'louvre', cat: 'museo', name: 'Louvre', price: 22, city: 'paris', closed: [] }, 'manual'],
  ['tuyo con importe', { id: 'u1', cat: 'monumento', name: 'Mi lugar', mine: true, price: 5, city: 'madrid', closed: [] }, 'propio'],
  ['tuyo con precio roto', { id: 'u2', cat: 'monumento', name: 'Mi lugar', mine: true, price: NaN, city: 'madrid', closed: [] }, 'sinDato'],
  ['restaurante (no lleva precio de entrada)', wd({ cat: 'restaurante', est: 'hv' }), null],
  ['paseo a pie', { id: 'w-paris1', cat: 'paseo', name: 'Paseo', city: 'paris' }, null],
];
for (const [que, it, esp] of PRECIO) t(call('priceState', it) === esp, `0A estado del precio: ${que} → ${esp}`, call('priceState', it));

// ---- fuente y fecha: por ciudad cuando es la misma descarga; por lugar solo si alguien lo verificó a mano
const dia = c => ex(() => FU.FUENTES[c].fecha);
t(dia('madrid') === '2026-12-11' && dia('paris') === '2026-12-11' && dia('salzburgo') === '2026-12-11', '0A fuentes: las 13 primeras ciudades se bajaron el 11/12/2026', [dia('madrid'), dia('paris'), dia('salzburgo')]);
t(dia('londres') === '2026-12-12' && dia('oporto') === '2026-12-12' && dia('kotor') === '2026-12-12', '0A fuentes: las otras 50 ciudades se bajaron el 12/12/2026', [dia('londres'), dia('oporto'), dia('kotor')]);
{
  const ready = ex(() => CITIES.filter(c => c.ready).map(c => c.id).filter(c => D.cityItems(c).some(x => /^wd-/.test(x.id))));
  const sin = Array.isArray(ready) ? ready.filter(c => !(FU.FUENTES && FU.FUENTES[c] && /^\d{4}-\d\d-\d\d$/.test(FU.FUENTES[c].fecha) && FU.FUENTES[c].origen)) : ready;
  t(Array.isArray(ready) && ready.length >= 60 && sin.length === 0, `0A fuentes: las ${Array.isArray(ready) ? ready.length : '?'} ciudades con datos importados tienen fecha de descarga y origen`, sin);
}
t(call('sourceOf', wd({ est: 'v' }), 'horario').fuente === 'OpenStreetMap' && call('sourceOf', wd({ est: 'v' }), 'horario').fecha === '2026-12-11', '0A fuente del horario confirmado: OpenStreetMap, con la fecha de la ciudad', call('sourceOf', wd({ est: 'v' }), 'horario'));
t(call('sourceOf', wd({ est: 'hv', city: 'londres' }), 'horario').fuente === 'Estimación según el tipo de lugar' && call('sourceOf', wd({ est: 'hv', city: 'londres' }), 'horario').fecha === '2026-12-12', '0A fuente del horario estimado: según el tipo de lugar, con la fecha de la ciudad (londres: 12/12)', call('sourceOf', wd({ est: 'hv', city: 'londres' }), 'horario'));
t(call('sourceOf', wd({ est: 'hspv' }), 'horario').fuente === 'Sin dato' && call('sourceOf', wd({ est: 'hspv' }), 'horario').fecha === null, '0A fuente del horario sin dato: «Sin dato», sin fecha', call('sourceOf', wd({ est: 'hspv' }), 'horario'));
t(call('sourceOf', { id: 'eiffel', cat: 'monumento', price: 36, city: 'paris', closed: [] }, 'precio').fuente === 'Cargado a mano' && call('sourceOf', { id: 'eiffel', cat: 'monumento', price: 36, city: 'paris', closed: [] }, 'precio').fecha === null, '0A fuente de lo armado a mano: «Cargado a mano», sin fecha (no se verificó)');
t(call('sourceOf', { id: 'u1', cat: 'monumento', mine: true, price: 5, city: 'madrid', closed: [] }, 'precio').fuente === 'Cargado por vos', '0A fuente de lo tuyo: «Cargado por vos»');
t(call('sourceOf', { id: 'w-paris1', cat: 'paseo', city: 'paris' }, 'horario') === null, '0A un paseo no tiene fuente de horario');
// verificado a mano: pisa al estado y trae su propia fuente y fecha
{
  const it = wd({ id: 'wd-QVERIF', est: 'hpv', city: 'londres', price: 12 });
  const antes = [call('hoursState', it), call('priceState', it)];
  const ver = FU.VERIFICADO; if (ver) ver['wd-QVERIF'] = { fuente: 'Web oficial del museo', fecha: '2026-12-20', horario: true };
  const desp = [call('hoursState', it), call('priceState', it), call('sourceOf', it, 'horario'), call('sourceOf', it, 'precio')];
  if (ver) delete ver['wd-QVERIF'];
  t(antes[0] === 'estimado' && desp[0] === 'confirmado' && desp[1] === antes[1], '0A verificado a mano: el horario pasa a confirmado y el precio no cambia', [antes, desp]);
  t(desp[2] && desp[2].fuente === 'Web oficial del museo' && desp[2].fecha === '2026-12-20' && desp[3] && desp[3].fecha === '2026-12-12', '0A verificado a mano: el horario trae su fuente y su fecha; el precio sigue con los de la ciudad', desp);
}

// ---- cómo se ve: la etiqueta del horario y la línea de datos de la ficha
const SUF = [[wd({ est: 'v' }), ''], [wd({ est: 'hv' }), '(estimado)'], [wd({ est: 'hspv' }), '(sin confirmar)'], [{ id: 'eiffel', cat: 'monumento', price: 36, city: 'paris', closed: [] }, '(aprox.)'], [{ id: 'u1', cat: 'monumento', mine: true, city: 'madrid', closed: [] }, '']];
for (const [it, esp] of SUF) t(call('hoursSuffix', it) === esp, `0A etiqueta del horario (${call('hoursState', it)}): «${esp}»`, call('hoursSuffix', it));
{
  const l1 = call('datosLine', wd({ est: 'hpv', city: 'londres', price: 12 }));
  t(typeof l1 === 'string' && /Horario: estimado según el tipo de lugar/.test(l1) && /Precio: estimado según el tipo de lugar/.test(l1) && /Datos del 12\/12\/2026/.test(l1) && /confirmalos/.test(l1), '0A línea de datos de la ficha: dice qué es estimado y la fecha de la descarga', l1);
  const l2 = call('datosLine', wd({ est: 'v', price: 12 }));
  t(/Horario: confirmado en OpenStreetMap/.test(l2) && /Precio: confirmado en OpenStreetMap/.test(l2) && /Datos del 11\/12\/2026/.test(l2), '0A línea de datos de la ficha: lo confirmado dice su fuente (OpenStreetMap) y la fecha', l2);
  const l3 = call('datosLine', wd({ est: 'hspv', open: '09:00', close: '19:00' }));
  t(/Horario: sin dato \(el plan usa de 09:00 a 19:00\)/.test(l3) && /Precio: sin dato/.test(l3), '0A línea de datos de la ficha: el horario sin dato avisa qué ventana usa el plan', l3);
  const l4 = call('datosLine', { id: 'eiffel', cat: 'monumento', price: 36, open: '09:30', close: '23:00', city: 'paris', closed: [] });
  t(/cargados? a mano, sin verificar/.test(l4) && !/Datos del/.test(l4), '0A línea de datos de la ficha: lo armado a mano dice que no está verificado y no inventa fecha', l4);
  t(call('datosLine', { id: 'u1', cat: 'monumento', mine: true, city: 'madrid', closed: [] }) === '' && call('datosLine', { id: 'w-paris1', cat: 'paseo', city: 'paris' }) === '', '0A línea de datos: un lugar tuyo y un paseo a pie no la llevan');
  const l5 = call('datosLine', wd({ cat: 'restaurante', est: 'hv', meal: true }));
  t(/Horario: estimado/.test(l5) && !/Precio/.test(l5), '0A línea de datos: un restaurante habla del horario, no del precio de entrada', l5);
}

// ---- informe por ciudad (cuenta cada estado; lo que no aplica no se cuenta)
{
  const items = [wd({ id: 'wd-Q1', est: 'v', price: 12 }), wd({ id: 'wd-Q2', est: 'hpv', price: 0 }), wd({ id: 'wd-Q3', est: 'hspv', price: 0, open: '09:00', close: '19:00' }), { id: 'eiffel', cat: 'monumento', price: 36, city: 'madrid', closed: [] }, { id: 'u1', cat: 'monumento', mine: true, price: 3, city: 'madrid', closed: [] }, { id: 'w-1', cat: 'paseo', city: 'madrid' }, wd({ id: 'wd-Q4', cat: 'restaurante', est: 'hv' })];
  const r = call('resumenCiudad', items), H = (r && r.horario) || {}, Pr = (r && r.precio) || {};
  t(r && r.lugares === 6 && H.confirmado === 1 && H.estimado === 2 && H.sinDato === 1 && H.manual === 1 && H.propio === 1, '0A informe: cuenta los horarios por estado (el paseo no cuenta)', r);
  t(Pr.confirmado === 1 && Pr.estimado === 0 && Pr.sinDato === 2 && Pr.manual === 1 && Pr.propio === 1 && Pr.total === 5, '0A informe: cuenta los precios por estado (el restaurante y el paseo no llevan precio)', r);
}
{
  const malas = [];
  for (const c of CITIES.filter(x => x.ready).map(x => x.id)) {
    const lista = D.cityItems(c); const r = call('resumenCiudad', lista);
    if (!r || typeof r !== 'object') { malas.push(c); continue; }
    const sh = Object.entries(r.horario || {}).filter(([k]) => k !== 'total').reduce((a, [, v]) => a + v, 0), sp = Object.entries(r.precio || {}).filter(([k]) => k !== 'total').reduce((a, [, v]) => a + v, 0);
    if (sh !== r.lugares || (r.horario || {}).total !== r.lugares || sp !== (r.precio || {}).total) malas.push(c + ':' + sh + '/' + r.lugares + '/' + sp + '/' + (r.precio || {}).total);
  }
  t(malas.length === 0, '0A informe: en las 63 ciudades los estados suman el total de lugares', malas.slice(0, 5));
}

// =====================================================================
// 0A · lo que queda en los datos de las 63 ciudades después de aplicar las reglas del importador (B09)
// =====================================================================
{
  const todos = Object.values(D.BY_ID).filter(it => it.cat !== 'paseo' && !it.mine);
  const min = h => { const [a, b] = String(h).split(':').map(Number); return a * 60 + b; };
  const sinHorario = todos.filter(it => !/^\d\d:\d\d$/.test(it.open) || !/^\d\d:\d\d$/.test(it.close));
  t(sinHorario.length === 0, `0A datos: los ${todos.length} lugares tienen abre y cierra con formato HH:MM`, sinHorario.slice(0, 5).map(it => it.id));
  const alReves = todos.filter(it => min(it.close) <= min(it.open));
  t(alReves.length === 0, '0A datos: ningún lugar cierra a la misma hora que abre ni antes', alReves.slice(0, 5).map(it => it.id + ' ' + it.open + '-' + it.close));
  const madrugada = todos.filter(it => min(it.open) < 360 && !(it.open === '00:00' && it.close === '23:59'));   // (las 24 horas son otra cosa)
  // Revisados uno por uno: parques, y la central hidroeléctrica de Birsfelden (Basilea, etapa 1), cuyo paso público dice «05:00–22:00» en OpenStreetMap
  const REVISADOS = ['wd-Q1786069'];
  const raros = madrugada.filter(it => it.cat !== 'parque' && !REVISADOS.includes(it.id));
  t(madrugada.length >= 1 && madrugada.length <= 8 && raros.length === 0, `0A datos: los pocos lugares que abren antes de las 06:00 (${madrugada.length}) son parques o están revisados uno por uno (la central de Birsfelden); la capilla de Oporto ya no`, madrugada.map(it => it.id + ' ' + it.name + ' ' + it.open));
  const cierraTemprano = todos.filter(it => min(it.close) <= 360);
  t(cierraTemprano.length === 0, '0A datos: ningún lugar cierra de madrugada (06:00 o antes)', cierraTemprano.slice(0, 5).map(it => it.id));
  const capilla = D.BY_ID['wd-Q9695712'];
  t(capilla && capilla.open === '09:00' && capilla.close === '18:00' && capilla.closed.length === 0 && /h/.test(capilla.est), '0A datos: la Capilla de las Almas (Oporto) usa el horario del tipo (09:00–18:00), marcado como estimado', capilla);
  const conS = todos.filter(it => /^wd-/.test(it.id) && String(it.est).includes('s'));
  const conSviejos = conS.filter(it => VIEJOS.has(it.id)), conSnuevos = conS.filter(it => !VIEJOS.has(it.id)), nuevosWd = todos.filter(it => /^wd-/.test(it.id) && !VIEJOS.has(it.id));
  t(conSviejos.length >= 150 && conSviejos.length <= 300, `0A datos: ${conSviejos.length} lugares sin dato de horario en las ciudades de la v58.7 (teatros, óperas, salas, casas…) con la ventana de 09:00 a 19:00`, conSviejos.length);
  t(conSnuevos.length <= Math.ceil(nuevosWd.length * 0.08), `0A datos: en lo que se sumó después (${nuevosWd.length} lugares) los sin dato de horario son ${conSnuevos.length}, no más del 8 %`, [conSnuevos.length, nuevosWd.length]);
  const malS = conS.filter(it => it.open !== '09:00' || it.close !== '19:00' || !String(it.est).includes('h') || it.cat !== 'monumento' || openAirPlace(it));
  t(malS.length === 0, '0A datos: todo «sin dato» tiene 09:00–19:00, la marca de horario estimado, es un monumento y no es de aire libre por su nombre', malS.slice(0, 5).map(it => it.id + ' ' + it.name));
  const tip = conS.filter(it => !/Sin horario conocido: el plan usa de 09:00 a 19:00/.test(it.tip));
  t(tip.length === 0, '0A datos: todos esos lugares avisan en la ficha «Sin horario conocido…»', tip.slice(0, 3).map(it => it.id));
  const estados = todos.reduce((a, it) => { const h = call('hoursState', it); a[h] = (a[h] || 0) + 1; return a; }, {});
  t(estados.sinDato === conS.length && estados.confirmado > 800 && estados.estimado > 2000 && estados.manual > 300, '0A datos: el censo de estados de horario cierra (sin dato = marca s; confirmado, estimado y a mano con sus órdenes de magnitud)', estados);
  // un lugar 24 h con horario estimado y que no es de aire libre por nombre sigue existiendo: es de un tipo de aire libre (plaza, puente, colina…), no un monumento o un teatro sin dato
  const abiertosMonumento = todos.filter(it => /^wd-/.test(it.id) && it.open === '00:00' && it.close === '23:59' && /h/.test(it.est) && !openAirPlace(it) && /\b(teatro|opera|ópera|theat|theatre|concert|konzert|filarmón|filarmon)\b/i.test(it.name));
  t(abiertosMonumento.length === 0, '0A datos: ningún teatro, ópera o sala de conciertos queda abierto las 24 h por falta de dato', abiertosMonumento.slice(0, 5).map(it => it.id + ' ' + it.name));
}

done();
