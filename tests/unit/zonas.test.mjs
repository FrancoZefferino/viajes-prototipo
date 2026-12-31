// v58.68 · Zonas y paseos típicos (reglas 1 a 4 del diseño «Zonas y paseos», aprobado por Franco el 30/12/2026):
//   1. lo más importante (los 3 primeros monumentos y los 3 primeros museos de la ciudad) no se saca ni se cambia por cercanía;
//   2. cada salto de más de 800 m dentro de un día cuesta, y más cuanto más largo; el salto más largo del día no cuenta (lo que se castiga
//      es el ir y volver, no un traslado);
//   3. un día no lleva más de dos museos grandes (2 h o más); la mezcla de tipos entre los días queda como en la v58.67 (el diseño pedía
//      mezclar solo los museos: se midió y se descartó, ver lib/zonas.js);
//   4. con «Paseos a pie» activado, los paseos típicos de la ciudad entran siempre: hasta uno por día y en el orden de la lista.
// El armado trabaja contra el reloj: lo que es regla (lo que nunca puede pasar) se exige en cada armado; lo que es una mejora se mide
// sobre varios armados y con tolerancia. Al final: la mejora pierde muchos menos lugares por el camino (el arreglo del motor que acompaña
// estas reglas) y lo que encontró la revisión independiente (favoritos, una entrada en dos fechas, imprescindibles —sueltos y cercanos
// entre sí—, el típico de la persona).
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
const D = await import('../../src/data/index.js');
const { BY_ID } = D;
const { getCity, CITIES } = await import('../../src/data/cities.js');
const { hopKm } = await import('../../src/lib/utils.js');
const { autoPlan } = await import('../../src/lib/autoplan.js');
const { quickRoute } = await import('../../src/lib/optimizer.js');
const { perDayFrom, defaultPrefs } = await import('../../src/lib/prefs.js');
const { esPaseo } = await import('../../src/lib/alpaso.js');
const Z = await import('../../src/lib/zonas.js').catch(() => ({}));
const ZONAS = Z.ZONAS || {}, costoDeSaltos = Z.costoDeSaltos || (() => null), saltosDe = Z.saltosDe || (() => []), puestosDe = Z.puestosDe || (() => ({}));
const esImportante = Z.esImportante || (() => null), esMuseoGrande = Z.esMuseoGrande || (() => null), tipicosDe = Z.tipicosDe || (() => null);
const T = await import('../../src/data/tipicos.js').catch(() => ({}));
const TIPICOS = T.TIPICOS || {};

// ---------- las medidas de la regla ----------
t(ZONAS.saltoKm === 0.8, 'Zona: cuesta cada salto de más de 800 m', ZONAS);
t(ZONAS.top === 3, 'Importante: los 3 primeros monumentos y los 3 primeros museos', ZONAS);
t(ZONAS.grandeMin === 120 && ZONAS.grandesDia === 2, 'Museos: grande es el de 2 horas o más, y entran hasta dos por día', ZONAS);
t(costoDeSaltos([]) === 0 && costoDeSaltos([0.3, 0.8]) === 0, 'Un salto de 800 m o menos no cuesta nada', costoDeSaltos([0.3, 0.8]));
t(ZONAS.excesoMax === undefined && costoDeSaltos([1.8]) === 0 && costoDeSaltos([6]) === 0 && costoDeSaltos([0.5, 6, 0.7]) === 0,
  'El salto más largo del día no cuenta: un día con un solo traslado, por largo que sea, no cuesta nada (sus kilómetros de verdad se suman aparte, como siempre)', [costoDeSaltos([1.8]), costoDeSaltos([6])]);
t(Math.abs(costoDeSaltos([1.8, 1.8]) - 2) < 1e-9 && Math.abs(costoDeSaltos([6, 1.8]) - 2) < 1e-9,
  'Del segundo salto largo en adelante cuentan: con dos, cuenta el más corto (uno de 1,8 km cuesta 2: 1 km de más, 1² + 1)', [costoDeSaltos([1.8, 1.8]), costoDeSaltos([6, 1.8])]);
