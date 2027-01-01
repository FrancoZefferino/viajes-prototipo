// Armado automático (v58): «Incluir paseos a pie», «Excluir del itinerario» y lo que se guarda de eso
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const D = await import('../../src/data/index.js');
const { autoPlan } = await import('../../src/lib/autoplan.js');
const st = await import('../../src/lib/state.js');
const { S, freshState, save } = st;
const { getCity } = await import('../../src/data/cities.js');

const walksOf = city => D.cityItems(city).filter(i => i.cat === 'paseo');
const run = (city, o = {}) => {
  D.setCityData(city);
  const c = getCity(city), dates = ['2027-03-01', '2027-03-02', '2027-03-03'];
  return autoPlan({ slots: [], start: dates[0], dates, days: 3, perDay: { monumento: 2, museo: 1, parque: 1, tienda: 0, excursion: 0, ...(o.perDay || {}) },
    pace: 'normal', hotel: null, maxMs: 1500, center: { lat: c.center[1], lng: c.center[0] }, ...Object.fromEntries(Object.entries(o).filter(([k]) => k !== 'perDay')) });
};
const ids = r => r.assign.map(a => a.id);
const isWalk = id => D.BY_ID[id] && D.BY_ID[id].cat === 'paseo';
const perDayCount = (r, f) => { const m = {}; for (const a of r.assign) if (f(a.id)) m[a.day] = (m[a.day] || 0) + 1; return m; };

// ---- sin pedirlos, los paseos a pie no se arman solos (como siempre)
const base = run('roma');
t(base.assign.length >= 6, 'control: Roma, 3 días, arma varias visitas', base.assign.length);
t(!ids(base).some(isWalk), 'sin «paseo» en lo pedido no se agrega ningún paseo a pie', ids(base).filter(isWalk));
const cero = run('roma', { perDay: { paseo: 0 } });
t(!ids(cero).some(isWalk), 'con paseo = 0 tampoco');
// Hasta la v58.52 esta comprobación comparaba los dos armados de Roma lugar por lugar, y fallaba sola cada tanto: el armado trabaja contra el
// reloj, y con la máquina cargada prueba menos repartos y puede quedarse con otros lugares (los dos armados son corridas distintas). Medido el
// 25/12/2026 con 24 corridas a la vez: en 44 de 96 pares cambió algún lugar; en los 96 coincidieron las cantidades. Ahora se comprueba en tres partes:
//  · En Roma, cantidades y no el itinerario exacto (.claude/rules/motor.md). Ojo: acá las cantidades llegan al máximo pedido (6 monumentos,
//    3 museos, 3 parques, 4 por día), así que esto solo ve si con paseo = 0 se arma de menos; no ve qué lugares se eligen.
//  · Lo que sí es exacto: con paseo = 0 no quedan paseos de repuesto (depende del pedido, no del reloj).
//  · Lugar por lugar, en Hallstatt: su búsqueda termina sola mucho antes del presupuesto (unos 0,4 s de 6), así que los dos armados tienen
//    que salir idénticos. Es el mismo recurso que usa paseos-datos.test.mjs. El margen no es infinito: el motor también corta cada intento a
//    los 220 ms y la primera fase al 40 % del presupuesto. Con 24 corridas a la vez (2,4 a 3,8 s) pasó siempre; en una máquina unas 15 veces
//    más lenta, la primera de las dos comprobaciones (misma cantidad de repartos probados) avisaría que el reloj se metió.
const cuenta = (r, f) => JSON.stringify(Object.entries(r.assign.reduce((m, a) => { const k = f(a); m[k] = (m[k] || 0) + 1; return m; }, {})).sort());
const porCat = r => cuenta(r, a => D.BY_ID[a.id].cat), porDia = r => cuenta(r, a => a.day);
t(cero.assign.length === base.assign.length && porCat(cero) === porCat(base) && porDia(cero) === porDia(base),
  'paseo = 0 arma tanto como sin el dato: igual cantidad de visitas en total, por categoría y por día', [porCat(base), porCat(cero), porDia(base), porDia(cero)]);
