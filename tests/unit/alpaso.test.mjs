// v58.67 · El paseo suma lo que tiene al paso (regla 5 del diseño de paseos, aprobado por Franco el 30/12/2026):
//   · lo que queda a 400 m o menos de un paseo del mismo día se visita durante el paseo y paga menos traslado (3 minutos menos);
//   · lo rápido (20 minutos o menos) y gratis que está a 150 m o menos de un paseo del día se suma solo (ejemplo: Cibeles, a 36 m del
//     final de Gran Vía), aunque el viaje ya tenga el cupo de su tipo: hasta 2 por paseo, de lo más importante de la ciudad (los 15 primeros
//     de su tipo), si ese día abre, si la jornada tiene lugar, si no queda pegado (100 m) a algo que el viaje ya visita y sin pasar el
//     máximo por día (con límites flexibles, el máximo con su holgura de siempre; con límites estrictos, el máximo).
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
const D = await import('../../src/data/index.js');
const { BY_ID } = D;
const { getCity } = await import('../../src/data/cities.js');
const { projectOnPath, distKm } = await import('../../src/lib/utils.js');
const { autoPlan, dayBudgetOf } = await import('../../src/lib/autoplan.js');
const { isFreePlace } = await import('../../src/lib/price.js');
const A = await import('../../src/lib/alpaso.js').catch(() => ({}));
const AL = A.AL_PASO || {}, quedaAlPaso = A.quedaAlPaso || (() => null), ahorroAlPaso = A.ahorroAlPaso || (() => null), esPaseo = A.esPaseo || (() => null);
const alPasoVigentes = A.alPasoVigentes || (() => null);

D.setCityData('madrid');
const GV = BY_ID['w-m-granvia'], ARTE = BY_ID['w-m-arte'];
const aM = id => Math.round(projectOnPath(GV.path, BY_ID[id]).dist * 1000);

