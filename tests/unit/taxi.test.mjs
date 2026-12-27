// v58.56 · Caminatas 5A: taxi o app de viajes como forma de moverse.
// Cubre la preferencia «¿Cómo te vas a mover?», el modo «taxi» del armado, las tarifas oficiales, el rango de precio y la línea del Presupuesto.
import { store, t, done } from './fakeenv.mjs';
const prefs = await import('../../src/lib/prefs.js');
const { cleanPrefs, defaultPrefs, moveMode, MOVE_TXT, MOVE_HINT } = prefs;

// ---- a) la preferencia
t(!('move' in defaultPrefs()), '58.56: de entrada no hay forma de moverse elegida (queda en automático)', defaultPrefs());
t(cleanPrefs({ move: 'taxi' }).move === 'taxi' && cleanPrefs({ move: 'publico' }).move === 'publico', '58.56: «taxi» y «publico» se guardan', [cleanPrefs({ move: 'taxi' }), cleanPrefs({ move: 'publico' })]);
// v58.57 (Caminatas 5C): «auto» dejó de ser una forma desconocida (es la tercera opción: tests/unit/auto.test.mjs prueba que se guarda). En su lugar
// la lista prueba otra palabra que la app no conoce («bici») y «AUTO» en mayúsculas.
for (const raro of ['bici', 'AUTO', '', null, 3, {}, 'TAXI']) t(!('move' in cleanPrefs({ move: raro })), `58.56: una forma de moverse desconocida (${JSON.stringify(raro)}) se descarta`, cleanPrefs({ move: raro }));
t(typeof moveMode === 'function' && moveMode({ fitness: 1 }) === 'taxi', '58.56: sin elegir, el nivel 1 de caminata va en taxi', moveMode && moveMode({ fitness: 1 }));
for (const f of [2, 3, 6, 10, undefined, 'x']) t(moveMode({ fitness: f }) === 'publico', `58.56: sin elegir, el nivel ${f} va en transporte público`, moveMode({ fitness: f }));
t(moveMode({ fitness: 1, move: 'publico' }) === 'publico', '58.56: la elección expresa prevalece: nivel 1 con transporte público');
t(moveMode({ fitness: 9, move: 'taxi' }) === 'taxi', '58.56: …y nivel 9 con taxi');
t(moveMode({ fitness: 1, move: 'cualquiera' }) === 'taxi' && moveMode(null) === 'publico', '58.56: un valor roto o un perfil vacío caen en lo automático', [moveMode({ fitness: 1, move: 'cualquiera' }), moveMode(null)]);
t(MOVE_TXT && MOVE_TXT.publico === 'A pie y en transporte público' && MOVE_TXT.taxi === 'Taxi o app', '58.56: los textos de las dos opciones', MOVE_TXT);
t(MOVE_HINT && MOVE_HINT.taxi === 'Los tramos largos, en taxi o app', '58.56: el subtítulo de «Taxi o app»', MOVE_HINT);

// ---- b) el armado (src/lib/optimizer.js)
import '../support/cargar-todo.mjs';
const st = await import('../../src/lib/state.js'), trip = await import('../../src/lib/trip.js'), opt = await import('../../src/lib/optimizer.js');
const { S, freshState } = st;
const reset = (p = {}, city = 'paris') => { store.clear(); for (const k of Object.keys(S)) delete S[k]; const f = freshState(); Object.assign(S, { ...f, onboarded: true, prefs: { ...f.prefs, ...p }, trip: { city, days: 0, start: '2027-01-19', legs: [{ id: 'LP', city, start: '2027-01-19', end: '2027-01-22', hotel: null }] } }); trip.syncTrip(); };
const sim = (a, b, p, city, legPrefs) => { reset(p, city); if (legPrefs) S.legPrefs = legPrefs(opt.legKey); return opt.simulate([a, b], opt.makeCtx(S, 1)); };
const leg = (...a) => sim(...a).steps[1].leg;

t(typeof opt.taxiMinutes === 'function' && opt.taxiMinutes(2) === 16, '58.56: 2 km en línea recta en taxi: 5 de espera + 2,6 km a 20 km/h + 3 = 16 min', opt.taxiMinutes && opt.taxiMinutes(2));
t(opt.taxiMinutes(0.5) === 10 && opt.taxiMinutes(10) === 47, '58.56: …500 m son 10 min y 10 km son 47', [opt.taxiMinutes(0.5), opt.taxiMinutes(10)]);
t(opt.TUNE.taxiWait === 5 && opt.TUNE.taxiSpeed === 20 && opt.TUNE.taxiExtra === 3 && opt.TUNE.taxiDetour === 1.3, '58.56: las constantes del taxi (espera 5, 20 km/h, 3 de más, recorrido 1,3)', opt.TUNE);

