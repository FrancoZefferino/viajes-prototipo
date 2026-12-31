// v58.67 · Sin ida y vuelta por la misma calle (regla 7 del diseño de paseos; pedida por Franco el 30/12/2026).
// Antes de cortar un paseo para visitar algo, se compara con visitarlo desde la punta más cercana (antes de empezar o después de
// terminar), contando hacia dónde sigue el día. Gana lo que menos cuesta; si dan parecido, el camino que no repite calle.
// Caso medido (Madrid): Gran Vía con el Thyssen. El paseo se cortaba pasando Metrópolis, se bajaba al museo (394 m), se volvía por la
// misma calle (394 m) para terminar en Cibeles, y de ahí al Prado (788 m).
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
const D = await import('../../src/data/index.js');
const { BY_ID } = D;
const { CITIES, getCity } = await import('../../src/data/cities.js');
const { pathLenKm, projectOnPath, distKm } = await import('../../src/lib/utils.js');
const { makeBlocks, orderDay, planDay, simulate, quickRouteKm } = await import('../../src/lib/optimizer.js');
const ONWAY = ['monumento', 'museo', 'parque', 'tienda', 'restaurante'];
const ctxDe = (city, iso, extra = {}) => { const dt = new Date(iso + 'T12:00:00'); return { fixed: {}, outside: {}, after: {}, pause: {}, tour: {}, limitMax: null, dayFrom: null, wd: dt.getDay(), month: dt.getMonth() + 1, fecha: iso, hotel: null, city, profile: {}, prefs: {}, startMin: 0, endMax: null, trf: {}, cut: null, ...extra }; };
const esPaso = id => !!(BY_ID[id] && BY_ID[id].path);
const raiz = id => (BY_ID[id] && BY_ID[id].parent) || id;
// ¿la parada queda entre dos tramos del mismo paseo? (= el paseo se cortó para visitarla)
const cortaEl = (o, id) => { const i = o.indexOf(id); return i > 0 && o.slice(0, i).some(esPaso) && o.slice(i + 1).some(esPaso); };
const cobertura = o => {   // por paseo: ¿sus tramos lo cubren de punta a punta, sin huecos?
  const mal = [];
  for (const w of new Set(o.filter(esPaso).map(raiz))) {
    const ts = o.filter(id => esPaso(id) && raiz(id) === w);
    if (ts.length === 1 && !ts[0].includes('#')) continue;
    const L = pathLenKm(BY_ID[w].path); let at = 0;
    for (const id of ts) { const [a, b] = id.split('#')[1].split('-').map(Number); if (Math.abs(a - at) > 0.011) mal.push(`${w}: hueco ${at}→${a}`); at = b; }
    if (Math.abs(L - at) > 0.011) mal.push(`${w}: faltan ${Math.round((L - at) * 1000)} m`);
  }
  return mal;
};