// ---------- las medidas de la regla ----------
t(AL.km === 0.4 && AL.min === 3, 'Al paso: hasta 400 m del paseo, 3 minutos menos de traslado', AL);
t(AL.soloKm === 0.15 && AL.soloVisita === 20 && AL.soloMax === 2 && AL.soloTop === 15 && AL.juntoKm === 0.1, 'Se suma solo: a 150 m o menos, visita de 20 min o menos, hasta 2 por paseo, de los 15 primeros de su tipo, no pegado (100 m) a algo del viaje', AL);
t(esPaseo(GV) === true && esPaseo(BY_ID['m-sol']) === false && esPaseo(null) === false, 'esPaseo: un paseo de la app sí; un lugar o nada, no');
// ---------- qué queda al paso ----------
t(quedaAlPaso(GV, BY_ID['m-sol']) === true, 'La Puerta del Sol (a unos 370 m de Gran Vía) queda al paso', aM('m-sol'));
t(quedaAlPaso(GV, BY_ID['m-cibeles']) === true && quedaAlPaso(GV, BY_ID['wd-Q2099125']) === true, 'Cibeles y Callao, que están sobre el paseo, también');
t(quedaAlPaso(GV, BY_ID['m-prado']) === false, 'El Prado (a más de 500 m) no', aM('m-prado'));
t(quedaAlPaso(GV, ARTE) === false, 'Un paseo no queda al paso de otro paseo');
t(quedaAlPaso(GV, BY_ID['m-cibeles'], 0.15) === true && quedaAlPaso(GV, BY_ID['m-sol'], 0.15) === false, 'Con 150 m: Cibeles sí, Sol no');
// Venecia: el orden del día mete en un paseo solo lo que está a 250 m o menos (600 m en línea recta suele ser del otro lado del Gran Canal).
// Lo que queda entre 250 y 400 m no se visita durante el paseo, así que tampoco paga menos (revisión independiente del 31/12/2026: 52 de los
// 155 pares «al paso» de Venecia estaban a más de 250 m).
{
  D.setCityData('venecia');
  const its = D.cityItems('venecia'), paseos = its.filter(i => i.cat === 'paseo' && i.path && !i.custom), lugares = its.filter(i => !i.path && ['monumento', 'museo', 'parque'].includes(i.cat));
  const entre = [], cerca = [];
  for (const W of paseos) for (const x of lugares) { if ((W.island || 'main') !== (x.island || 'main')) continue; const d = projectOnPath(W.path, x).dist; if (d > 0.25 && d <= 0.4) entre.push([W, x]); else if (d <= 0.25) cerca.push([W, x]); }
  t(entre.length > 10 && cerca.length > 10, '(control) Venecia tiene lugares a 250 m o menos de un paseo y otros entre 250 y 400 m', [cerca.length, entre.length]);
  t(entre.every(([W, x]) => quedaAlPaso(W, x) === false), 'Venecia: lo que queda entre 250 y 400 m de un paseo NO cuenta como «al paso»', entre.filter(([W, x]) => quedaAlPaso(W, x)).length);
  t(cerca.filter(([W, x]) => quedaAlPaso(W, x)).length > cerca.length / 2, 'Venecia: lo que está a 250 m o menos sí (mismo lado del agua)', [cerca.filter(([W, x]) => quedaAlPaso(W, x)).length, cerca.length]);
  D.setCityData('madrid');
}
// ---------- lo sumado que sigue siendo cierto ----------
// Después del armado la pantalla todavía puede sacar un paseo (el día que se comparte entre dos ciudades se queda con la mitad de las cosas)
// o pasar un lugar a otro día (el repaso de horarios). «Sumé «X» porque queda al paso de un paseo de ese día» solo se dice —y el lugar solo se
// queda por ese motivo— si X sigue en un día que tiene un paseo con él a 150 m o menos (revisión independiente del 31/12/2026).
{
  const dia = (d, ...ids) => ids.map(id => ({ id, day: d }));
  t(alPasoVigentes(['m-cibeles'], [...dia(0, 'w-m-granvia', 'm-cibeles', 'm-prado')], BY_ID)?.join() === 'm-cibeles', 'Cibeles sigue al paso si está en el día de Gran Vía', alPasoVigentes(['m-cibeles'], dia(0, 'w-m-granvia', 'm-cibeles'), BY_ID));
  t(alPasoVigentes(['m-cibeles'], [...dia(0, 'm-cibeles', 'm-prado')], BY_ID)?.length === 0, 'Si el paseo ya no está en su día, no', alPasoVigentes(['m-cibeles'], dia(0, 'm-cibeles', 'm-prado'), BY_ID));
  t(alPasoVigentes(['m-cibeles'], [...dia(0, 'w-m-granvia'), ...dia(1, 'm-cibeles')], BY_ID)?.length === 0, 'Si el lugar pasó a otro día (sin ese paseo), tampoco');
  t(alPasoVigentes(['m-cibeles'], [...dia(0, 'w-m-granvia', 'm-prado')], BY_ID)?.length === 0, 'Si el lugar ya no está en el itinerario, tampoco');
  t(alPasoVigentes(['m-cibeles', 'm-espana'], [...dia(0, 'w-m-granvia', 'm-espana'), ...dia(1, 'w-m-arte', 'm-cibeles')], BY_ID)?.join() === 'm-cibeles,m-espana', 'Cada lugar con el paseo de SU día: España con Gran Vía y Cibeles con el Paseo del Arte (que también pasa por Cibeles)',
    [alPasoVigentes(['m-cibeles', 'm-espana'], [...dia(0, 'w-m-granvia', 'm-espana'), ...dia(1, 'w-m-arte', 'm-cibeles')], BY_ID), Math.round(projectOnPath(ARTE.path, BY_ID['m-cibeles']).dist * 1000)]);
  t(alPasoVigentes(['m-sol'], [...dia(0, 'w-m-granvia', 'm-sol')], BY_ID)?.length === 0, 'Un lugar que no está SOBRE el paseo (Sol, a unos 370 m) no vale como sumado', aM('m-sol'));
  t(alPasoVigentes([], dia(0, 'w-m-granvia'), BY_ID)?.length === 0 && alPasoVigentes(['no-existe'], dia(0, 'w-m-granvia', 'no-existe'), BY_ID)?.length === 0, 'Sin nada sumado, o con un id que no existe, devuelve vacío');
}
// ---------- cuánto menos paga ----------
t(ahorroAlPaso(BY_ID['m-sol'], ['w-m-granvia'], BY_ID) === 3, 'Sol, en el día de Gran Vía, paga 3 minutos menos', ahorroAlPaso(BY_ID['m-sol'], ['w-m-granvia'], BY_ID));
t(ahorroAlPaso(BY_ID['m-prado'], ['w-m-granvia'], BY_ID) === 0, 'El Prado, no');
t(ahorroAlPaso(BY_ID['m-sol'], [], BY_ID) === 0 && ahorroAlPaso(BY_ID['m-sol'], null, BY_ID) === 0 && ahorroAlPaso(BY_ID['m-sol'], ['m-cibeles', 'm-prado'], BY_ID) === 0, 'Sin un paseo en el día no hay descuento');
t(ahorroAlPaso(GV, ['m-sol', 'm-cibeles', 'm-prado'], BY_ID) === 6, 'Si el paseo llega a un día que ya tiene dos lugares al paso, el descuento de los dos (6 min) entra con él', ahorroAlPaso(GV, ['m-sol', 'm-cibeles', 'm-prado'], BY_ID));
{
  // el descuento de un día no depende del orden en que se sumaron las cosas, y un lugar al paso de dos paseos cuenta una vez
  const total = l => l.reduce((x, id, i) => x + ahorroAlPaso(BY_ID[id], l.slice(0, i), BY_ID), 0);
  const l = ['w-m-granvia', 'w-m-arte', 'm-cibeles', 'm-sol', 'm-prado', 'm-debod'];
  const esperado = AL.min * l.filter(id => !BY_ID[id].path && [GV, ARTE].some(W => quedaAlPaso(W, BY_ID[id]))).length;
  const ordenes = [l, [...l].reverse(), ['m-cibeles', 'w-m-arte', 'm-sol', 'w-m-granvia', 'm-debod', 'm-prado'], ['m-prado', 'm-debod', 'm-cibeles', 'm-sol', 'w-m-arte', 'w-m-granvia']];
  t(esperado === 9 && ordenes.every(o => total(o) === 9), 'Cibeles (al paso de dos paseos), Sol y el Prado: 9 minutos en total, se sumen en el orden que se sumen', ordenes.map(total));
}
// Un lugar con entrada tiene hora fija: el orden del día no lo mete en un paseo, así que no paga menos ni le descuenta al paseo
{
  const conHora = new Set(['m-sol']);
  t(ahorroAlPaso(BY_ID['m-sol'], ['w-m-granvia'], BY_ID, undefined, conHora) === 0, 'Sol con entrada (hora fija), en el día de Gran Vía: sin descuento', ahorroAlPaso(BY_ID['m-sol'], ['w-m-granvia'], BY_ID, undefined, conHora));
  t(ahorroAlPaso(GV, ['m-sol', 'm-cibeles', 'm-prado'], BY_ID, undefined, conHora) === AL.min, 'Y el paseo que llega a ese día descuenta solo por Cibeles', ahorroAlPaso(GV, ['m-sol', 'm-cibeles', 'm-prado'], BY_ID, undefined, conHora));
  t(ahorroAlPaso(BY_ID['m-cibeles'], ['w-m-granvia', 'm-sol'], BY_ID, undefined, conHora) === AL.min, 'Los demás lugares del día siguen igual', ahorroAlPaso(BY_ID['m-cibeles'], ['w-m-granvia', 'm-sol'], BY_ID, undefined, conHora));
}