// Notre-Dame → Sainte-Chapelle: 0,58 km. Nivel 1 (tope 0,3) y nivel 2 (tope 0,5) no lo caminan; el nivel 3 (tope 0,8), sí.
let l = leg('notredame', 'saintechapelle', { fitness: 1 });
t(l.mode === 'taxi' && l.label === 'taxi o app', '58.56: nivel 1 sin elegir: el tramo que no se camina va en taxi', [l.mode, l.label]);
t(l.min === opt.taxiMinutes(l.straight) && l.km === l.straight, '58.56: …con los minutos del taxi (los km del tramo son la línea recta, como en transporte)', [l.min, l.straight, l.km]);
t(Number.isFinite(l.walkMin) && Number.isFinite(l.transitMin) && !l.forced, '58.56: …guarda cuánto sería a pie y en transporte, y no figura como elegido a mano', [l.walkMin, l.transitMin, l.forced]);
l = leg('notredame', 'saintechapelle', { fitness: 1, move: 'publico' });
t(l.mode === 'transit', '58.56: nivel 1 con «transporte público» elegido: va en transporte', l.mode);
l = leg('notredame', 'saintechapelle', { fitness: 2 });
t(l.mode === 'transit', '58.56: nivel 2 sin elegir: sigue en transporte público', l.mode);
l = leg('notredame', 'saintechapelle', { fitness: 2, move: 'taxi' });
t(l.mode === 'taxi', '58.56: nivel 2 con «Taxi o app» elegido: va en taxi', l.mode);
l = leg('notredame', 'saintechapelle', { fitness: 3, move: 'taxi' });
t(l.mode === 'walk', '58.56: «Taxi o app» no cambia lo que se camina: el nivel 3 sigue caminando 580 m', l.mode);
for (const priority of ['ahorrar', 'equilibrado', 'comodidad']) {
  const a = leg('louvre', 'orangerie', { fitness: 6, priority }).mode, b = leg('louvre', 'orangerie', { fitness: 6, priority, move: 'taxi' }).mode;
  t(a === 'walk' ? b === 'walk' : b === 'taxi', `58.56: nivel 6, ${priority}: con taxi se camina lo mismo que sin taxi (Louvre → Orangerie)`, [a, b]);
}
// el máximo del día: los tramos que pasan a no caminarse van al modo de movilidad elegido
{
  reset({ fitness: 1, move: 'taxi' });
  const ids = ['notredame', 'saintechapelle', 'conciergerie', 'louvre', 'orsay'];
  const r = opt.simulate(ids, opt.makeCtx(S, 1)), legs = r.steps.map(s => s.leg).filter(Boolean);
  t(legs.length >= 3 && legs.every(x => x.mode === 'walk' || x.mode === 'taxi'), '58.56: un día de nivel 1 con taxi no tiene tramos en transporte público', legs.map(x => x.mode));
  t(legs.filter(x => x.capped).every(x => x.mode === 'taxi'), '58.56: …y lo que el máximo del día saca de «a pie» pasa a taxi', legs.map(x => [x.mode, !!x.capped]));
  t(r.transitLegs === legs.filter(x => x.mode !== 'walk').length, '58.56: los tramos en taxi cuentan en «tramos» del día', [r.transitLegs, legs.map(x => x.mode)]);
}
// a mano, por tramo
const { BY_ID } = await import('../../src/data/index.js');
const clave = (a, b) => opt.legKey(BY_ID[a], BY_ID[b]);
l = leg('notredame', 'saintechapelle', { fitness: 6 }, 'paris', () => ({ [clave('notredame', 'saintechapelle')]: 'taxi' }));
t(l.mode === 'taxi' && l.forced === true, '58.56: «Ir en taxi» a mano en un tramo: va en taxi y figura como elegido a mano', [l.mode, l.forced]);
l = leg('notredame', 'saintechapelle', { fitness: 1, move: 'taxi' }, 'paris', () => ({ [clave('notredame', 'saintechapelle')]: 'transit' }));
t(l.mode === 'transit' && l.forced === true, '58.56: «Usar transporte público» a mano le gana a la preferencia «Taxi o app»', [l.mode, l.forced]);
l = leg('notredame', 'saintechapelle', { fitness: 1, move: 'taxi' }, 'paris', () => ({ [clave('notredame', 'saintechapelle')]: 'walk' }));
t(l.mode === 'walk' && l.forced === true, '58.56: …e «Ir a pie» también', [l.mode, l.forced]);
// lo que no cambia: más de 10 km sigue en tren
l = leg('vincennes', 'citroen', { fitness: 1, move: 'taxi' });
t(l.straight > 10 && l.mode === 'train', '58.56: un tramo de más de 10 km sigue en tren, con taxi o sin taxi', [l.straight, l.mode]);
// Venecia: sin taxi
l = leg('v-marcos', 'v-rialto', { fitness: 1 }, 'venecia');
t(l.mode === 'transit', '58.56: Venecia, nivel 1: no hay taxi, el tramo va en transporte', l.mode);
l = leg('v-marcos', 'v-rialto', { fitness: 1, move: 'taxi' }, 'venecia');
t(l.mode === 'transit', '58.56: Venecia con «Taxi o app» elegido: tampoco', l.mode);
l = leg('v-marcos', 'v-rialto', { fitness: 6 }, 'venecia', () => ({ [clave('v-marcos', 'v-rialto')]: 'taxi' }));
t(l.mode === 'transit' && l.forced === true, '58.56: Venecia con un «taxi» a mano guardado (un viaje que cambió de ciudad): va en transporte', [l.mode, l.forced]);
// un valor desconocido guardado en un tramo no rompe el armado
l = leg('notredame', 'saintechapelle', { fitness: 6 }, 'paris', () => ({ [clave('notredame', 'saintechapelle')]: 'relaxed' }));
t(['walk', 'transit'].includes(l.mode), '58.56: una elección de tramo desconocida («relaxed») se lee como siempre', l.mode);
// el costo del armado: un tramo en taxi «molesta» lo mismo que uno en transporte
{
  const a = sim('notredame', 'saintechapelle', { fitness: 1, move: 'publico' }), b = sim('notredame', 'saintechapelle', { fitness: 1, move: 'taxi' });
  const da = a.cost - a.travel, db = b.cost - b.travel;
  t(Math.abs(da - db) < 1e-6, '58.56: fuera del tiempo de viaje, el costo del día es el mismo en taxi que en transporte (misma «molestia» por tramo)', [da, db]);
}
// el plan guardado en memoria no mezcla las dos formas de moverse: planDay() devuelve el orden del día y lo guarda por una clave;
// con la misma clave devuelve el MISMO arreglo, y con otra forma de moverse tiene que calcularlo de nuevo (otro arreglo)
{
  const ids = ['notredame', 'saintechapelle', 'louvre'];
  reset({ fitness: 1, move: 'publico' });
  const p1 = opt.planDay(ids, opt.makeCtx(S, 1)), p1b = opt.planDay(ids, opt.makeCtx(S, 1));
  reset({ fitness: 1, move: 'taxi' });
  const p2 = opt.planDay(ids, opt.makeCtx(S, 1));
  reset({ fitness: 1 });
  const p3 = opt.planDay(ids, opt.makeCtx(S, 1));
  t(p1 === p1b && p1 !== p2, '58.56: planDay() distingue la forma de moverse (no devuelve el plan guardado de la otra)', [p1 === p1b, p1 !== p2]);
  t(p3 === p2, '58.56: …y el nivel 1 sin elegir comparte el plan con «Taxi o app» (es la misma forma de moverse)', p3 === p2);
}