t(!('paseo' in base.spare) && !('paseo' in cero.spare) && 'paseo' in run('roma', { perDay: { paseo: 1 } }).spare,
  'con paseo = 0, igual que sin el dato, no quedan paseos de repuesto (y con 1 por día sí: la comprobación ve la diferencia)', [Object.keys(base.spare), Object.keys(cero.spare)]);
{
  const reparto = r => r.assign.map(a => a.id + ':' + a.day).sort().join(' ');
  const hBase = run('hallstatt', { maxMs: 6000 }), hCero = run('hallstatt', { maxMs: 6000, perDay: { paseo: 0 } }), hUno = run('hallstatt', { maxMs: 6000, perDay: { paseo: 1 } });
  t(hBase.assign.length >= 6 && hBase.tried === hCero.tried, 'Hallstatt: con y sin el dato la búsqueda prueba la misma cantidad de repartos (termina sola, no la corta el reloj)', [hBase.tried, hCero.tried, hBase.assign.length]);
  t(reparto(hCero) === reparto(hBase) && Math.abs(hCero.score - hBase.score) < 1e-9, 'Hallstatt: paseo = 0 arma exactamente lo mismo que sin el dato, lugar por lugar y día por día', [hBase.score, hCero.score]);
  t(reparto(hUno) !== reparto(hBase) && ids(hUno).some(isWalk), '(control) con 1 paseo por día el armado de Hallstatt sí cambia: la comparación ve las diferencias', ids(hUno).filter(isWalk));
  D.setCityData('roma');
}

// ---- pedidos: 1 por día
const w1 = run('roma', { perDay: { paseo: 1 } });
const nW = ids(w1).filter(isWalk);
t(nW.length >= 1, 'con 1 paseo por día se suma al menos un paseo a pie', nW);
t(nW.length <= 3 && Object.values(perDayCount(w1, isWalk)).every(n => n <= 1), 'sin holgura: no más de 1 por día ni más de 3 en total', perDayCount(w1, isWalk));
t(new Set(ids(w1)).size === ids(w1).length, 'no repite lugares', ids(w1).length);
t(nW.every(id => D.BY_ID[id].city === 'roma' && !D.BY_ID[id].custom), 'son paseos de la ciudad, no los propios');
const otros = ids(w1).filter(id => !isWalk(id)), otros0 = ids(base);
t(otros.length >= otros0.length - 3, 'los paseos no vacían lo demás (a lo sumo se corre un poco)', [otros.length, otros0.length]);

// ---- hasta 3 por día (con la holgura, un día puede pasarse un poco)
const w3 = run('roma', { perDay: { paseo: 3 }, slack: false });
t(Object.values(perDayCount(w3, isWalk)).every(n => n <= 3), 'con 3 por día, ningún día pasa de 3 paseos', perDayCount(w3, isWalk));
const sl = run('roma', { perDay: { paseo: 1 }, slack: true });
t(Object.values(perDayCount(sl, isWalk)).every(n => n <= 2), 'con holgura, un día puede sumar a lo sumo 1 más (2)', perDayCount(sl, isWalk));

// ---- los tiempos del día siguen mandando
const cuatro = run('roma', { perDay: { monumento: 10, museo: 10, parque: 10, paseo: 10, tienda: 0, excursion: 0 }, slack: false });
const perDay = {}; for (const a of cuatro.assign) (perDay[a.day] ||= []).push(a.id);
const tOf = it => it.visit + 15;
// v58.67: lo que queda al paso de un paseo del mismo día (400 m o menos de su recorrido) se visita durante el paseo y cuenta 3 minutos menos de
// traslado (lib/alpaso.js). La cuenta del día es la de siempre menos ese descuento; sin paseos en el armado, es exactamente la de siempre.
const { ahorroAlPaso } = await import('../../src/lib/alpaso.js');
const minDe = (l, conAlPaso) => { let m = 0; const ya = []; for (const id of l) { m += tOf(D.BY_ID[id]) - (conAlPaso ? ahorroAlPaso(D.BY_ID[id], ya, D.BY_ID) : 0); ya.push(id); } return m; };
const porDiaMin = (r, conAlPaso) => { const pd = {}; for (const a of r.assign) (pd[a.day] ||= []).push(a.id); return Object.fromEntries(Object.entries(pd).map(([d, l]) => [d, minDe(l, conAlPaso)])); };
t(Object.values(porDiaMin(cuatro, true)).every(m => m <= 450 + 1e-9), 'con «10» de todo, cada día sigue entrando en el tiempo de su ritmo (450 min; lo que queda al paso de un paseo cuenta 3 min menos)', [porDiaMin(cuatro, true), porDiaMin(cuatro, false)]);
// El mismo tope, contado sin usar el código del descuento (revisión independiente del 31/12/2026: la cuenta de arriba usa ahorroAlPaso, y si
// ese descontara de más pasaría igual): con la cuenta de siempre (visita + 15), un día puede pasar los 450 min a lo sumo en 3 minutos por
// cada lugar suyo que está a 400 m o menos del recorrido de un paseo de ese día.
const { projectOnPath: proyectar } = await import('../../src/lib/utils.js');
const cercaDePaseo = l => { const ws = l.map(id => D.BY_ID[id]).filter(x => x.cat === 'paseo' && x.path); return l.filter(id => { const x = D.BY_ID[id]; return x.cat !== 'paseo' && !x.path && ws.some(W => proyectar(W.path, x).dist <= 0.4); }).length; };
{
  const pd = {}; for (const a of cuatro.assign) (pd[a.day] ||= []).push(a.id);
  const filas = Object.values(pd).map(l => [minDe(l, false), cercaDePaseo(l)]);
  t(filas.every(([m, n]) => m <= 450 + 3 * n + 1e-9), 'tope independiente: con la cuenta de siempre, ningún día pasa de 450 min + 3 min por cada lugar a 400 m o menos de un paseo de ese día', filas);
  t(filas.some(([, n]) => n > 0), '(control) en este armado hay días con lugares al paso de un paseo', filas);
}
const sinPaseos = run('roma', { perDay: { monumento: 10, museo: 10, parque: 10, paseo: 0, tienda: 0, excursion: 0 }, slack: false });
t(sinPaseos.assign.every(a => !isWalk(a.id)) && Object.values(porDiaMin(sinPaseos, false)).every(m => m <= 450 + 1e-9), 'sin paseos en el armado no hay descuento: cada día entra en 450 min con la cuenta de siempre', porDiaMin(sinPaseos, false));
t(cuatro.assign.length > base.assign.length, 'y con tantos máximos se arma más que con los de siempre', [cuatro.assign.length, base.assign.length]);