// ---------- en el armado ----------
const c = getCity('madrid').center, centro = { lat: c[1], lng: c[0] };
const arma = (o = {}) => autoPlan({ slots: [], start: '2027-01-19', dates: ['2027-01-19'], days: 1, pace: 'normal', hotel: null, maxMs: 700, center: centro, ...o,
  perDay: { monumento: 1, museo: 1, parque: 0, tienda: 0, excursion: 0, paseo: 0, ...(o.perDay || {}) } });
const idsDe = r => r.assign.map(a => a.id);
const mon = r => idsDe(r).filter(id => BY_ID[id].cat === 'monumento');
// Un catálogo chico para que el armado sea siempre el mismo: tres monumentos lejos del paseo (los más importantes: son los que toma el cupo
// del viaje) y cinco sobre Gran Vía, todos rápidos y gratis. Lo demás de Madrid queda excluido. De los cinco, tres son de los 15 primeros
// monumentos de Madrid (Cibeles, Metrópolis y Plaza de España) y dos no (la Fuente de Cibeles es el 23.º y Callao el 34.º): esos dos no se
// suman nunca, por más que el catálogo de prueba sea chico (el puesto es el del catálogo de la ciudad, no el de lo que quedó para elegir).
// v58.69: la Fuente de Cibeles se ve en la misma visita que la Plaza de Cibeles y la app ya no la ofrece aparte. Acá se prueban reglas del motor, que no cambió
// (no sumar algo pegado a lo que ya está; solo los 15 primeros de su tipo), así que se usa la lista completa de Madrid, en su orden de siempre. Lo que pasa en
// la app con un lugar repetido lo prueban repetidos.test.mjs y t87.py.
{ const lista = D.cityItems('madrid'); lista.splice(0, lista.length, ...D.cityAll('madrid').map(i => BY_ID[i.id])); D.setCityData('madrid'); }
const LEJOS = ['m-plazamayor', 'm-sol', 'm-alcala'], SOBRE = ['m-cibeles', 'm-granvia', 'm-espana', 'wd-Q2736564', 'wd-Q2099125'];
const todos = D.cityItems('madrid').map(i => i.id), orden = id => todos.indexOf(id);
t([...LEJOS, ...SOBRE].every(id => BY_ID[id] && BY_ID[id].cat === 'monumento' && BY_ID[id].visit <= 20 && isFreePlace(BY_ID[id])) && Math.max(...LEJOS.map(orden)) < Math.min(...SOBRE.map(orden))
  && SOBRE.every(id => projectOnPath(GV.path, BY_ID[id]).dist <= 0.15) && LEJOS.every(id => projectOnPath(GV.path, BY_ID[id]).dist > 0.15) && SOBRE.join() === [...SOBRE].sort((x, y) => orden(x) - orden(y)).join(),
  'El catálogo de prueba: 3 monumentos lejos del paseo, más importantes que los 5 que están sobre Gran Vía (en orden de importancia); todos rápidos y gratis');
