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

// ---------- en el armado ----------
const c = getCity('madrid').center, centro = { lat: c[1], lng: c[0] };
const arma = (o = {}) => autoPlan({ slots: [], start: '2027-01-19', dates: ['2027-01-19'], days: 1, pace: 'normal', hotel: null, maxMs: 700, center: centro, ...o,
  perDay: { monumento: 1, museo: 1, parque: 0, tienda: 0, excursion: 0, paseo: 0, ...(o.perDay || {}) } });
const idsDe = r => r.assign.map(a => a.id);
const mon = r => idsDe(r).filter(id => BY_ID[id].cat === 'monumento');
// Un catálogo chico para que el armado sea siempre el mismo: tres monumentos lejos del paseo (los más importantes: son los que toma el cupo
// del viaje) y cinco sobre Gran Vía, todos rápidos y gratis. Lo demás de Madrid queda excluido.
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
const esperado = (r, tope, cerrados = []) => {
  const puestos = idsDe(r).filter(id => !(r.alPaso || []).includes(id)), out = [];
  let lugar = Math.min(2, tope - puestos.filter(id => BY_ID[id].cat === 'monumento').length);
  for (const id of SOBRE) { if (lugar <= 0) break; if (puestos.includes(id) || cerrados.includes(id) || pegadoA(id, [...puestos, ...out])) continue; out.push(id); lugar--; }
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
  t(Array.isArray(r.alPaso) && r.alPaso.length === 2 && !idsDe(r).includes('m-granvia') && r.alPaso.join() === esperado(r, 5, ['m-granvia']).join(), 'Lo que ese día cierra no se suma (Metrópolis cerrado): entran los que siguen', [r.alPaso, idsDe(r)]);
}
{
  // pegado a algo que el viaje ya visita: no se suma
  const r = chico({ must: ['wd-Q2736564'] });
  const tope = Math.max(5, mon(r).length - (r.alPaso || []).length);
  t(idsDe(r).includes('wd-Q2736564') && Array.isArray(r.alPaso) && (idsDe(r).includes('m-cibeles') ? !r.alPaso.includes('m-cibeles') : true) && r.alPaso.join() === esperado(r, tope).join(),
    'Con la Fuente de Cibeles ya en el viaje, la Plaza de Cibeles (a 14 m) no se suma sola', [r.alPaso, idsDe(r), Math.round(distKm(BY_ID['m-cibeles'], BY_ID['wd-Q2736564']) * 1000)]);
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