// ---- c) el aviso «según tu preferencia de caminata» también vale para un tramo en taxi
const { porTopeDeTramo } = await import('../../src/lib/caminata.js');
// se compara con lo que tarda el TAXI (min), no con el transporte público: el taxi suele ser más rápido en tramos de 1 km o más
t(porTopeDeTramo({ mode: 'taxi', walkMin: 8, transitMin: 12, min: 9 }) === true, '58.56: un tramo en taxi que a pie llegaba igual o antes que en taxi: «según tu preferencia de caminata»');
t(porTopeDeTramo({ mode: 'taxi', walkMin: 11, transitMin: 12, min: 9 }) === false, '58.56: …no si el taxi llega antes que ir a pie, aunque el transporte público tardara más');
t(porTopeDeTramo({ mode: 'taxi', walkMin: 8, transitMin: 12, min: 9, forced: true }) === false && porTopeDeTramo({ mode: 'walk', walkMin: 8, transitMin: 12, min: 8 }) === false, '58.56: …no si fue elegido a mano, ni si se camina');

// ---- d) las tarifas (src/data/taxi.js)
const { TAXI_CIUDAD, TAXI_PAIS, PAISES_CON_MEDIANA } = await import('../../src/data/taxi.js');
const { CITIES, getCity } = await import('../../src/data/cities.js');
const { MONEDAS, isoOf } = await import('../../src/data/monedas.js');
const esFecha = s => /^\d{4}(-\d{2}(-\d{2})?)?$/.test(s);
const malas = [];
const revisar = (id, x) => {
  const e = [];
  if (!MONEDAS[x.cur]) e.push('moneda');
  if (!/^https:\/\/[a-z0-9.-]+\//.test(x.fuente || '')) e.push('fuente');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(x.visto || '')) e.push('visto');
  if (!(typeof x.norma === 'string' && x.norma.length > 10)) e.push('norma');
  if (!(x.desde === null || esFecha(x.desde))) e.push('desde');
  if (!(typeof x.min === 'number' && x.min >= 0)) e.push('min');
  if (x.tipico) {
    if (!(Array.isArray(x.tipico) && x.tipico.length >= 2 && x.tipico.every((r, i) => r.length === 3 && r[0] > 0 && r[1] > 0 && r[2] >= r[1] && (!i || r[0] > x.tipico[i - 1][0])))) e.push('tipico');
  } else {
    if (!(x.ini > 0)) e.push('ini');
    const bandas = Array.isArray(x.km) ? x.km : [[null, x.km]];
    if (!(bandas.length && bandas.every((b, i) => b[1] > 0 && (i === bandas.length - 1 ? b[0] === null : b[0] > 0 && (!i || b[0] > bandas[i - 1][0]))))) e.push('km');
    if (!(x.incl === undefined || (x.incl > 0 && x.incl <= 5000))) e.push('incl');
    if (!(x.pmin === undefined || x.pmin > 0)) e.push('pmin');
  }
  if (e.length) malas.push([id, e]);
};
for (const [id, x] of Object.entries(TAXI_CIUDAD)) {
  revisar(id, x);
  const c = CITIES.find(k => k.id === id);
  if (!c) malas.push([id, ['no es una ciudad del catálogo']]); else if (isoOf(c.cur) !== x.cur) malas.push([id, ['moneda distinta de la de la ciudad']]);
}
for (const [pais, x] of Object.entries(TAXI_PAIS)) {
  revisar(pais, x);
  const cs = CITIES.filter(k => k.country === pais);
  if (!cs.length) malas.push([pais, ['no es un país del catálogo']]); else if (cs.some(c => isoOf(c.cur) !== x.cur)) malas.push([pais, ['moneda distinta de la de sus ciudades']]);
}
t(!malas.length, '58.56: cada tarifa trae moneda, fuente (https), fecha de lectura, norma, vigencia y números coherentes, y es de una ciudad o un país del catálogo', malas);
// (4 países, no 5: Grecia quedó en espera tras la revisión independiente; ver abajo)
t(Object.keys(TAXI_CIUDAD).length >= 34 && Object.keys(TAXI_PAIS).length >= 4, '58.56: hay al menos 34 ciudades y 4 países con tarifa oficial leída', [Object.keys(TAXI_CIUDAD).length, Object.keys(TAXI_PAIS).length]);
t(!TAXI_CIUDAD.venecia && !TAXI_CIUDAD.paris, '58.56: Venecia no tiene taxi y París todavía no tiene tarifa verificada: ninguna figura en la tabla');
// Países donde cada ciudad fija su tarifa: una ciudad sin tarifa propia usa la referencia de su país (la mediana de sus ciudades leídas; si hay una sola,
// esa). Al principio hacían falta al menos dos ciudades leídas. Franco pidió el 26/12/2026 que ningún país quede sin un estimado («Podes hacer un
// promedio y dejar los 29 países sin tarifas con algo estimado? Un promedio con los datos que ya tenes»): Francia, Suiza, Chequia y Hungría usan su
// única ciudad leída, que es mejor referencia que un promedio de toda Europa.
const UNA = { 'Francia': 'lyon', 'Suiza': 'ginebra', 'Chequia': 'praga', 'Hungría': 'budapest' };
for (const p of PAISES_CON_MEDIANA) {
  const ids = Object.keys(TAXI_CIUDAD).filter(id => getCity(id).country === p && !TAXI_CIUDAD[id].tipico);
  t(!TAXI_PAIS[p] && (ids.length >= 2 || (ids.length === 1 && ids[0] === UNA[p])), `58.56: ${p} usa la referencia de sus ciudades leídas (${ids.length}) y no tiene tarifa nacional`, ids);
}
t(Object.keys(UNA).every(p => PAISES_CON_MEDIANA.includes(p)), '58.56: Francia, Suiza, Chequia y Hungría (una sola ciudad leída) la usan como referencia del país', PAISES_CON_MEDIANA);

// ---- e) el precio (src/lib/taxi.js)
const tx = await import('../../src/lib/taxi.js');
const { baseDe, rangoDe, vehiculos, hayTaxi, precioTaxi, textoRango, lineasDeTaxi } = tx;
const cerca = (a, b, eps = 0.005) => Math.abs(a - b) < eps;
t(cerca(baseDe(TAXI_CIUDAD.madrid, 5, 15), 9.55), '58.56: Madrid, 5 km: 2,55 + 5 × 1,40 = 9,55 €', baseDe(TAXI_CIUDAD.madrid, 5, 15));
t(cerca(baseDe(TAXI_CIUDAD.roma, 1, 3), 9), '58.56: Roma, 1 km: 4,83 € queda en la carrera mínima de 9 €', baseDe(TAXI_CIUDAD.roma, 1, 3));
t(cerca(baseDe(TAXI_CIUDAD.roma, 8, 24), 3.5 + 5.26 * 1.33 + 2.74 * 1.45), '58.56: Roma, 8 km: 5,26 km a 1,33 y el resto a 1,45', baseDe(TAXI_CIUDAD.roma, 8, 24));
t(cerca(baseDe(TAXI_CIUDAD.munich, 2, 6), 5.9 + (2 - 0.074) * 2.7), '58.56: Múnich, 2 km: los 74 m incluidos no se cobran dos veces', baseDe(TAXI_CIUDAD.munich, 2, 6));
t(cerca(baseDe(TAXI_CIUDAD.innsbruck, 0.8, 2), 8.25) && cerca(baseDe(TAXI_CIUDAD.gante, 2.9, 9), 10), '58.56: dentro de la distancia incluida se paga solo el importe inicial (Innsbruck, Gante)', [baseDe(TAXI_CIUDAD.innsbruck, 0.8, 2), baseDe(TAXI_CIUDAD.gante, 2.9, 9)]);
t(cerca(baseDe(TAXI_CIUDAD.dresde, 6, 18), 5.3 + 4 * 3.2 + 2 * 2.7), '58.56: Dresde, 6 km: 4 km a 3,20 y 2 km a 2,70', baseDe(TAXI_CIUDAD.dresde, 6, 18));
t(cerca(baseDe(TAXI_CIUDAD.nuremberg, 3, 9), 4.9 + (1 - 0.059) * 5.1 + 2 * 2.7), '58.56: Núremberg, 3 km: el primer km (menos lo incluido) a 5,10 y el resto a 2,70', baseDe(TAXI_CIUDAD.nuremberg, 3, 9));
// Países Bajos: el minuto se suma al km. Con los máximos de 2026 (4,31 + 3,17 + 0,52) la cuenta da los 34,30 € del ejemplo oficial; desde la revisión
// independiente se cargan los de 2027 (abajo, «revisión I5»), así que acá se prueba la fórmula con los números de 2026 escritos a mano.
t(cerca(baseDe({ ini: 4.31, km: 3.17, pmin: 0.52, min: 0 }, 7, 15), 34.30), '58.56: Países Bajos, 7 km en 15 min con los máximos de 2026: da los 34,30 € del ejemplo oficial (el minuto se suma)', baseDe({ ini: 4.31, km: 3.17, pmin: 0.52, min: 0 }, 7, 15));
t(cerca(baseDe(TAXI_PAIS.Portugal, 5, 15), 2.05 + 3 + 5.55), '58.56: Portugal, 5 km en 15 min: bandeirada + km + minutos', baseDe(TAXI_PAIS.Portugal, 5, 15));
t(cerca(baseDe(TAXI_CIUDAD.budapest, 4, 12), 1300 + 4 * 520), '58.56: Budapest no suma el minuto (la norma leída no dice que corra junto con la distancia)', baseDe(TAXI_CIUDAD.budapest, 4, 12));

let r = rangoDe(9.55, 'EUR', 0);
t(r.lo === 8 && r.hi === 13, '58.56: rango de 9,55 €: de 8 (−15 %, hacia abajo) a 13 (+35 %, hacia arriba)', r);
r = rangoDe(9, 'EUR', 9);
t(r.lo === 9 && r.hi === 13, '58.56: el rango nunca baja de la carrera mínima (Roma: 9 a 13 €)', r);
r = rangoDe(3380, 'HUF', 0);
t(r.lo === 2800 && r.hi === 4600, '58.56: en forintos se redondea de a 100', r);
r = rangoDe(280, 'CZK', 0);
t(r.lo === 230 && r.hi === 380, '58.56: en coronas checas, de a 10', r);
r = rangoDe(21.3, 'PLN', 0);
t(r.lo === 18 && r.hi === 29, '58.56: en eslotis, de a 1', r);
t([1, 4, 5, 8, 9, 0, undefined].map(vehiculos).join() === '1,1,2,2,3,1,1', '58.56: un taxi cada 4 viajeros', [1, 4, 5, 8, 9, 0, undefined].map(vehiculos));
t(hayTaxi('paris') && hayTaxi('madrid') && !hayTaxi('venecia'), '58.56: Venecia entera queda sin taxi', [hayTaxi('paris'), hayTaxi('venecia')]);

let p = precioTaxi('madrid', 2, 2);   // 2 km en línea recta → 2,6 km de viaje, 7,8 min
t(p && p.ref === 'ciudad' && p.cur === 'EUR' && p.veh === 1 && cerca(p.base, 2.55 + 2.6 * 1.4) && p.lo === 5 && p.hi === 9 && cerca(p.total, p.base), '58.56: Madrid, 2 km en línea recta, 2 viajeros: 6,19 € de base, «5 a 9 €», un taxi', p);
t(p.fuente === TAXI_CIUDAD.madrid.fuente && p.desde === '2026-01-01', '58.56: …y trae la fuente y la vigencia', p);
p = precioTaxi('dublin', 3, 5);
t(p && p.ref === 'pais' && p.veh === 2 && cerca(p.total, p.base * 2) && cerca(p.base, 4.4 + (3.9 - 0.5) * 1.32), '58.56: Dublín usa la tarifa nacional; 5 viajeros son 2 taxis y el total es el doble', p);
p = precioTaxi('londres', 1.609 / 1.3, 2);
t(p && p.lo === 8 && p.hi === 13 && cerca(p.base, 10.7), '58.56: Londres, una milla de viaje: el rango oficial de TfL (8,40 a 13,00 £) y el punto medio como base', p);
p = precioTaxi('londres', 0.2, 2);
t(p && p.lo >= 4 && p.hi <= 8 && p.base >= 4.4, '58.56: Londres, un tramo corto: entre el mínimo (4,40 £) y el precio de una milla', p);
p = precioTaxi('londres', 10, 2);
t(p && p.lo > 33 && p.hi > 42, '58.56: Londres, más de 6 millas: sigue la pendiente del último tramo de la tabla', p);
{
  const esp = Object.keys(TAXI_CIUDAD).filter(id => getCity(id).country === 'España').map(id => Math.max(baseDe(TAXI_CIUDAD[id], 3.9, 11.7), TAXI_CIUDAD[id].min)).sort((a, b) => a - b);
  const med = esp.length % 2 ? esp[(esp.length - 1) / 2] : (esp[esp.length / 2 - 1] + esp[esp.length / 2]) / 2;
  p = precioTaxi('toledo', 3, 2);
  t(p && p.ref === 'mediana' && cerca(p.base, med) && p.n === esp.length && p.fuente === null, '58.56: Toledo (sin tarifa propia) usa la mediana de las ciudades españolas leídas, para la misma distancia', [p, med, esp]);
}
for (const id of ['venecia', 'no-existe']) t(precioTaxi(id, 3, 2) === null, `58.56: ${id}: sin taxi (o sin ciudad), no hay precio`, precioTaxi(id, 3, 2));
// (hasta acá París, Zúrich, Eger y Oslo no tenían precio; desde el pedido de Franco del 26/12/2026 tienen un estimado)
for (const [id, de] of [['paris', 'lyon'], ['zurich', 'ginebra'], ['eger', 'budapest'], ['ceskykrumlov', 'praga']]) {
  const a = precioTaxi(id, 3, 2), b = precioTaxi(de, 3, 2);
  t(a && b && a.ref === 'mediana' && a.n === 1 && cerca(a.base, b.base) && a.cur === b.cur && a.fuente === null && b.ref === 'ciudad',
    `58.56: ${id} (sin tarifa propia) usa como referencia la de ${de}, la única ciudad leída de su país, en su misma moneda`, [a, b]);
}
// Revisión independiente del 27/12/2026 (M1): con una sola ciudad leída la referencia ES la tarifa de esa ciudad, así que el rango tiene que ser el
// mismo que se ve en ella, mínimo incluido. Antes el «desde» se calculaba sin mínimo: en París, 1 km daba «€ 6 a 11» cuando la carrera mínima de
// Francia es de 8 € (la nota de Lyon lo dice: «mínimo nacional») y en Lyon, con la misma tarifa, se veía «€ 8 a 11».
{
  const mal = [];
  for (const [id, de] of [['paris', 'lyon'], ['zurich', 'ginebra'], ['eger', 'budapest'], ['ceskykrumlov', 'praga']])
    for (let km = 0.1; km <= 10.001; km += 0.1) for (const g of [1, 5]) {
      const a = precioTaxi(id, km, g), b = precioTaxi(de, km, g);
      if (!(a && b && a.lo === b.lo && a.hi === b.hi && cerca(a.base, b.base) && a.veh === b.veh)) mal.push([id, km.toFixed(1), g, a && [a.lo, a.hi], b && [b.lo, b.hi]]);
    }
  t(mal.length === 0, '58.56 (revisión M1): con una sola ciudad leída, el rango es el mismo que en esa ciudad, de 100 m a 10 km (París como Lyon, Zúrich como Ginebra, Eger como Budapest, Český Krumlov como Praga)', mal.slice(0, 6));
  const p1 = precioTaxi('paris', 1, 1);
  t(p1 && p1.lo >= 8 && textoRango(p1) === textoRango(precioTaxi('lyon', 1, 1)), '58.56 (revisión M1): París, 1 km: el «desde» no baja de los 8 € de la carrera mínima de Francia', p1 && [p1.lo, p1.hi, textoRango(p1)]);
  // con dos o más ciudades leídas la referencia sigue siendo la mediana, sin mínimo (cada ciudad tiene el suyo): no cambia
  const to = precioTaxi('toledo', 3, 1);
  t(to && to.ref === 'mediana' && to.n >= 2 && to.lo <= to.base && to.base <= to.hi, '58.56 (revisión M1): Toledo (varias ciudades leídas) sigue con la mediana y la base queda dentro del rango', to);
}
// ---- Referencia general de Europa: los países sin ninguna tarifa leída (pedido de Franco, 26/12/2026)
{
  const { COTIZACION } = await import('../../src/data/monedas.js');
  const todas = [...Object.values(TAXI_CIUDAD), ...Object.values(TAXI_PAIS)];
  const cuantil = (s, q) => { const i = (s.length - 1) * q, a = Math.floor(i), b = Math.ceil(i); return s[a] + (s[b] - s[a]) * (i - a); };
  for (const straight of [0.4, 1, 3, 6]) {
    const km = straight * opt.TUNE.taxiDetour, min = km / opt.TUNE.taxiSpeed * 60;
    const s = todas.map(x => baseDe(x, km, min) / COTIZACION.tasas[x.cur]).sort((a, b) => a - b);
    const g = precioTaxi('oslo', straight, 2);
    t(g && g.ref === 'general' && g.cur === 'EUR' && g.n === todas.length && cerca(g.base, cuantil(s, 0.5)) && g.fuente === null && g.veh === 1 && cerca(g.total, g.base),
      `58.56: Oslo, ${straight} km: la base es el valor del medio de todas las tarifas oficiales leídas (${todas.length}), pasadas a euros`, [g, cuantil(s, 0.5)]);
    t(g && g.lo === Math.floor(cuantil(s, 0.1) + 1e-9) && g.hi === Math.ceil(cuantil(s, 0.9) - 1e-9) && g.lo >= 1 && g.lo <= g.base && g.base <= g.hi,
      `58.56: …y el rango va del 10 % más barato al 10 % más caro de esas tarifas (${straight} km), en euros enteros`, [g, cuantil(s, 0.1), cuantil(s, 0.9)]);
  }
  const g3 = precioTaxi('oslo', 3, 2);
  // (el 10 % más caro queda en 18,02 € y el «hasta» se redondea siempre hacia arriba: 19)
  t(g3 && g3.lo === 7 && g3.hi === 19 && Math.round(g3.base) === 10 && textoRango(g3) === '€ 7 a 19', '58.56: un viaje de 3 km con la referencia general: «€ 7 a 19», con 10 € de base', g3 && [g3.lo, g3.hi, g3.base]);
  for (const id of ['bucarest', 'estambul', 'reikiavik', 'atenas', 'copenhague', 'vaduz']) {
    const g = precioTaxi(id, 3, 2);
    t(g && g.ref === 'general' && g.cur === 'EUR' && cerca(g.base, g3.base) && g.lo === g3.lo && g.hi === g3.hi, `58.56: ${id}: la misma referencia general, en euros aunque la moneda de la ciudad sea otra`, g);
  }
  const g5 = precioTaxi('oslo', 3, 5);
  t(g5 && g5.veh === 2 && cerca(g5.total, g5.base * 2) && textoRango(g5) === '€ 14 a 38 (2 taxis)', '58.56: con 5 viajeros, la referencia general también cuenta dos taxis', g5);
  // todas las ciudades con taxi tienen precio, y cada una dice de dónde sale
  const cuenta = {}, paises = {};
  for (const c of CITIES) { const o = String(tx.origenPrecio(c.id)); cuenta[o] = (cuenta[o] || 0) + 1; if (o === 'general') paises[c.country] = 1; }
  t(cuenta.null === 1 && tx.origenPrecio('venecia') === null, '58.56: la única ciudad sin precio es Venecia (no tiene taxi)', cuenta);
  t(cuenta.ciudad === Object.keys(TAXI_CIUDAD).length && cuenta.ciudad + cuenta.pais + cuenta.mediana + cuenta.general === CITIES.length - 1 && cuenta.general === 76 && cuenta.mediana === 119,
    '58.56: de las 250 ciudades: 34 con tarifa propia, 20 con tarifa nacional, 119 con la referencia de su país, 76 con la referencia general y Venecia sin taxi', cuenta);
  const conDato = Object.keys(paises).filter(p => TAXI_PAIS[p] || Object.keys(TAXI_CIUDAD).some(id => getCity(id).country === p));
  t(Object.keys(paises).length === 25 && !conDato.length, '58.56: la referencia general se usa en 25 países, y ninguno tiene una tarifa leída (ni de ciudad ni nacional)', [Object.keys(paises).length, conDato]);
}
t(precioTaxi('madrid', 0, 2) === null && precioTaxi('madrid', NaN, 2) === null, '58.56: sin distancia no hay precio');
t(textoRango({ lo: 8, hi: 13, cur: 'EUR', veh: 1 }) === '€ 8 a 13' && textoRango({ lo: 2800, hi: 4600, cur: 'HUF', veh: 1 }) === 'HUF 2.800 a 4.600' && textoRango({ lo: 9, hi: 13, cur: 'GBP', veh: 2 }) === '£ 18 a 26 (2 taxis)',
  '58.56: el rango se escribe con la moneda como en el resto de la app, y con varios taxis lo dice', [textoRango({ lo: 8, hi: 13, cur: 'EUR', veh: 1 }), textoRango({ lo: 2800, hi: 4600, cur: 'HUF', veh: 1 }), textoRango({ lo: 9, hi: 13, cur: 'GBP', veh: 2 })]);

// ---- f) la línea del Presupuesto: una por día, «Transporte · estimado», con el precio base por vehículo
{
  const T = (straight, mode = 'taxi') => ({ leg: { mode, straight } });
  const plans = [
    { sim: { steps: [{ leg: null }, T(2), T(1, 'walk'), T(3)], back: { mode: 'taxi', straight: 1 } } },     // día 0: tres tramos en taxi
    { sim: { steps: [T(2, 'transit'), T(4, 'train')], back: null } },                                    // día 1: sin taxi
    null,                                                                                                 // día 2: libre
    { sim: { steps: [T(2)], back: null } },                                                               // día 3: Venecia, sin taxi (no hay precio)
    { sim: { steps: [T(2)], back: null } },                                                               // día 4: Dublín, 5 viajeros
    { sim: { steps: [T(2)], back: null } },                                                               // día 5: Oslo, referencia general
  ];
  const ciudad = d => ['madrid', 'madrid', 'madrid', 'venecia', 'dublin', 'oslo'][d];
  let ls = lineasDeTaxi(plans, ciudad, 2);
  const esperado = [2, 3, 1].reduce((s, k) => s + precioTaxi('madrid', k, 2).base, 0);
  t(ls.length === 3 && ls[0].day === 0 && ls[0].cat === 'transporte' && ls[0].status === 'estimado' && ls[0].src === 'taxi' && ls[0].cur === 'EUR' && cerca(ls[0].amount, esperado) && ls[0].qty === 3 && ls[0].id === 'tx0',
    '58.56: un día con tres tramos en taxi: una línea «Transporte · estimado» con la suma de los precios base', [ls, esperado]);
  t(ls[0].title === 'Taxi o app', '58.56: …titulada «Taxi o app»', ls[0] && ls[0].title);
  // (el día 3 era Oslo «sin tarifa»: desde el pedido de Franco del 26/12/2026 Oslo tiene la referencia general; la ciudad sin precio pasa a ser Venecia)
  t(!ls.some(x => x.day === 1 || x.day === 2 || x.day === 3), '58.56: un día sin taxi, un día libre y una ciudad sin precio no suman nada', ls);
  { const o = ls.find(x => x.day === 5);
    t(!!o && o.cur === 'EUR' && o.status === 'estimado' && cerca(o.amount, precioTaxi('oslo', 2, 2).base) && precioTaxi('oslo', 2, 2).ref === 'general', '58.56: un día en una ciudad con la referencia general suma su base, en euros y como estimado', o); }
  ls = lineasDeTaxi(plans, ciudad, 5);
  t(cerca(ls.find(x => x.day === 4).amount, precioTaxi('dublin', 2, 5).base * 2) && ls.find(x => x.day === 4).veh === 2, '58.56: con 5 viajeros el día suma dos taxis', ls.find(x => x.day === 4));
  t(JSON.stringify(lineasDeTaxi([], ciudad, 2)) === '[]' && JSON.stringify(lineasDeTaxi(null, ciudad, 2)) === '[]', '58.56: sin días no hay líneas');
}

// de dónde sale el precio de cada ciudad: decide qué dice el aviso del día (no se puede decir «tarifa oficial» si es la mediana del país)
t(typeof tx.origenPrecio === 'function' && tx.origenPrecio('madrid') === 'ciudad' && tx.origenPrecio('amsterdam') === 'pais' && tx.origenPrecio('toledo') === 'mediana',
  '58.56: origen del precio: Madrid, tarifa propia; Ámsterdam, tarifa nacional; Toledo, mediana del país', typeof tx.origenPrecio === 'function' && ['madrid', 'amsterdam', 'toledo'].map(tx.origenPrecio));
t(typeof tx.origenPrecio === 'function' && tx.origenPrecio('paris') === 'mediana' && tx.origenPrecio('oslo') === 'general' && tx.origenPrecio('venecia') === null && tx.origenPrecio('no-existe') === null,
  '58.56: origen del precio: París, referencia del país; Oslo, referencia general; Venecia (sin taxi) y una ciudad que no existe, sin precio', ['paris', 'oslo', 'venecia', 'no-existe'].map(tx.origenPrecio));
{ const malos = (await import('../../src/data/cities.js')).CITIES.filter(c => (tx.origenPrecio(c.id) !== null) !== (tx.precioTaxi(c.id, 3, 1) !== null)).map(c => c.id);
  t(typeof tx.origenPrecio === 'function' && !malos.length, '58.56: en las 250 ciudades, hay origen del precio si y solo si hay precio', malos.slice(0, 5)); }

// ===== Lo que marcó la revisión independiente (26/12/2026) =====
// I1 · el rango nunca muestra menos de lo mínimo que se puede pagar: la carrera mínima o, si no hay, el importe inicial
{
  const KM = [0.05, 0.1, 0.3, 0.6, 0.8, 1, 1.5, 2, 3, 5, 8, 10], malos = [];
  let vistos = 0;
  for (const c of CITIES) {
    const tar = TAXI_CIUDAD[c.id] || TAXI_PAIS[c.country];
    if (!tar || !hayTaxi(c.id)) continue;
    const piso = Math.max(tar.min || 0, tar.tipico ? 0 : tar.ini);
    for (const k of KM) { const p = precioTaxi(c.id, k, 1); vistos++; if (!(p.lo >= piso - 1e-9) || !(p.hi >= p.lo) || !(p.hi >= p.base - 1e-9)) malos.push([c.id, k, p.lo, p.hi, +p.base.toFixed(2), piso]); }
  }
  t(vistos >= 600 && !malos.length, `58.56 (revisión I1): en todas las ciudades con tarifa, el «desde» del rango nunca es menor que lo mínimo que se paga (${vistos} casos)`, malos.slice(0, 8));
  const lo = (id, k) => precioTaxi(id, k, 1).lo;
  t(lo('sevilla', 1) === 5 && lo('valencia', 1) === 5 && lo('malaga', 1) === 5 && lo('florencia', 1) === 6, '58.56 (revisión I1): mínimos con decimales se muestran redondeados hacia arriba (Sevilla 4,62 → 5; València 4,95 → 5; Málaga 4,61 → 5; Florencia 5,80 → 6)', ['sevilla', 'valencia', 'malaga', 'florencia'].map(x => lo(x, 1)));
  t(lo('bilbao', 0.8) === 5 && lo('gante', 2) === 10 && lo('innsbruck', 0.6) === 9 && lo('londres', 0.1) === 5, '58.56 (revisión I1): tampoco baja del importe inicial (Bilbao 5, Gante 10, Innsbruck 8,25 → 9) ni del mínimo de Londres (4,40 → 5)', [lo('bilbao', 0.8), lo('gante', 2), lo('innsbruck', 0.6), lo('londres', 0.1)]);
  t(lo('madrid', 3) === 6 && lo('roma', 3) === 9, '58.56 (revisión I1): donde ya estaba bien no cambia (Madrid 3 km: 6; Roma 3 km: 9)', [lo('madrid', 3), lo('roma', 3)]);
  t(TAXI_CIUDAD.bilbao.min === 5 && TAXI_CIUDAD.munich.min === 5.9 && TAXI_CIUDAD.nuremberg.min === 4.9, '58.56 (revisión I1): Bilbao, Múnich y Núremberg llevan cargado el mínimo que fija su norma', [TAXI_CIUDAD.bilbao.min, TAXI_CIUDAD.munich.min, TAXI_CIUDAD.nuremberg.min]);
}
// I5 · un solo criterio de vigencia: si la fuente ya publicó la tarifa que empieza a regir en las próximas semanas, se carga esa
{
  const nl = TAXI_PAIS['Países Bajos'];
  t(nl.ini === 4.5 && nl.km === 3.31 && nl.pmin === 0.55 && /^2027/.test(nl.desde), '58.56 (revisión I5): Países Bajos lleva la tarifa de 2027 (4,50 + 3,31 por km + 0,55 por minuto), ya publicada en la misma página', nl);
  t(cerca(baseDe(nl, 7, 15), 4.5 + 7 * 3.31 + 15 * 0.55), '58.56 (revisión I5): …7 km en 15 min dan 35,92 €', baseDe(nl, 7, 15));
  t(/^2027/.test(TAXI_CIUDAD.dresde.desde) && /^2027/.test(TAXI_PAIS.Portugal.desde), '58.56 (revisión I5): Dresde y Portugal, igual: la de 2027', [TAXI_CIUDAD.dresde.desde, TAXI_PAIS.Portugal.desde]);
}
// M1 · Bath: pasadas las 5 millas el taxímetro salta cada 127 yardas (1,72 £ por km) en vez de cada 155 (1,41)
t(cerca(baseDe(TAXI_CIUDAD.bath, 5, 15), 3.4 + (5 - 0.302) * 1.41) && cerca(baseDe(TAXI_CIUDAD.bath, 13, 39), 3.4 + (8.047 - 0.302) * 1.41 + (13 - 8.047) * 1.72), '58.56 (revisión M1): Bath: 1,41 £/km hasta las 5 millas (8,047 km) y 1,72 después', [baseDe(TAXI_CIUDAD.bath, 5, 15), baseDe(TAXI_CIUDAD.bath, 13, 39)]);

// I2 · un tramo de 8 a 10 km en línea recta también se puede fijar en taxi o en transporte público (a pie, no: el tope de 8 km para caminar sigue)
{
  const A = 'vincennes', B = 'wd-Q857276';
  let x = leg(A, B, { fitness: 6 });
  t(x.straight > 8 && x.straight < 10 && x.mode === 'transit' && !x.forced, '58.56 (revisión I2): (control) Vincennes → ' + B + ': entre 8 y 10 km, en transporte por defecto', [x.straight, x.mode, x.forced]);
  x = leg(A, B, { fitness: 6 }, 'paris', () => ({ [clave(A, B)]: 'taxi' }));
  t(x.mode === 'taxi' && x.forced === true && x.min === opt.taxiMinutes(x.straight), '58.56 (revisión I2): «Ir en taxi» en un tramo de 8 a 10 km lo pasa a taxi, como elección manual', [x.mode, x.forced, x.min]);
  x = leg(A, B, { fitness: 6, move: 'taxi' });
  t(x.mode === 'taxi' && !x.forced, '58.56 (revisión I2): (control) con «Taxi o app» elegido ese tramo va en taxi', [x.mode, x.forced]);
  x = leg(A, B, { fitness: 6, move: 'taxi' }, 'paris', () => ({ [clave(A, B)]: 'transit' }));
  t(x.mode === 'transit' && x.forced === true, '58.56 (revisión I2): …y «Usar transporte público» lo pasa a transporte, como elección manual', [x.mode, x.forced]);
  x = leg(A, B, { fitness: 10 }, 'paris', () => ({ [clave(A, B)]: 'walk' }));
  t(x.mode === 'transit' && !x.forced, '58.56 (revisión I2): «Ir a pie» sigue sin valer en un tramo de 8 km o más', [x.mode, x.forced]);
}
// las excursiones y los tramos en barco no van en taxi tampoco fuera de Venecia (París, con «Taxi o app» elegido y con el tramo fijado en taxi)
{
  const EXC = Object.values(BY_ID).filter(it => it.city === 'paris' && it.cat === 'excursion').map(it => it.id), malos = [];
  for (const e of EXC) for (const conPref of [false, true]) {
    const x = leg('louvre', e, { fitness: 1, move: 'taxi' }, 'paris', conPref ? () => ({ [clave('louvre', e)]: 'taxi' }) : null);
    if (x.mode === 'taxi' || (x.mode !== 'train' && !x.exc)) malos.push([e, conPref, x.mode]);
  }
  t(EXC.length > 0 && !malos.length, `58.56 (revisión): París: las ${EXC.length} excursiones no van en taxi, ni con «Taxi o app» ni fijando el tramo`, malos.slice(0, 4));
}
// el Presupuesto con dos monedas: cada día lleva la moneda de la tarifa de su ciudad
{
  const dia = k => ({ sim: { steps: [{ leg: { mode: 'taxi', straight: k } }], back: null } });
  const ls = lineasDeTaxi([dia(2), dia(2), dia(2)], d => ['madrid', 'budapest', 'londres'][d], 1);
  t(ls.length === 3 && ls.map(x => x.cur).join() === 'EUR,HUF,GBP' && cerca(ls[1].amount, precioTaxi('budapest', 2, 1).base) && ls[1].amount > 1000, '58.56 (revisión): en un viaje por Madrid, Budapest y Londres cada línea va en su moneda (euros, forintos, libras)', ls.map(x => [x.cur, Math.round(x.amount)]));
}
// M2 de la revisión · solo fuentes oficiales: la tarifa de Grecia se leyó en una base legal privada (el boletín oficial no se pudo abrir), así que
// queda en espera hasta que Franco decida, y ninguna tarifa cargada cita esa base. Mientras tanto Grecia no usa esos números: desde el pedido de
// Franco del 26/12/2026 muestra la referencia general de Europa, como los demás países sin tarifa leída (antes no mostraba precio).
{
  const { TAXI_EN_ESPERA } = await import('../../src/data/taxi.js');
  const at = precioTaxi('atenas', 3, 2), enEspera = TAXI_EN_ESPERA && TAXI_EN_ESPERA.Grecia ? baseDe(TAXI_EN_ESPERA.Grecia, 3.9, 11.7) : NaN;
  t(!TAXI_PAIS.Grecia && tx.origenPrecio('atenas') === 'general' && tx.origenPrecio('santorini') === 'general' && at && at.ref === 'general' && !cerca(at.base, enEspera, 0.5),
    '58.56 (revisión M2): Grecia no usa la tarifa que no se leyó en la fuente oficial: muestra la referencia general', [!!TAXI_PAIS.Grecia, tx.origenPrecio('atenas'), at && at.base, enEspera]);
  t(!!TAXI_EN_ESPERA && !!TAXI_EN_ESPERA.Grecia && TAXI_EN_ESPERA.Grecia.ini === 1.8 && /privada/.test(TAXI_EN_ESPERA.Grecia.nota || ''), '58.56 (revisión M2): …y queda guardada aparte, en espera, con el motivo', TAXI_EN_ESPERA && TAXI_EN_ESPERA.Grecia);
  const privadas = [...Object.entries(TAXI_CIUDAD), ...Object.entries(TAXI_PAIS)].filter(([, v]) => /taxheaven/.test(v.fuente)).map(([k]) => k);
  t(!privadas.length, '58.56 (revisión M2): ninguna tarifa en uso cita esa base privada', privadas);
}
done();