const chico = (o = {}, deMas = []) => arma({ paseoFijo: 'w-m-granvia', slack: true, ...o, exclude: todos.filter(id => ![...LEJOS, ...SOBRE, 'w-m-granvia', ...deMas].includes(id)), perDay: { monumento: 3, museo: 0, ...(o.perDay || {}) } });
// Qué monumentos tiene que elegir el armado con cuidado no lo fija esta prueba (prefiere los que comparten camino con el paseo). Lo que sí:
// de los que están sobre el paseo y el armado no puso, se suman los más importantes, hasta 2 y hasta el máximo del día (`tope`), salteando
// lo que ese día cierra y lo que queda pegado a algo que ya está.
const pegadoA = (id, l) => l.some(x => BY_ID[x] && !BY_ID[x].path && distKm(BY_ID[x], BY_ID[id]) <= 0.1);
const puesto = (() => { const n = {}, p = {}; for (const it of D.cityItems('madrid')) p[it.id] = n[it.cat] = (n[it.cat] ?? -1) + 1; return id => p[id]; })();
t(['m-cibeles', 'm-granvia', 'm-espana'].every(id => puesto(id) < 15) && puesto('wd-Q2736564') >= 15 && puesto('wd-Q2099125') >= 15, '(control) De los cinco sobre Gran Vía, tres son de los 15 primeros monumentos de Madrid y dos no', SOBRE.map(puesto));
const esperado = (r, tope, cerrados = []) => {
  const puestos = idsDe(r).filter(id => !(r.alPaso || []).includes(id)), out = [];
  let lugar = Math.min(2, tope - puestos.filter(id => BY_ID[id].cat === 'monumento').length);
  for (const id of SOBRE) { if (lugar <= 0) break; if (puesto(id) >= 15 || puestos.includes(id) || cerrados.includes(id) || pegadoA(id, [...puestos, ...out])) continue; out.push(id); lugar--; }
  return out;
};
{
  // límites flexibles (como arma la pantalla si no se piden «límites estrictos»): 3 monumentos por día, con su holgura hasta 5
  const r = chico(), ids = idsDe(r), al = r.alPaso || [];
  t(ids.includes('w-m-granvia') && mon(r).length - al.length === 3, 'Madrid, 1 día con Gran Vía: están el paseo y los 3 monumentos del cupo del viaje', ids);
  t(Array.isArray(r.alPaso) && al.length === 2 && al.join() === esperado(r, 5).join(), 'Se suman solos los 2 más importantes de los que están sobre el paseo y no estaban (Cibeles, Metrópolis o Plaza de España)', [al, esperado(r, 5)]);
  t(al.every(id => r.assign.some(a => a.id === id && a.day === 0)), 'Y quedan en el día del paseo', r.assign);
  t(mon(r).length === 5, 'El día queda con 5 monumentos: los 3 del cupo y los 2 al paso (hasta 2 por paseo; la holgura de siempre no se pasa)', mon(r));
  t(ids.includes('m-cibeles') && !ids.includes('wd-Q2736564'), 'La Fuente de Cibeles (pegada a la Plaza de Cibeles, que está en el día) no se suma: sería repetir', ids);
}
{
  const r = chico({ slack: false });
  t(Array.isArray(r.alPaso) && r.alPaso.length === 0 && mon(r).length === 3, 'Con límites estrictos no se pasa el máximo por día: 3 monumentos y nada sumado', [r.alPaso, mon(r)]);
}
{
  const r = chico({ perDay: { monumento: 1 } });
  t(Array.isArray(r.alPaso) && r.alPaso.length === 1 && r.alPaso.join() === esperado(r, 2).join() && mon(r).length === 2, 'Con máximo 1 (holgura hasta 2) se suma uno solo', [r.alPaso, mon(r)]);
}
{
  const r = chico({ perDay: { monumento: 0 } });
  t(Array.isArray(r.alPaso) && r.alPaso.length === 0 && mon(r).length === 0, 'Con 0 monumentos por día no se suma ninguno', [r.alPaso, mon(r)]);
}
{
  const r = chico({ paseoFijo: null });
  t(Array.isArray(r.alPaso) && r.alPaso.length === 0 && mon(r).length === 3 && !idsDe(r).includes('w-m-granvia'), 'Sin paseo en el día no se suma nada', [r.alPaso, idsDe(r)]);
}
{
  // la jornada no tiene lugar: tranquilo (5 h 30) y dos museos grandes imprescindibles
  const r = chico({ pace: 'tranquilo', must: ['m-prado', 'm-thyssen'] }, ['m-prado', 'm-thyssen']);
  t(Array.isArray(r.alPaso) && r.alPaso.length === 0 && ['m-prado', 'm-thyssen', 'w-m-granvia'].every(id => idsDe(r).includes(id)), 'Si la jornada ya está llena no se suma nada', [r.alPaso, idsDe(r)]);
}
{
  // un lugar que ese día cierra no se suma (2027-01-19 es martes): con Metrópolis cerrado, ni el armado lo pone ni se suma solo
  const guardado = BY_ID['m-granvia'].closed; BY_ID['m-granvia'].closed = [2];
  const r = chico();
  BY_ID['m-granvia'].closed = guardado;
  // (de los 15 primeros quedan Cibeles y Plaza de España: se suma lo que de ellos no haya puesto ya el armado; Callao y la Fuente, no)
  t(Array.isArray(r.alPaso) && r.alPaso.length >= 1 && !idsDe(r).includes('m-granvia') && r.alPaso.join() === esperado(r, 5, ['m-granvia']).join() && r.alPaso.every(id => puesto(id) < 15),
    'Lo que ese día cierra no se suma (Metrópolis cerrado): entran los que siguen entre los 15 primeros', [r.alPaso, esperado(r, 5, ['m-granvia']), idsDe(r)]);
}
{
  // pegado a algo que el viaje ya visita: no se suma
  const r = chico({ must: ['wd-Q2736564'] });
  const tope = Math.max(5, mon(r).length - (r.alPaso || []).length);
  t(idsDe(r).includes('wd-Q2736564') && Array.isArray(r.alPaso) && (idsDe(r).includes('m-cibeles') ? !r.alPaso.includes('m-cibeles') : true) && r.alPaso.join() === esperado(r, tope).join(),
    'Con la Fuente de Cibeles ya en el viaje, la Plaza de Cibeles (a 14 m) no se suma sola', [r.alPaso, idsDe(r), Math.round(distKm(BY_ID['m-cibeles'], BY_ID['wd-Q2736564']) * 1000)]);
}
{
  // entre lo que se puede sumar, un favorito va primero (como en todo el armado: prioridad suave). Con máximo 1 y la Plaza Mayor de
  // imprescindible, el cupo del viaje es de ella y se suma uno solo: sin favoritos es el más importante de los que están sobre el paseo; con
  // la Plaza de España de favorita, es ella.
  const sinFav = chico({ perDay: { monumento: 1 }, must: ['m-plazamayor'] }), conFav = chico({ perDay: { monumento: 1 }, must: ['m-plazamayor'], favs: ['m-espana'] });
  const puestos = idsDe(conFav).filter(id => !(conFav.alPaso || []).includes(id));
  t(sinFav.alPaso.length === 1 && sinFav.alPaso[0] !== 'm-espana', '(control) Sin favoritos, con máximo 1, lo que se suma no es la Plaza de España', [sinFav.alPaso, idsDe(sinFav)]);
  t(puestos.includes('m-espana') || conFav.alPaso.join() === 'm-espana', 'Con la Plaza de España de favorita, es la que se suma (si el armado no la puso ya por su cuenta)', [conFav.alPaso, idsDe(conFav)]);
  t(!puestos.includes('m-espana'), '(control) y en este caso el armado no la había puesto por su cuenta', puestos);
}
{
  // «de los 15 primeros de su tipo»: sin los tres importantes en el catálogo, la Fuente de Cibeles (23.º) y Callao (34.º) no se suman
  const sin = ['m-cibeles', 'm-granvia', 'm-espana'];
  const r = arma({ paseoFijo: 'w-m-granvia', slack: true, exclude: todos.filter(id => ![...LEJOS, 'wd-Q2736564', 'wd-Q2099125', 'w-m-granvia'].includes(id)), perDay: { monumento: 3, museo: 0 } });
  t(Array.isArray(r.alPaso) && r.alPaso.length === 0 && sin.every(id => !idsDe(r).includes(id)), 'Lo que no es de los 15 primeros de su tipo en la ciudad no se suma solo, aunque sea lo único que queda sobre el paseo', [r.alPaso, idsDe(r)]);
}
{
  // pegado a algo que el viaje visita OTRO día (un día que no se rearma, o la otra tanda de la ciudad): tampoco se suma. Ese lugar no está
  // entre los que este armado puede elegir (va en `exclude`), así que la pantalla lo pasa aparte, en `yaVisita`.
  const cat = [...LEJOS, ...SOBRE.filter(id => id !== 'wd-Q2736564'), 'w-m-granvia'];
  const base = { paseoFijo: 'w-m-granvia', slack: true, exclude: todos.filter(id => !cat.includes(id)), perDay: { monumento: 1, museo: 0 } };
  const sinSaber = arma(base), sabiendo = arma({ ...base, yaVisita: ['wd-Q2736564'] });
  t(idsDe(sinSaber).includes('m-cibeles'), '(control) Sin saber que la Fuente de Cibeles está en otro día, la Plaza de Cibeles entra', [sinSaber.alPaso, idsDe(sinSaber)]);
  t(Array.isArray(sabiendo.alPaso) && !sabiendo.alPaso.includes('m-cibeles'), 'Con la Fuente de Cibeles en otro día del viaje, la Plaza de Cibeles (a 14 m) no se suma sola', [sabiendo.alPaso, idsDe(sabiendo)]);
  t(sabiendo.alPaso.every(id => !pegadoA(id, ['wd-Q2736564'])), 'Ni ninguna otra cosa pegada a ella', sabiendo.alPaso);
}
{
  // con el catálogo entero: lo que se suma cumple siempre la regla, y en un viaje sin paseos no se suma nada
  for (const [nombre, o] of [['con paseos', { perDay: { monumento: 3, museo: 1, parque: 1, paseo: 1 }, slack: true }], ['sin paseos', { perDay: { monumento: 3, museo: 1, parque: 1 }, slack: true }]]) {
    const dates = ['2027-01-19', '2027-01-20', '2027-01-21'], r = arma({ ...o, dates, days: 3, maxMs: 1500 }), malos = [];
    for (const id of r.alPaso || ['falta']) {
      const it = BY_ID[id], a = r.assign.find(x => x.id === id), paseos = a ? r.assign.filter(x => x.day === a.day && BY_ID[x.id].cat === 'paseo').map(x => BY_ID[x.id]) : [];
      if (!it || !a || !isFreePlace(it) || it.visit > 20 || !paseos.some(W => projectOnPath(W.path, it).dist <= 0.15) || it.closed.includes(new Date(dates[a.day] + 'T12:00:00').getDay())) malos.push(id);
    }
    const porDia = [0, 1, 2].map(d => r.assign.filter(a => a.day === d && BY_ID[a.id].cat === 'monumento').length);
    t(Array.isArray(r.alPaso) && !malos.length && new Set(idsDe(r)).size === idsDe(r).length && Math.max(...porDia) <= 5 && (nombre === 'con paseos' || r.alPaso.length === 0),
      `Madrid, 3 días ${nombre}: lo sumado es gratis, rápido, está sobre un paseo de su día y abre; nada repetido; ningún día pasa de 5 monumentos`, [r.alPaso, malos, porDia]);
  }
}
{
  // el descuento entra en la cuenta del día: un grupo de imprescindibles al paso de Gran Vía que, a 15 minutos de traslado cada uno, pasa la
  // jornada tranquila, y con el descuento entra (el aviso de «jornadas extensas» es el que lo dice)
  const B = dayBudgetOf('tranquilo');
  const cands = D.cityItems('madrid').filter(i => ['monumento', 'museo', 'parque'].includes(i.cat) && !/^wd-/.test(i.id) && !i.closed.includes(2) && projectOnPath(GV.path, i).dist <= 0.4).sort((a, b) => a.id < b.id ? -1 : 1);
  let elegido = null;
  const prueba = (i, l, tot) => {
    if (elegido) return;
    const sin = GV.visit + 15 + tot;
    if (l.length >= 3 && sin > B && sin - AL.min * l.length <= B - 2) { elegido = l.slice(); return; }
    for (let j = i; j < cands.length && !elegido; j++) if (sin + cands[j].visit + 15 <= B + 60) prueba(j + 1, [...l, cands[j]], tot + cands[j].visit + 15);
  };
  prueba(0, [], 0);
  t(!!elegido, 'Hay un grupo de lugares al paso de Gran Vía que pasa la jornada tranquila por menos que el descuento', elegido && elegido.map(i => i.id));
  if (elegido) {
    const r = arma({ paseoFijo: 'w-m-granvia', pace: 'tranquilo', must: elegido.map(i => i.id), perDay: { monumento: 0, museo: 0 } });
    t(elegido.every(i => idsDe(r).includes(i.id)) && idsDe(r).includes('w-m-granvia'), 'Entran todos, con el paseo', idsDe(r));
    t(!r.notes.some(n => /jornadas quedaron extensas/.test(n)), 'Con el descuento de «al paso» la jornada no queda extensa', [r.notes, elegido.map(i => [i.id, i.visit])]);
  }
}
done();