// ---- ciudades sin paseos cargados: no pasa nada raro
// (hasta la v58.20 la ciudad de esta prueba era Oporto; desde la v58.21 Oporto tiene paseos; hasta la v58.43 se usó Belgrado, que desde la v58.46 tiene paseos; ahora Budva, que quedó sin paseos)
const sinP = run('budva', { perDay: { paseo: 1 } });
t(walksOf('budva').length === 0 && !ids(sinP).some(isWalk) && sinP.assign.length >= 6, 'una ciudad sin paseos cargados arma lo de siempre y no falla', sinP.assign.length);

// ---- excluir
const todos = walksOf('roma').map(w => w.id);
const sinW = run('roma', { perDay: { paseo: 2 }, exclude: todos });
t(!ids(sinW).some(isWalk), 'si se excluyen todos los paseos, no se arma ninguno', ids(sinW).filter(isWalk));
const uno = nW[0];
const sinUno = run('roma', { perDay: { paseo: 1 }, exclude: [uno] });
t(!ids(sinUno).includes(uno), 'un paseo excluido no aparece', uno);
t(ids(sinUno).filter(isWalk).length >= 1, 'y se arman otros paseos en su lugar', ids(sinUno).filter(isWalk));
const top = base.assign.find(a => D.BY_ID[a.id].cat === 'monumento').id;
const sinTop = run('roma', { exclude: [top] });
t(!ids(sinTop).includes(top) && sinTop.assign.length >= base.assign.length - 1, 'un monumento excluido no aparece y se arma con otros', [top, sinTop.assign.length, base.assign.length]);
const must = run('roma', { exclude: [top], must: [top] });
t(!ids(must).includes(top), 'si algo está en imprescindibles y excluido, manda excluir');
const tienda = D.cityItems('roma').find(i => i.cat === 'tienda');
if (tienda) {
  const c1 = run('roma', { perDay: { tienda: 2 } }), c2 = run('roma', { perDay: { tienda: 2 }, exclude: ids(c1).filter(id => D.BY_ID[id].cat === 'tienda') });
  t(ids(c1).some(id => D.BY_ID[id].cat === 'tienda') && !ids(c2).some(id => ids(c1).includes(id) && D.BY_ID[id].cat === 'tienda'), 'las tiendas excluidas tampoco se agregan');
}
D.setCityData('paris');