D.setCityData('madrid');
const M = ctxDe('madrid', '2027-01-19');
// ---------- el caso de Franco ----------
{
  const ids = ['w-m-granvia', 'm-espana', 'm-granvia', 'm-thyssen', 'm-cibeles', 'm-prado'];
  const viejo = orderDay(ids, { ...M, sinPuntas: true }), sv = simulate(viejo, M);
  t(cortaEl(viejo, 'm-thyssen') && sv.walkKm > 3.5, 'Como era (sinPuntas): el paseo de Gran Vía se corta para bajar al Thyssen y el día camina más de 3,5 km', [viejo, sv.walkKm]);
  const o = orderDay(ids, M), s = simulate(o, M);
  t(!cortaEl(o, 'm-thyssen'), 'Gran Vía ya no se corta para bajar al Thyssen y volver', o);
  const iC = o.indexOf('m-cibeles'), iT = o.indexOf('m-thyssen'), iP = o.indexOf('m-prado');
  t(Math.abs(iC - iT) === 1 && Math.abs(iT - iP) === 1, 'El Thyssen se visita entre Cibeles (la punta del paseo) y el Prado', o);
  t(cortaEl(o, 'm-granvia'), 'Metrópolis, que está sobre el paseo (9 m), se sigue visitando al pasar', o);
  t(s.walkKm < 3.2 && s.walkKm < sv.walkKm - 0.5, 'El día camina por lo menos 500 m menos que antes', [s.walkKm, sv.walkKm]);
  t(s.cost < sv.cost, 'Y cuesta menos en la cuenta del armado', [s.cost, sv.cost]);
  t(!cobertura(o).length && [...new Set(o.map(raiz))].sort().join() === [...ids].sort().join(), 'No se pierde nada: están todos los lugares y el paseo se recorre entero', [cobertura(o), o]);
  const nombres = planDay(ids, M).filter(esPaso).map(id => BY_ID[id].name);
  t(nombres.length === 2 && /tramo 1 de 2/.test(nombres[0]) && /tramo 2 de 2/.test(nombres[1]), 'Los tramos se llaman «tramo 1 de 2» y «tramo 2 de 2» (no quedan nombres de otra variante)', nombres);
  // La cuenta rápida de km (quickRouteKm: la usan el armado y «pasar a otro día») parte el paseo a su manera, sin el repaso: con los mismos
  // lugares lo corta en tres. Comparte los tramos con el día que se está mostrando, así que no les puede cambiar el nombre (revisión
  // independiente del 31/12/2026: después de esa cuenta el primer tramo decía «tramo 1 de 3» en un día de dos tramos).
  const orden = planDay(ids, M); quickRouteKm(ids, null);
  const despues = orden.filter(esPaso).map(id => BY_ID[id].name);
  t(despues.join('|') === nombres.join('|'), 'La cuenta rápida de km no les cambia el nombre a los tramos del día', despues);
  t(orden.filter(esPaso).map(id => !!BY_ID[id].first).join() === 'true,false', 'Ni cuál es el primer tramo', orden.filter(esPaso).map(id => !!BY_ID[id].first));
}
// ---------- lo que queda en el medio de un paseo largo, lejos de las dos puntas, se sigue visitando al pasar ----------
{
  const ids = ['w-m-granvia', 'm-sol', 'm-espana', 'm-cibeles'], o = orderDay(ids, M);
  t(cortaEl(o, 'm-sol'), 'Sol (a 371 m del medio de Gran Vía, a casi 1 km de cada punta) se visita cortando el paseo, como antes', o);
}
// ---------- «si dan parecido, el camino que no repite calle» y «hacia dónde sigue el día», con un paseo de regla ----------
{
  // un paseo recto de 1,2 km hacia el este y lugares de prueba a su alrededor (copias de lugares reales, con otra ubicación)
  const base = BY_ID['m-cibeles'], lat0 = 40.40, lng0 = -3.70, kmLat = 1 / 111.32, kmLng = 1 / (111.32 * Math.cos(lat0 * Math.PI / 180));
  const en = (x, y) => ({ lat: lat0 + y * kmLat, lng: lng0 + x * kmLng });
  const pone = (id, x, y, extra = {}) => { BY_ID[id] = { ...base, id, name: id, ...en(x, y), wiki: null, ...extra }; return id; };
  const W = 'w-prueba-recto', pts = []; for (let x = 0; x <= 1.2001; x += 0.1) { const p = en(x, 0); pts.push([p.lat, p.lng]); }
  BY_ID[W] = { ...BY_ID['w-m-granvia'], id: W, name: 'Paseo de prueba', path: pts, traza: null, lat: pts[0][0], lng: pts[0][1], end: { lat: pts[pts.length - 1][0], lng: pts[pts.length - 1][1] }, km: 1.2, visit: 30 };
  const sobre = pone('p-sobre', 0.6, 0.02);                 // a 20 m del medio
  // a 150 m del trazado y a 270 m del final en línea recta: cortar son 300 m (ida y vuelta), desde la punta 309 m y sin repetir calle
  const parecido = pone('p-parecido', 0.93, 0.15);
  let o = orderDay([W, sobre, parecido], M);
  t(cortaEl(o, sobre) && !cortaEl(o, parecido), 'Si cortar y la punta dan parecido (300 m y 309 m), gana la punta: no se repite calle', o);
  // a 150 m del trazado y a 430 m del final: cortar son 300 m, desde la punta 455 m; lo que sigue está para el otro lado
  const lejos = pone('p-lejos', 0.77, 0.15), otro = pone('p-otro-lado', 1.25, -0.3);
  o = orderDay([W, sobre, lejos, otro], M);
  t(cortaEl(o, lejos), 'Si la punta queda bastante más lejos y el día sigue para otro lado, se corta el paseo como antes', o);
  // el mismo lugar, pero el día sigue justo detrás de él: desde la punta se pasa por él de camino
  const detras = pone('p-detras', 0.77, 0.75);
  o = orderDay([W, sobre, lejos, detras], M);
  t(!cortaEl(o, lejos) && Math.abs(o.indexOf(lejos) - o.indexOf(detras)) === 1, '«Hacia dónde sigue el día»: si lo siguiente queda detrás de ese lugar, se lo visita de camino, sin cortar el paseo', o);
  // antes de empezar: un lugar pegado al principio, viniendo de ese lado
  const alPrincipio = pone('p-principio', 0.27, 0.15);
  o = orderDay([W, sobre, alPrincipio], M);
  t(!cortaEl(o, alPrincipio) && cortaEl(o, sobre), 'Lo mismo del lado del principio: se visita antes de empezar (o después de terminar, en el otro sentido)', o);
  for (const id of [W, sobre, parecido, lejos, otro, detras, alPrincipio]) delete BY_ID[id];
}
// ---------- en todas las ciudades: nunca peor que antes, nadie se pierde y el paseo se recorre entero ----------
{
  let casos = 0, mejoran = 0, cambian = 0; const peores = [], rotos = [], tarde = [];
  for (const c of CITIES.filter(c => c.ready)) {
    D.setCityData(c.id);
    const all = D.cityItems(c.id), ctx = ctxDe(c.id, '2027-01-19');
    const places = all.filter(i => ONWAY.includes(i.cat) && !i.virtual && !i.end);
    for (const W of all.filter(i => i.cat === 'paseo' && i.path && !i.virtual && !i.custom)) {
      const r = (getCity(c.id).transit || {}).water ? 0.25 : 0.6;
      const near = places.map(p => ({ p, pr: projectOnPath(W.path, p) })).filter(x => x.pr.dist <= r).sort((a, b) => b.pr.dist - a.pr.dist);
      if (!near.length) continue;
      // los 3 más alejados del trazado (los que más caminan de ida y vuelta), uno pegado y un lugar más para darle un «después» al día
      const elegidos = [...near.slice(0, 3), near[near.length - 1]].map(x => x.p.id);
      const resto = places.find(p => !near.some(x => x.p === p));
      const ids = [...new Set([W.id, ...elegidos, ...(resto ? [resto.id] : [])])];
      const a = orderDay(ids, { ...ctx, sinPuntas: true }), b = orderDay(ids, ctx), sa = simulate(a, ctx), sb = simulate(b, ctx);
      casos++;
      if (a.join() !== b.join()) cambian++;
      if (sb.cost < sa.cost - 0.01) mejoran++;
      if (sb.cost > sa.cost + 1.01) peores.push([c.id, W.id, +sa.cost.toFixed(1), +sb.cost.toFixed(1)]);
      if (sb.end > sa.end + 1 + 1e-6) tarde.push([c.id, W.id, sa.end, sb.end]);
      if (cobertura(b).length || [...new Set(b.map(raiz))].sort().join() !== [...ids].sort().join()) rotos.push([c.id, W.id, cobertura(b)]);
    }
  }
  t(casos > 400, 'Se probó un día con paradas en cada paseo de cada ciudad', casos);
  t(!peores.length, 'En ningún caso el día cuesta más que antes (más allá del minuto de «parecido»)', peores.slice(0, 5));
  t(!tarde.length, 'En ningún caso el día termina más de un minuto después que antes', tarde.slice(0, 5));
  t(!rotos.length, 'En todos están todos los lugares y los tramos cubren el paseo entero', rotos.slice(0, 5));
  t(mejoran > 30, 'Y en muchos el día mejora (se dejó de cortar el paseo para ir y volver)', { casos, cambian, mejoran });
  console.log(`   casos ${casos} · cambia el orden en ${cambian} · mejora el costo en ${mejoran}`);
}
// ---------- pueblos: la regla de siempre, con el orden libre que quedó como vara ----------
// «Primero se recorre el pueblo» (v58.60, definido con Franco): el día arranca por el paseo salvo que eso empeore algo del horario o haga
// terminar el día más de 45 minutos después que el mejor orden libre («no es a cualquier costo»). Con el repaso, el mejor orden libre puede
// ser bastante más corto, y entonces hay días que dejan de arrancar por el paseo: la revisión independiente del 31/12/2026 lo midió en 4 de
// cada 1.000 días de pueblo. Acá se comprueba que SOLO pasa por la regla (más de 45 minutos, o algo del horario), y que el repaso no deja
// ningún día de pueblo peor que antes.
{
  const { PUEBLOS } = await import('../../src/data/pueblos.js');
  const arranca = (o, P) => { const W = BY_ID[P], k = o.findIndex(id => raiz(id) === P); return k >= 0 && o.slice(0, k).every(id => projectOnPath(W.traza || W.path, BY_ID[id]).dist <= 0.15); };
  const comun = city => ({ ...ctxDe(city, '2027-05-18'), fecha: null, profile: { fitness: 2 } });
  // minutos fuera de horario de un día: lo que se llega tarde a una hora fija y lo que una visita pasa del cierre
  const fuera = s => s.steps.reduce((n, x) => n + (x.late ? x.arrive - x.fixed : 0) + (x.lateClose ? x.end - x.close : 0), 0);
  D.setCityData('rothenburg');
  {
    // dos museos que abren a la tarde (13:00 y 14:00): por el paseo, el día terminaba 16:40; el mejor orden termina 15:20
    const P = PUEBLOS.rothenburg, ids = [P, 'wd-Q23787389', 'wd-osmn12184583702', 'wd-Q880354', 'wd-Q41425334'], ctx = comun('rothenburg');
    t(ids.every(id => BY_ID[id]) && P === 'w-rothenburg-jakob-markt-plonlein-tauber', '(control) Rothenburg: están el paseo del pueblo y los cuatro lugares del caso', ids.filter(id => !BY_ID[id]));
    const a = orderDay(ids, { ...ctx, sinPuntas: true }), b = orderDay(ids, ctx), sa = simulate(a, ctx), sb = simulate(b, ctx);
    t(arranca(a, P), '(control) Rothenburg: con el orden de antes el día arranca por el paseo', a);
    t(sa.end - sb.end > 45 && !arranca(b, P), 'Rothenburg: arrancar por el paseo termina más de 45 minutos después que el mejor orden, así que queda el orden libre (la regla de los pueblos)', [sa.end, sb.end, b]);
    t(sb.cost <= sa.cost + 1.01 && fuera(sb) <= fuera(sa), 'Y el día no cuesta más ni queda con más cosas fuera de horario', [sa.cost, sb.cost, fuera(sa), fuera(sb)]);
  }
  // Alberobello es el pueblo donde más pasa (segunda revisión independiente, 31/12/2026): con días armados a mano al azar, alrededor de 1 de
  // cada 8 deja de arrancar por el paseo. El Museo Casa Pezzolla hace esperar: con el paseo primero el día terminaba 19:17; el mejor orden
  // termina 17:31. Siempre es por la regla (más de 45 minutos, o minutos fuera de horario), nunca sin motivo.
  D.setCityData('alberobello');
  {
    const P = PUEBLOS.alberobello, ids = [P, 'wd-osmn2407325269', 'wd-osmn2407325812', 'wd-osmn5224648521'], ctx = comun('alberobello');
    t(ids.every(id => BY_ID[id]) && P === 'w-alberobello-trulli-basilica', '(control) Alberobello: están el paseo del pueblo, el Museo Casa Pezzolla, el Trullo Sovrano y la Casa d\'Amore', ids.filter(id => !BY_ID[id]));
    const a = orderDay(ids, { ...ctx, sinPuntas: true }), b = orderDay(ids, ctx), sa = simulate(a, ctx), sb = simulate(b, ctx);
    t(arranca(a, P) && sa.end - sb.end > 45 && !arranca(b, P) && fuera(sb) <= fuera(sa), 'Alberobello: arrancar por el paseo termina más de 45 minutos después que el mejor orden (19:17 contra 17:31), así que queda el orden libre', [sa.end, sb.end, a, b]);
    const all = D.cityItems('alberobello').filter(i => ['monumento', 'museo', 'parque'].includes(i.cat) && !i.end).slice(0, 15);
    let sem = 11; const rnd = () => { sem = (sem * 1664525 + 1013904223) >>> 0; return sem / 4294967296; };
    let dejan = 0; const sinMotivo = [];
    for (let k = 0; k < 80; k++) {
      const u = [P], n = 3 + Math.floor(rnd() * 4); for (let i = 0; i < n; i++) u.push(all[Math.floor(rnd() * all.length)].id);
      const dia = [...new Set(u)], x = orderDay(dia, { ...ctx, sinPuntas: true }), y = orderDay(dia, ctx);
      if (!arranca(x, P) || arranca(y, P)) continue;
      dejan++; const sx = simulate(x, ctx), sy = simulate(y, ctx);
      if (!(sx.end > sy.end + 45 || fuera(sx) > fuera(sy))) sinMotivo.push([dia.join(), sx.end, sy.end, fuera(sx), fuera(sy)]);
    }
    t(dejan >= 3 && dejan <= 20, '(control) Alberobello, 80 días armados a mano: algunos dejan de arrancar por el paseo (pocos)', dejan);
    t(!sinMotivo.length, 'Alberobello: todos los que dejan de arrancar por el paseo lo hacen por la regla (más de 45 minutos de diferencia, o algo del horario)', [sinMotivo.length, ...sinMotivo.slice(0, 3)]);
  }
  // todos los pueblos, con días armados siempre igual (sin azar del reloj): el paseo y entre 3 y 6 de los primeros lugares de cada uno
  let sem = 5; const rnd = () => { sem = (sem * 1664525 + 1013904223) >>> 0; return sem / 4294967296; };
  let dias = 0, arrancaban = 0, cambian = 0; const dejan = [], sinMotivo = [], tarde = [], masCaros = [], masTarde = [], rotos = [];
  for (const city of Object.keys(PUEBLOS)) {
    D.setCityData(city);
    const P = PUEBLOS[city]; if (!BY_ID[P]) continue;
    const all = D.cityItems(city).filter(i => ['monumento', 'museo', 'parque'].includes(i.cat) && !i.end).slice(0, 15);
    if (all.length < 4) continue;
    for (let k = 0; k < 10; k++) {
      const u = [P], n = 3 + Math.floor(rnd() * 4); for (let i = 0; i < n; i++) u.push(all[Math.floor(rnd() * all.length)].id);
      const ids = [...new Set(u)], ctx = comun(city), cs = { ...ctx, sigue: true };
      const a = orderDay(ids, { ...ctx, sinPuntas: true }), b = orderDay(ids, ctx), sa = simulate(a, ctx), sb = simulate(b, ctx);
      dias++; if (a.join() !== b.join()) cambian++;
      if (arranca(a, P)) arrancaban++;
      if (arranca(a, P) && !arranca(b, P)) { dejan.push([city, ids.join()]); if (!(sa.end > sb.end + 45 || fuera(sa) > fuera(sb))) sinMotivo.push([city, ids.join(), sa.end, sb.end]); }
      // «si dan parecido, gana el camino que no repite calle»: hasta 1 minuto de más (Mikonos: +0,02 y +0,47 min por dejar de cortar el paseo)
      if (sb.cost > sa.cost + 1.01 && fuera(sa) <= fuera(sb)) masCaros.push([city, ids.join(), sa.cost, sb.cost]);
      if (sb.end > sa.end + 1 + 1e-6 && fuera(sa) <= fuera(sb)) masTarde.push([city, ids.join(), sa.end, sb.end]);
      if (cobertura(b).length || [...new Set(b.map(raiz))].sort().join() !== [...ids].sort().join()) rotos.push([city, ids.join()]);
      // el día que se cambia de ciudad no puede terminar más tarde que antes: lo que sigue (la otra ciudad) empieza cuando termina este
      const as = orderDay(ids, { ...cs, sinPuntas: true }), bs = orderDay(ids, cs), sas = simulate(as, cs), sbs = simulate(bs, cs);
      if (sbs.end > sas.end + 1e-6 && fuera(sas) <= fuera(sbs)) tarde.push([city, ids.join(), sas.end, sbs.end]);
    }
  }
  t(dias >= 200 && arrancaban > dias / 2, `Se probaron ${dias} días en los pueblos, y en la mayoría el día arrancaba por el paseo`, [dias, arrancaban]);
  // (en este barrido puede no haber ninguno que deje de arrancar por el paseo: el caso está fijado arriba, con Rothenburg y Alberobello)
  t(!sinMotivo.length, 'En ese barrido, un día que arrancaba por el paseo solo deja de hacerlo por la regla: más de 45 minutos de diferencia, o algo del horario', [dejan.length, sinMotivo.length, ...sinMotivo.slice(0, 4)]);
  // Las tres que siguen no cuentan los días en los que el orden nuevo deja menos minutos fuera de horario que el de antes: ahí puede costar
  // más o terminar más tarde, a cambio de cumplir mejor los horarios.
  t(!masCaros.length, 'De esos días, ninguno cuesta más que antes (más allá del minuto de «parecido») sin mejorar a cambio el horario', [masCaros.length, ...masCaros.slice(0, 4)]);
  t(!masTarde.length, 'Ninguno termina más de un minuto después que antes sin mejorar a cambio el horario', [masTarde.length, ...masTarde.slice(0, 4)]);
  t(!tarde.length, 'El día que se cambia de ciudad (ctx.sigue) no termina ni un minuto más tarde que antes sin mejorar a cambio el horario', [tarde.length, ...tarde.slice(0, 4)]);
  t(!rotos.length, 'En todos están todos los lugares y el paseo entero', rotos.slice(0, 4));
  console.log(`   pueblos: ${dias} días · arrancaban por el paseo ${arrancaban} · dejan de arrancar por la regla ${dejan.length} · cambia el orden en ${cambian}`);
}
// el día que se cambia de ciudad, en una ciudad común: tampoco termina más tarde (el minuto de «parecido» no vale ahí)
{
  let dias = 0; const tarde = [];
  for (const c of CITIES.filter(c => c.ready)) {
    D.setCityData(c.id);
    const all = D.cityItems(c.id), cs = { ...ctxDe(c.id, '2027-01-19'), sigue: true };
    const places = all.filter(i => ONWAY.includes(i.cat) && !i.virtual && !i.end);
    for (const W of all.filter(i => i.cat === 'paseo' && i.path && !i.virtual && !i.custom).slice(0, 1)) {
      const near = places.map(p => ({ p, pr: projectOnPath(W.path, p) })).filter(x => x.pr.dist <= ((getCity(c.id).transit || {}).water ? 0.25 : 0.6)).sort((a, b) => b.pr.dist - a.pr.dist);
      if (!near.length) continue;
      const resto = places.filter(p => !near.some(x => x.p === p)).slice(0, 2);
      const ids = [...new Set([W.id, ...near.slice(0, 3).map(x => x.p.id), ...resto.map(p => p.id)])];
      const a = orderDay(ids, { ...cs, sinPuntas: true }), b = orderDay(ids, cs), ea = simulate(a, cs).end, eb = simulate(b, cs).end;
      dias++; if (eb > ea + 1e-6) tarde.push([c.id, W.id, ea, eb]);
    }
  }
  t(dias > 150 && !tarde.length, `En ${dias} días de cambio de ciudad (uno por ciudad), ninguno termina más tarde que antes`, [tarde.length, ...tarde.slice(0, 5)]);
}
// ---------- lo que cuesta el repaso: acotado ----------
// Cada variante que se prueba es otra búsqueda del orden del día, tan larga como la de siempre. Con 7 bloques la búsqueda de siempre es la más
// larga que hay (5.040 órdenes por cada sentido del paseo): ahí el repaso prueba una sola variante (el lugar más alejado, desde su punta más
// cercana). En los días comunes (hasta 6 bloques con un paseo) prueba todas: hasta 3 lugares por 2 puntas. El tope es de búsquedas, no de
// tiempo: medido, los 63 días de 18 viajes reales pasan de 76 a 86 ms entre todos, y los peores casos buscados a propósito de 82 a 403 ms
// (6 bloques) y de 287 a 660 ms (7 bloques). No es «nunca más del doble» (así decía antes de la revisión del 31/12/2026). ctx.cuenta (solo pruebas) cuenta las búsquedas que hizo orderDay.
{
  const ordenes = b => { let f = 1; for (let i = 2; i <= b.length; i++) f *= i; const alts = b.filter(x => x.alt).length; let m = 0; while (m < alts && f * 2 ** (m + 1) <= 12000) m++; return b.length > 7 ? 0 : f * 2 ** m; };
  const vistos = { 7: [], comun: [] }; let sinCorte = null, conMas = 0;
  for (const c of CITIES.filter(c => c.ready)) {
    D.setCityData(c.id);
    const all = D.cityItems(c.id), ctx = ctxDe(c.id, '2027-01-19');
    const places = all.filter(i => ONWAY.includes(i.cat) && !i.virtual && !i.end);
    for (const W of all.filter(i => i.cat === 'paseo' && i.path && !i.virtual && !i.custom).slice(0, 3)) {
      const near = places.map(p => ({ p, pr: projectOnPath(W.path, p) })).filter(x => x.pr.dist <= 0.6).sort((a, b) => b.pr.dist - a.pr.dist);
      if (near.length < 2) continue;
      for (const extra of [1, 5]) {
        const ids = [...new Set([W.id, ...near.slice(0, 3).map(x => x.p.id), near[near.length - 1].p.id, ...places.filter(p => !near.some(x => x.p === p)).slice(0, extra).map(p => p.id)])];
        const bl = makeBlocks(ids, ctx), base = orderDay(ids, { ...ctx, sinPuntas: true }), corta = ids.some(id => !BY_ID[id].path && cortaEl(base, id) && projectOnPath(W.path, BY_ID[id]).dist >= 0.1);
        const cuenta = { n: 0 }; orderDay(ids, { ...ctx, cuenta });
        if (!corta) { if (!sinCorte) sinCorte = [c.id, W.id, cuenta.n]; if (cuenta.n > 1) conMas++; continue; }
        const caso = [c.id, W.id, bl.length, ordenes(bl), cuenta.n];
        if (bl.length === 7) vistos[7].push(caso); else if (bl.length <= 6 && ordenes(bl) <= 2000) vistos.comun.push(caso);
      }
    }
  }
  t(vistos[7].length >= 10 && vistos.comun.length >= 30, 'Se probaron días con un paseo cortado: de 7 bloques (la búsqueda más larga) y comunes', [vistos[7].length, vistos.comun.length]);
  t(sinCorte && sinCorte[2] === 1 && conMas === 0, 'Un día sin un paseo cortado se ordena con una sola búsqueda, como siempre', [sinCorte, conMas]);
  t(vistos[7].every(x => x[4] >= 2 && x[4] <= 2), 'Con 7 bloques el repaso hace una sola búsqueda de más (2 en total)', vistos[7].filter(x => x[4] !== 2).slice(0, 5));
  t(vistos.comun.every(x => x[4] >= 2 && x[4] <= 7) && vistos.comun.some(x => x[4] >= 3), 'En un día común prueba las dos puntas, y hasta 3 lugares (7 búsquedas como mucho)', vistos.comun.filter(x => x[4] < 2 || x[4] > 7).slice(0, 5));
}
done();