t(costoDeSaltos([3, 1.8]) > 2 * costoDeSaltos([3, 1.3]) && costoDeSaltos([3, 1.3]) > 2 * costoDeSaltos([3, 1.05]), 'Cuesta más cuanto más largo: el doble de exceso cuesta más del doble', [costoDeSaltos([3, 1.05]), costoDeSaltos([3, 1.3]), costoDeSaltos([3, 1.8])]);
t(Math.abs(costoDeSaltos([2.8, 2.8]) - 6) < 1e-9 && Math.abs(costoDeSaltos([2.8, 0.5, 2.8, 1.3]) - 6.75) < 1e-9,
  'Ir y volver cuesta: dos saltos de 2,8 km cuestan 6 (2² + 2) y, con otro de 1,3 km, 0,75 más', [costoDeSaltos([2.8, 2.8]), costoDeSaltos([2.8, 0.5, 2.8, 1.3])]);
t(ZONAS.peso === 4, 'Y en el objetivo del armado pesa 4: un segundo salto de 1,8 km cuesta como 8 km de recorrido', ZONAS.peso);
t(Math.abs(costoDeSaltos([1.8, 1.8, 1.8, 0.5]) - 4) < 1e-9, 'Los saltos de un día se suman (menos el más largo)', costoDeSaltos([1.8, 1.8, 1.8, 0.5]));

D.setCityData('madrid');
{
  const its = D.cityItems('madrid'), P = puestosDe(its);
  const mon = its.filter(i => i.cat === 'monumento' && !i.custom), mus = its.filter(i => i.cat === 'museo' && !i.custom), par = its.filter(i => i.cat === 'parque' && !i.custom);
  t(P[mon[0].id] === 0 && P[mon[3].id] === 3 && P[mus[2].id] === 2 && P[par[0].id] === 0, 'puestosDe: el puesto de cada lugar entre los de su tipo, en el orden del catálogo', [P[mon[0].id], P[mon[3].id], P[mus[2].id]]);
  t(['m-prado', 'm-reina', 'm-thyssen'].every(id => esImportante(BY_ID[id], P) === true), 'Madrid: el Prado, el Reina Sofía y el Thyssen son importantes');
  t(mon.slice(0, 3).every(i => esImportante(i, P) === true) && esImportante(mon[3], P) === false && esImportante(mus[3], P) === false, 'Los tres primeros monumentos también; el cuarto de cada tipo, no', [mon[3].id, mus[3].id]);
  t(esImportante(par[0], P) === false && esImportante(BY_ID['w-m-granvia'], P) === false && esImportante(null, P) === false, 'Un parque o un paseo no son «importantes» para esta regla (el primer parque tampoco)');
  t(esMuseoGrande(BY_ID['m-prado']) === true && esMuseoGrande(BY_ID['m-thyssen']) === true && esMuseoGrande(BY_ID['m-sorolla']) === false, 'Museo grande: el Prado (180 min) y el Thyssen (120) sí; el Sorolla (60) no', [BY_ID['m-prado'].visit, BY_ID['m-thyssen'].visit, BY_ID['m-sorolla'].visit]);
  t(esMuseoGrande(BY_ID['m-palacio']) === false && esMuseoGrande(BY_ID['m-prado'], 25) === false, 'Un monumento largo no cuenta, y un museo que se ve por fuera (25 min) tampoco');
  const s = saltosDe([BY_ID['m-prado'], BY_ID['w-m-granvia'], BY_ID['m-cibeles']]);
  t(s.length === 2 && Math.abs(s[0] - hopKm(BY_ID['m-prado'], BY_ID['w-m-granvia'])) < 1e-9 && Math.abs(s[1] - hopKm(BY_ID['w-m-granvia'].end, BY_ID['m-cibeles'])) < 1e-9 && s[1] < 0.1,
    'saltosDe: después de un paseo se sale de su final (de Gran Vía a Cibeles hay menos de 100 m)', s);
}