// ---- lo que se guarda: «Excluir del itinerario» y «ya personalizó»
const reset = (over = {}) => { store.clear(); for (const k of Object.keys(S)) delete S[k]; Object.assign(S, { ...freshState(), onboarded: true, ...over }); };
t(Array.isArray(freshState().autoPrefs.exclude) && freshState().autoPrefs.exclude.length === 0, 'un viaje nuevo arranca sin exclusiones');
reset({ autoPrefs: { excursions: [], must: [], strict: false, freeFirst: false, dayCap: null, exclude: ['r-coliseo', 7, null, 'r-coliseo', '', 'x'.repeat(300), { a: 1 }, 'r-foro'] } });
t(save() === true, 'se guarda');
const m2 = await import('../../src/lib/state.js?excl=1');
t(JSON.stringify(m2.S.autoPrefs.exclude) === JSON.stringify(['r-coliseo', 'r-foro']), 'al cargar quedan solo textos válidos, sin repetir', JSON.stringify(m2.S.autoPrefs.exclude));
reset({ autoPrefs: { excursions: [], must: [], strict: false, freeFirst: false, dayCap: null, exclude: 'r-coliseo' } }); save();
const m3 = await import('../../src/lib/state.js?excl=2');
t(Array.isArray(m3.S.autoPrefs.exclude) && m3.S.autoPrefs.exclude.length === 0, 'si lo guardado no es una lista, queda vacío');
reset({ autoPrefs: { excursions: [], must: [], strict: false, freeFirst: false, dayCap: null } }); save();
const m4 = await import('../../src/lib/state.js?excl=3');
t(Array.isArray(m4.S.autoPrefs.exclude) && m4.S.autoPrefs.exclude.length === 0, 'un viaje guardado antes (sin el dato) queda sin exclusiones');
reset({ autoPrefs: { excursions: [], must: [], strict: false, freeFirst: false, dayCap: null, exclude: Array.from({ length: 800 }, (_, i) => 'p' + i) } }); save();
const m5 = await import('../../src/lib/state.js?excl=4');
t(m5.S.autoPrefs.exclude.length <= 500, 'y no crece sin tope', m5.S.autoPrefs.exclude.length);

// «Personalizá tu experiencia»: lo guardado antes de la v58 no vuelve a pedirlo
reset({ onboarded: true }); delete S.prefsDone; save();
const p1 = await import('../../src/lib/state.js?pd=1');
t(p1.S.prefsDone === true, 'quien ya tenía un viaje (guardado sin el dato) cuenta como ya personalizado', p1.S.prefsDone);
reset({ onboarded: false }); delete S.prefsDone; save();
const p2 = await import('../../src/lib/state.js?pd=2');
t(p2.S.prefsDone === false, 'sin viaje todavía: no personalizó', p2.S.prefsDone);
reset({ onboarded: true, prefsDone: false }); save();
const p3 = await import('../../src/lib/state.js?pd=3');
t(p3.S.prefsDone === false, 'si se guardó expresamente que no, sigue sin personalizar', p3.S.prefsDone);
reset({ onboarded: true, prefsDone: 'si' }); save();
const p4 = await import('../../src/lib/state.js?pd=4');
t(p4.S.prefsDone === true && freshState().prefsDone === false, 'un valor raro se toma como lo que corresponde al viaje (y un estado nuevo parte en falso)', p4.S.prefsDone);

// ---- horarios de «Crear mi itinerario»: el 19:30 que se ofrece y cómo se copian los horarios
const W = await import('../../src/lib/wizhours.js');
t(W.UNTIL_DEFAULT === 19 * 60 + 30, 'el fin de jornada que se ofrece es 19:30');
t(W.topeAlTocar(570) === 19 * 60 + 30 && W.topeAlTocar(18 * 60) === 19 * 60 + 30, 'se ofrece 19:30 mientras queden 1 h 30 min desde que arranca el día', [W.topeAlTocar(570), W.topeAlTocar(1080)]);
t(W.topeAlTocar(18 * 60 + 15) === 20 * 60 + 15 && W.topeAlTocar(20 * 60) === 22 * 60, 'si el día arranca tan tarde que no quedan 1 h 30 min, no se ofrece ese 19:30 sino 2 horas después (v58.71; antes no se ofrecía nada y había que escribirla)', [W.topeAlTocar(1095), W.topeAlTocar(1200)]);
t(W.untilLimit('', false) === null && W.untilLimit(undefined, false) === null && W.untilLimit('x', false) === null, '«Hasta las» vacío o inválido: sin límite');
t(W.untilLimit('17:00', false) === 1020 && W.untilLimit('06:00', true) === 360, 'cualquier otra hora es un límite elegido');
t(W.untilLimit('19:30', false) === null, 'con «Según mi ritmo», el 19:30 que se ofrece no es un límite');
t(W.untilLimit('19:30', true) === 1170, 'con «Hora máxima», el 19:30 sí es un límite elegido (v58.4: antes dependía de si ya había uno guardado)');
t(W.copyFrom('08:30', 0) === '08:30' && W.copyFrom('08:30', 8 * 60) === '08:30', 'copiar una hora de arranque que el día permite: queda igual');
t(W.copyFrom('08:30', 11 * 60) === '11:00' && W.copyFrom('08:30', 11 * 60 + 5) === '11:15', 'si el día llega más tarde (traslado), arranca desde que se puede (en cuartos de hora)');
t(W.copyFrom('', 0) === '09:30' && W.copyFrom('zz', 0) === '09:30', 'sin dato, el arranque de siempre (09:30)');
t(W.copyFrom('08:30', 23 * 60) === '23:00', 'v58.4: sin el tope de las 21:00 de antes (que daba una hora anterior a la que el día permite): copia 23:00');
done();