// ---------- la lista de paseos típicos (un dato de cada ciudad: lista aprobada por Franco el 30/12/2026) ----------
const LISTA = { madrid: ['w-m-granvia', 'w-m-retiro', 'w-m-austrias'], paris: ['w-sena', 'w-montmartre', 'w-champs'], roma: ['w-r-centro', 'w-r-antigua', 'w-r-trastevere'],
  praga: ['w-p-real', 'w-p-petrin', 'w-p-josefov'], viena: ['w-vi-ring', 'w-vi-centro', 'w-vi-schonbrunn'], salzburgo: ['w-salzburgo-altstadt', 'w-salzburgo-monchsberg'] };
t(JSON.stringify(TIPICOS) === JSON.stringify(LISTA), 'La lista es la aprobada: seis ciudades, 17 paseos, en su orden de prioridad', TIPICOS);
{
  const malos = [];
  for (const [c, l] of Object.entries(TIPICOS)) {
    if (!CITIES.some(x => x.id === c)) { malos.push(c + ': no es una ciudad'); continue; }
    const its = new Map(D.cityItems(c).map(i => [i.id, i]));
    if (new Set(l).size !== l.length) malos.push(c + ': repetido');
    for (const id of l) if (!esPaseo(its.get(id))) malos.push(c + ': ' + id + ' no es un paseo de la app en esa ciudad');
  }
  t(malos.length === 0, 'Cada típico es un paseo de la app de su ciudad, sin repetir', malos);
  t(JSON.stringify(tipicosDe('madrid')) === JSON.stringify(LISTA.madrid) && Array.isArray(tipicosDe('lisboa')) && tipicosDe('lisboa').length === 0 && tipicosDe(null).length === 0 && tipicosDe('constructor').length === 0,
    'tipicosDe: la lista de la ciudad, o ninguna si no tiene (no es una fórmula: las demás ciudades siguen como estaban)', [tipicosDe('madrid'), tipicosDe('lisboa')]);
  const l = tipicosDe('madrid'); if (l && l.push) l.push('x');
  t((tipicosDe('madrid') || []).length === 3, 'tipicosDe devuelve una copia: cambiarla no cambia el dato');
}

// ---------- el armado ----------
const PD = { ...perDayFrom(defaultPrefs().interests), paseo: 1, tienda: 0, excursion: 0 };   // lo que arma la app sin tocar nada, con «Paseos a pie» activado
const fechas = n => [...Array(n)].map((_, i) => `2027-01-${String(19 + i).padStart(2, '0')}`);
const plan = (city, days, o = {}) => {
  D.setCityData(city);
  const c = getCity(city), dates = fechas(days);
  return autoPlan({ slots: [], start: dates[0], dates, days, perDay: PD, pace: 'normal', hotel: null, maxMs: 1200, center: { lat: c.center[1], lng: c.center[0] }, slack: true, tipicos: tipicosDe(city) || [], ...o });
};
const porDia = r => { const m = {}; for (const a of r.assign) (m[a.day] ||= []).push(a.id); return m; };
const tops = (city, n = 3) => { const its = D.cityItems(city).filter(i => !i.custom); return [...its.filter(i => i.cat === 'monumento').slice(0, n), ...its.filter(i => i.cat === 'museo').slice(0, n)].map(i => i.id); };
const grandesDe = ids => ids.filter(id => esMuseoGrande(BY_ID[id])).length;
// los saltos de más de `km` de cada día de un armado, en el orden aproximado del día (el mismo que mira el armado): [cuántos hay, cuántos días tienen dos o más]
const saltosLargos = (r, km) => { let n = 0, dobles = 0; for (const ids of Object.values(porDia(r))) { const k = saltosDe(quickRoute(ids, null).order.flat().map(id => BY_ID[id]).filter(Boolean)).filter(x => x > km).length; n += k; if (k >= 2) dobles++; } return [n, dobles]; };

const SEIS = Object.keys(LISTA);
let faltaImp = [], faltaTip = [], dosTip = [], tresGrandes = [], largos = 0, dobles = 0, dias = 0, visitas = 0;
for (const city of SEIS) for (const n of [3, 4]) {
  const r = plan(city, n), ids = new Set(r.assign.map(a => a.id)), pd = porDia(r);
  for (const id of tops(city)) if (!ids.has(id)) faltaImp.push(`${city} ${n}: ${id}`);
  for (const id of LISTA[city].slice(0, n)) if (!ids.has(id)) faltaTip.push(`${city} ${n}: ${id}`);
  for (const [d, l] of Object.entries(pd)) {
    if (l.filter(id => LISTA[city].includes(id)).length > 1) dosTip.push(`${city} ${n} día ${d}`);
    if (grandesDe(l) > 2) tresGrandes.push(`${city} ${n} día ${d}`);
  }
  const [sl, sd] = saltosLargos(r, 1.2); largos += sl; dobles += sd;
  dias += Object.keys(pd).length; visitas += r.assign.filter(a => BY_ID[a.id].cat !== 'paseo').length;
}
t(dias === 42, 'Se armaron los 42 días (seis ciudades, 3 y 4 días)', dias);
t(faltaImp.length === 0, 'Regla 1: lo más importante de cada ciudad entra en los 12 viajes (3 monumentos y 3 museos: 72 lugares)', faltaImp);
t(faltaTip.length === 0, 'Regla 4: los paseos típicos entran todos, en el orden de la lista (34 paseos)', faltaTip);
t(dosTip.length === 0, 'Regla 4: nunca dos paseos típicos el mismo día', dosTip);
t(tresGrandes.length === 0, 'Regla 3: ningún día tiene más de dos museos grandes', tresGrandes);
// Regla 2, medida con tolerancia (31/12/2026, estos mismos 12 viajes, tres corridas):
//                                    saltos de más de 1,2 km   días con dos o más (ir y volver)   visitas
//   v58.67                                   13 a 20                    3 o 4                      221 a 224
//   v58.68 sin la regla (peso 0)             24 a 26                      8                     (no se mide acá)
//   v58.68                                   12 a 16                    0 a 2                      208 a 211
// Lo que la regla saca es el ir y volver. El total de saltos largos no baja contra la v58.67 porque ahora entra todo lo importante y los
// paseos típicos, y varios quedan lejos (el Vaticano, Montmartre, Schönbrunn): a esos hay que ir igual, y el salto más largo de cada día
// no cuenta. En estos 12 viajes queda parecido; en la medida ancha del informe (24 viajes de 2 a 5 días, 84 días) SUBE: de 26 a 28 con la
// v58.67 a entre 33 y 37. Los topes de abajo tienen margen sobre lo medido: el armado trabaja contra el reloj y cambia de una corrida a otra.
// «Sin la regla» se mide acá poniendo el peso en 0 y volviéndolo a dejar: es la única forma de ver qué hace la regla sola.
let largos0 = 0, dobles0 = 0;
{
  const peso = ZONAS.peso;
  try { ZONAS.peso = 0; for (const city of SEIS) for (const n of [3, 4]) { const [sl, sd] = saltosLargos(plan(city, n), 1.2); largos0 += sl; dobles0 += sd; } }
  finally { ZONAS.peso = peso; }
}
t(ZONAS.peso === 4, 'El peso de la regla de zona quedó como estaba después de medir sin ella', ZONAS.peso);
t(dobles <= 3, 'Regla 2: casi ningún día va y vuelve (hasta 3 días de 42 con dos o más saltos de más de 1,2 km; medido, de 0 a 2; en la v58.67, 3 o 4)', { dobles, sinLaRegla: dobles0 });
t(dobles * 2 <= dobles0, 'Regla 2: y son la mitad o menos que sin la regla (peso 0)', { dobles, sinLaRegla: dobles0 });
t(largos <= 20, 'Regla 2: los saltos de más de 1,2 km quedan acotados aunque ahora entra todo lo importante (hasta 20 en estos 42 días; en la v58.67, de 13 a 20; en viajes de 2 y 5 días son más que antes: ver el informe)', { largos, sinLaRegla: largos0 });
t(largos < largos0, 'Regla 2: y sin la regla serían más', { largos, sinLaRegla: largos0 });
t(visitas >= 198, 'Y no a costa de vaciar los días: los paseos típicos ocupan su tiempo, pero las visitas siguen estando (198 o más en 42 días; medido, de 208 a 211; en la v58.67, de 221 a 224)', visitas);

// ---- en el orden de la lista: con menos días que paseos típicos entran los primeros
{
  const r = plan('madrid', 2), ids = new Set(r.assign.map(a => a.id));
  t(ids.has('w-m-granvia') && ids.has('w-m-retiro') && !ids.has('w-m-austrias'), 'Madrid, 2 días: entran Gran Vía y El Retiro (los dos primeros), uno por día', r.assign.filter(a => BY_ID[a.id].cat === 'paseo'));
  t(Object.values(porDia(r)).every(l => l.filter(id => BY_ID[id].cat === 'paseo').length <= 1), 'y con un paseo por día de máximo, ningún día lleva dos');
}
// ---- sin «Paseos a pie» no entra ninguno, aunque la ciudad tenga típicos
{
  const r = plan('madrid', 3, { perDay: { ...PD, paseo: 0 } });
  t(r.assign.length >= 12 && r.assign.every(a => BY_ID[a.id].cat !== 'paseo'), 'Sin pedir paseos no entra ningún paseo', r.assign.filter(a => BY_ID[a.id].cat === 'paseo'));
  t(tops('madrid').every(id => r.assign.some(a => a.id === id)), 'y lo más importante entra igual (la regla 1 no depende de los paseos)', tops('madrid').filter(id => !r.assign.some(a => a.id === id)));
}
// ---- un típico que la persona sacó no vuelve, y entra el siguiente de la lista
{
  const r = plan('madrid', 2, { exclude: ['w-m-granvia'] }), ids = new Set(r.assign.map(a => a.id));
  t(!ids.has('w-m-granvia') && ids.has('w-m-retiro') && ids.has('w-m-austrias'), 'Madrid, 2 días, sin Gran Vía: entran El Retiro y los Austrias', r.assign.filter(a => BY_ID[a.id].cat === 'paseo'));
}
// ---- una ciudad sin lista de típicos: los paseos siguen entrando como siempre
{
  const r = plan('lisboa', 3);
  t(r.assign.length >= 12 && r.assign.some(a => BY_ID[a.id].cat === 'paseo'), 'Lisboa (sin lista): arma como siempre y suma paseos', r.assign.length);
  t(Object.values(porDia(r)).every(l => grandesDe(l) <= 2), 'y tampoco pasa de dos museos grandes por día');
}
// ---- los gustos de la persona mandan: con 0 museos no entra ni el más importante; con límites estrictos no se pasa ningún máximo
{
  const r = plan('madrid', 3, { perDay: { ...PD, museo: 0 } });
  t(r.assign.every(a => BY_ID[a.id].cat !== 'museo'), 'Con 0 museos por día no entra ninguno (tampoco el Prado)', r.assign.filter(a => BY_ID[a.id].cat === 'museo'));
  const e = plan('madrid', 3, { perDay: { monumento: 2, museo: 1, parque: 1, paseo: 1, tienda: 0, excursion: 0 }, slack: false }), pd = porDia(e);
  const pasa = Object.entries(pd).filter(([, l]) => { const k = {}; for (const id of l) k[BY_ID[id].cat] = (k[BY_ID[id].cat] || 0) + 1; return (k.monumento || 0) > 2 || (k.museo || 0) > 1 || (k.parque || 0) > 1 || (k.paseo || 0) > 1; });
  t(pasa.length === 0, 'Con límites estrictos (2 monumentos, 1 museo, 1 parque y 1 paseo) ningún día pasa un máximo', pasa);
  t(['m-prado', 'm-reina', 'm-thyssen'].every(id => e.assign.some(a => a.id === id)), 'y con 1 museo por día en 3 días entran los tres importantes', e.assign.filter(a => BY_ID[a.id].cat === 'museo').map(a => a.id));
}
// ---- lo imprescindible y lo que tiene entrada siguen mandando sobre el tope de museos grandes
{
  D.setCityData('viena');
  const g = D.cityItems('viena').filter(i => esMuseoGrande(i)).slice(0, 3).map(i => i.id), f = fechas(3);
  const r = plan('viena', 3, { tickets: g.map(id => ({ placeId: id, date: f[0] })) });
  t(g.length === 3 && g.every(id => r.assign.some(a => a.id === id && a.day === 0)), 'Tres museos grandes con entrada para el mismo día quedan los tres ese día', r.assign.filter(a => g.includes(a.id)));
  t(r.assign.filter(a => a.day === 0 && !g.includes(a.id) && esMuseoGrande(BY_ID[a.id])).length === 0, 'y a ese día el armado no le suma otro museo grande');
}
// ---- la mejora no pierde lugares por el camino (la guarda de la v58.68)
// El armado mejora un reparto moviendo, intercambiando y reemplazando lugares mientras baje el objetivo, y después saca el que obliga a un
// desvío grande. Las dos cosas se medían distinto: un lugar lejano podía entrar a un día por un reemplazo (porque el día quedaba más parejo)
// y salir en el paso siguiente por lejano, y cada vuelta se perdía un lugar. Hasta la v58.67 eso casi no se notaba porque la búsqueda
// terminaba en un reparto estable; con lo más importante primero y la regla de zona dejó de encontrarlo (Salzburgo, 7 días, sin paseos:
// de 29 lugares a 21 o 23, cinco corridas de cinco; con la guarda, 28 o 29). Desde la v58.68 la mejora no deja un lugar donde el paso de
// «sacar» lo sacaría. Medido el 31/12/2026; el tope de abajo tiene margen porque el armado trabaja contra el reloj.
{
  D.setCityData('salzburgo');
  const c = getCity('salzburgo'), dates = [...Array(7)].map((_, i) => `2027-03-${String(1 + i).padStart(2, '0')}`);
  const r = autoPlan({ slots: [], start: dates[0], dates, days: 7, perDay: { monumento: 3, museo: 2, parque: 1, tienda: 0, excursion: 0, paseo: 0 }, pace: 'normal', hotel: null, maxMs: 4000, center: { lat: c.center[1], lng: c.center[0] }, slack: true });
  const porD = dates.map((_, d) => r.assign.filter(a => a.day === d).length);
  t(r.assign.length >= 26, 'Salzburgo, 7 días, sin paseos: la mejora no pierde lugares por el camino (26 o más; en la v58.67, 29)', [r.assign.length, porD]);
  t(!!r.reparto && r.reparto.necesarios <= 6, 'y el armado sigue viendo que sobra un día (hacen falta 6 o menos)', r.reparto);
  t(porD.filter(n => n > 0).every(n => n >= 3), 'ningún día con visitas queda con una o dos', porD);
}
// ---- lo que encontró la revisión independiente (31/12/2026)
// (a) Los favoritos de la persona van antes que lo más importante. Con lo importante primero, en un viaje corto lo importante se llevaba
//     todo el tiempo y los favoritos quedaban afuera (medido antes de corregir, 7 favoritos en 2 días: Roma y Viena 0 de 7; con la v58.67
//     entraban 4 y 6). Ahora se eligen primero, no salen para que entre algo importante y valen como lo más importante al comparar
//     repartos (después de corregir: 6 de 7 en las dos). Sin favoritos el armado no cambia.
for (const city of ['roma', 'viena']) {
  D.setCityData(city);
  const its = D.cityItems(city).filter(i => !i.custom), de = k => its.filter(i => i.cat === k);
  const favs = [...de('monumento').slice(5, 9), ...de('museo').slice(4, 7)].map(i => i.id);   // puestos 6.º a 9.º y 5.º a 7.º: no son «importantes»
  const r = plan(city, 2, { favs }), ids = new Set(r.assign.map(a => a.id)), n = favs.filter(id => ids.has(id)).length;
  t(favs.length === 7 && n >= 4, `${city}, 2 días, 7 favoritos que no son de lo más importante: entran 4 o más (lo importante no les saca el lugar)`, [n, favs.filter(id => !ids.has(id))]);
  t(tops(city).filter(id => ids.has(id)).length >= 2, `…y con el tiempo que queda sigue entrando parte de lo más importante de ${city} (2 o más de 6)`, tops(city).filter(id => !ids.has(id)));
}
// (b) Un lugar con entradas en dos fechas, cuando la primera cae en un día que no se arma: la segunda fecha está en su día sin que el armado
//     la haya puesto. «Lo importante entra» la sacaba creyendo que liberaba su tiempo (la visita se devuelve igual) y el día quedaba pasado
//     de jornada (515 minutos de visitas contra 450; con la v58.67 y después de corregir, 450 o menos).
{
  D.setCityData('madrid');
  const c = getCity('madrid'), f = fechas(2);
  const r = autoPlan({ slots: [{ from: 1200, until: 1260, keep: [] }, { from: 570, keep: [] }], start: f[0], dates: f, days: 2, perDay: { monumento: 3, museo: 2, parque: 1, tienda: 0, excursion: 0, paseo: 0 },
    pace: 'normal', hotel: null, maxMs: 1500, center: { lat: c.center[1], lng: c.center[0] }, slack: true, tickets: f.map(date => ({ placeId: 'm-sorolla', date })) });
  const sor = r.assign.filter(a => a.id === 'm-sorolla').map(a => a.day).sort(), min = r.assign.filter(a => a.day === 1).reduce((x, a) => x + BY_ID[a.id].visit + 15, 0);
  t(sor.join() === '0,1', 'Una entrada en dos fechas (la primera, en un día que no se arma): el lugar queda una vez en cada fecha', sor);
  t(min <= 480, '…y el día de la segunda fecha no queda pasado de jornada (480 minutos de visitas o menos)', min);
}
// (c) Un imprescindible alarga el día solo si no entra de otra forma. Lo imprescindible puede pasar la jornada, y la mejora usaba ese
//     permiso para acortar el recorrido aunque todo entrara en días normales; con lo más importante protegido, además, ya no se corregía
//     solo. Seis ciudades, 2 y 3 días, con 4 imprescindibles (los monumentos 5.º a 7.º y el 5.º museo): medido el 31/12/2026, antes de
//     corregir, 10 de los 12 viajes avisaban «jornadas extensas» (con la v58.67, más o menos la mitad); ahora, ninguno. El tope tiene margen.
{
  let extensas = 0, faltan = 0, n = 0; const cuales = [];
  for (const city of SEIS) for (const days of [2, 3]) {
    D.setCityData(city);
    const its = D.cityItems(city).filter(i => !i.custom), de = k => its.filter(i => i.cat === k);
    const must = [...de('monumento').slice(4, 7), ...de('museo').slice(4, 5)].map(i => i.id);
    const r = plan(city, days, { must }), ids = new Set(r.assign.map(a => a.id));
    n++; faltan += must.filter(id => !ids.has(id)).length;
    if ((r.notes || []).some(x => /extensas/.test(x))) { extensas++; cuales.push(city + ' ' + days); }
  }
  t(n === 12 && faltan === 0, 'Con 4 imprescindibles por viaje (12 viajes) entran todos los imprescindibles', faltan);
  t(extensas <= 2, 'y el armado no alarga las jornadas si no hace falta: como mucho 2 de los 12 viajes avisan «jornadas extensas» (medido: 0)', [extensas, cuales]);
}
// (d) «Hasta un paseo típico por día» también cuenta el típico que ya puso la persona (acá, con una entrada para el primer día): el armado
//     no le suma otro típico a ese día. Antes solo contaba los que ponía él.
for (const city of ['madrid', 'roma']) {
  const f = fechas(2), lista = tipicosDe(city);
  const r = plan(city, 2, { tickets: [{ placeId: lista[0], date: f[0] }] }), pd = porDia(r);
  const porDiaTip = [0, 1].map(d => (pd[d] || []).filter(id => lista.includes(id)));
  t((pd[0] || []).includes(lista[0]) && porDiaTip.every(x => x.length <= 1), `${city}, 2 días, con entrada para un paseo típico el primer día: ningún día queda con dos típicos`, porDiaTip);
}
// (e) Segunda ronda de la revisión: imprescindibles que quedan CERCA ENTRE SÍ (lo famoso suele estar junto). El reparto inicial los ubicaba
//     por cercanía a la semilla y, como lo imprescindible puede pasar la jornada, los juntaba todos en un día aunque el otro estuviera
//     vacío. Ahora primero se reparten dentro de la jornada normal y el permiso de alargar se usa solo para lo que no entró así.
//     Imprescindibles: los más cercanos al monumento n.º 1, abiertos todos los días, hasta el 75 % del tiempo del viaje. Seis ciudades,
//     2 y 3 días, con y sin paseos (24 viajes). Medido el 31/12/2026: «jornadas extensas» en 22 viajes con la v58.67, 13 antes de
//     corregir y 0 después. Roma, 2 días, sin paseos: días de 555 y 490 minutos de visitas antes de corregir; con la v58.67, 445 y 435.
{
  const { distKm } = await import('../../src/lib/utils.js');
  let extensas = 0, faltan = 0, n = 0, roma = null; const cuales = [];
  for (const city of SEIS) for (const days of [2, 3]) for (const paseo of [0, 1]) {
    D.setCityData(city);
    const f = fechas(days), its = D.cityItems(city).filter(i => !i.custom), de = k => its.filter(i => i.cat === k), o = de('monumento')[0];
    const abre = i => f.every(x => !(i.closed || []).includes(new Date(x + 'T12:00:00').getDay())) && !i.months && !(i.open && +i.open.slice(0, 2) >= 15);
    const must = []; let min = 0;
    for (const i of [...de('monumento').slice(0, 25), ...de('museo').slice(0, 15)].filter(abre).sort((a, b) => distKm(a, o) - distKm(b, o))) if (min + i.visit + 15 <= 450 * days * 0.75) { min += i.visit + 15; must.push(i.id); }
    const r = plan(city, days, { must, perDay: { ...PD, paseo }, tipicos: paseo ? tipicosDe(city) || [] : [] }), ids = new Set(r.assign.map(a => a.id));
    n++; faltan += must.filter(id => !ids.has(id)).length;
    if ((r.notes || []).some(x => /extensas/.test(x))) { extensas++; cuales.push(`${city} ${days}${paseo ? ' con paseos' : ''}`); }
    if (city === 'roma' && days === 2 && !paseo) roma = [0, 1].map(d => r.assign.filter(a => a.day === d).reduce((x, a) => x + BY_ID[a.id].visit + 15, 0));
  }
  t(n === 24 && faltan === 0, 'Imprescindibles cercanos entre sí (24 viajes, hasta el 75 % del tiempo): entran todos', faltan);
  t(extensas <= 3, 'y no se juntan en un día para alargarlo si entran repartidos: como mucho 3 de los 24 viajes avisan «jornadas extensas» (medido: 0; con la v58.67, 22)', [extensas, cuales]);
  t(roma && Math.max(...roma) <= 480, 'Roma, 2 días, sin paseos, 8 imprescindibles cerca del Coliseo: ningún día pasa de 480 minutos de visitas (v58.67: 445 y 435)', roma);
}
done();
