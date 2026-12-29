// v58.57 · Caminatas 5C: auto propio o alquilado como forma de moverse (definido con Franco el 27/12/2026).
// Cubre la preferencia (tercera opción de «¿Cómo te vas a mover?»), el modo «auto» del armado, las ciudades donde el auto del visitante no entra,
// los textos de los avisos y que el Presupuesto no suma nada por el auto.
// Lo que decidió Franco: con auto no se suman metros a pie en los tramos en auto; donde el auto no entra (Venecia, Hallstatt) la caminata cuenta
// como siempre; los paseos a pie suman. Los tramos cortos se siguen caminando (como con el taxi) y estacionar suma 10 minutos por tramo.
import { store, t, done } from './fakeenv.mjs';
const prefs = await import('../../src/lib/prefs.js');
const { cleanPrefs, defaultPrefs, moveMode, MOVE_TXT, MOVE_HINT, MOVE_ICON } = prefs;

// ---- a) la preferencia
t(Object.keys(MOVE_TXT).join() === 'publico,taxi,auto', '58.57: «¿Cómo te vas a mover?» tiene tres opciones, en este orden: transporte público, taxi y auto', Object.keys(MOVE_TXT));
t(MOVE_TXT.auto === 'Auto propio o alquilado' && typeof MOVE_HINT.auto === 'string' && MOVE_HINT.auto.length > 10 && typeof MOVE_ICON.auto === 'string', '58.57: la opción se llama «Auto propio o alquilado» y tiene su ayuda y su ícono', [MOVE_TXT.auto, MOVE_HINT.auto, MOVE_ICON.auto]);
t(MOVE_ICON.auto !== MOVE_ICON.taxi, '58.57: el ícono del auto no es el del taxi (se distinguen de un vistazo)', [MOVE_ICON.auto, MOVE_ICON.taxi]);
t(moveMode({ fitness: 6, move: 'auto' }) === 'auto' && moveMode({ fitness: 1, move: 'auto' }) === 'auto', '58.57: lo elegido prevalece: con «auto» elegido la forma de moverse es el auto, en cualquier nivel');
t(moveMode({ fitness: 1 }) === 'taxi' && moveMode({ fitness: 2 }) === 'publico' && moveMode({ fitness: 10 }) === 'publico', '58.57: sin elegir, nadie queda en auto (nivel 1 en taxi, el resto en transporte público)');
t(cleanPrefs({ ...defaultPrefs(), move: 'auto' }).move === 'auto' && !('move' in cleanPrefs({ ...defaultPrefs(), move: 'coche' })), '58.57: «auto» se guarda con las preferencias; un valor desconocido, no');
t(MOVE_HINT.auto === 'Los tramos largos, en auto', '58.57 (revisión): el subtítulo no dice «tu auto» (también vale para uno alquilado)', MOVE_HINT.auto);

// ---- b) el armado (src/lib/optimizer.js)
import '../support/cargar-todo.mjs';
const st = await import('../../src/lib/state.js'), trip = await import('../../src/lib/trip.js'), opt = await import('../../src/lib/optimizer.js');
const { S, freshState } = st;
const { BY_ID } = await import('../../src/data/index.js');
const reset = (p = {}, city = 'paris') => { store.clear(); for (const k of Object.keys(S)) delete S[k]; const f = freshState(); Object.assign(S, { ...f, onboarded: true, prefs: { ...f.prefs, ...p }, trip: { city, days: 0, start: '2027-01-19', legs: [{ id: 'LP', city, start: '2027-01-19', end: '2027-01-22', hotel: null }] } }); trip.syncTrip(); };
const sim = (a, b, p, city, legPrefs) => { reset(p, city); if (legPrefs) S.legPrefs = legPrefs(opt.legKey); return opt.simulate([a, b], opt.makeCtx(S, 1)); };
const leg = (...a) => sim(...a).steps[1].leg;
const clave = (a, b) => opt.legKey(BY_ID[a], BY_ID[b]);
const am = opt.autoMinutes || (() => NaN);

// El tiempo: recorrido = línea recta × 1,3; en ciudad a 20 km/h; lo que pasa de 13 km de recorrido, a 90 km/h; más 10 minutos para estacionar.
// (Revisión del 27/12/2026: el primer número para la ruta era 60 km/h y daba 2 h 4 min de Madrid a Toledo, que en la realidad lleva algo más de
// una hora; con 90 km/h da 1 h 38 min, del lado prudente.)
t(typeof opt.autoMinutes === 'function' && am(2) === 18, '58.57: 2 km en línea recta en auto: 2,6 km a 20 km/h + 10 de estacionar = 18 min', am(2));
t(am(0.5) === 12 && am(10) === 49, '58.57: …500 m son 12 min y 10 km son 49', [am(0.5), am(10)]);
t(am(20) === 58 && am(40) === 75, '58.57: …20 km son 58 min (13 km de recorrido a 20 km/h y 13 a 90 km/h, más 10) y 40 km son 75', [am(20), am(40)]);
t(am(67) === 98, '58.57 (revisión): una excursión a 67 km en línea recta (Madrid – Toledo) da 1 h 38 min, no más de 2 horas', am(67));
{
  let baja = null;
  for (let k = 0.1; k < 60; k += 0.1) if (am(k + 0.1) < am(k)) { baja = [k, am(k), am(k + 0.1)]; break; }
  t(baja === null, '58.57: un tramo más largo nunca tarda menos (no hay salto al pasar de ciudad a ruta)', baja);
}
t(opt.TUNE.autoSpeed === 20 && opt.TUNE.autoDetour === 1.3 && opt.TUNE.autoPark === 10 && opt.TUNE.autoUrbanKm === 13 && opt.TUNE.autoRoadSpeed === 90, '58.57: las constantes del auto (20 km/h en ciudad, recorrido 1,3, 10 min de estacionar, 13 km de ciudad, 90 km/h en ruta)', opt.TUNE);
t(am(3) > opt.taxiMinutes(3), '58.57: el mismo tramo tarda más en auto que en taxi (estacionar lleva más que esperar el taxi)', [am(3), opt.taxiMinutes(3)]);

// Notre-Dame → Sainte-Chapelle: 0,58 km. Nivel 1 (tope 0,3) y nivel 2 (tope 0,5) no lo caminan; el nivel 3 (tope 0,8), sí.
let l = leg('notredame', 'saintechapelle', { fitness: 1, move: 'auto' });
t(l.mode === 'auto' && l.label === 'auto', '58.57: con «auto» elegido, el tramo que no se camina va en auto', [l.mode, l.label]);
t(l.min === am(l.straight) && l.km === l.straight, '58.57: …con los minutos del auto (los km del tramo son la línea recta, como en transporte)', [l.min, l.straight, l.km]);
t(Number.isFinite(l.walkMin) && Number.isFinite(l.transitMin) && !l.forced, '58.57: …guarda cuánto sería a pie y en transporte, y no figura como elegido a mano', [l.walkMin, l.transitMin, l.forced]);
l = leg('notredame', 'saintechapelle', { fitness: 2, move: 'auto' });
t(l.mode === 'auto', '58.57: nivel 2 con «auto» elegido: va en auto', l.mode);
l = leg('notredame', 'saintechapelle', { fitness: 3, move: 'auto' });
t(l.mode === 'walk', '58.57: el auto no cambia lo que se camina: el nivel 3 sigue caminando 580 m (decisión del 27/12/2026)', l.mode);
for (const priority of ['ahorrar', 'equilibrado', 'comodidad']) {
  const a = leg('louvre', 'orangerie', { fitness: 6, priority }).mode, b = leg('louvre', 'orangerie', { fitness: 6, priority, move: 'auto' }).mode;
  t(a === 'walk' ? b === 'walk' : b === 'auto', `58.57: nivel 6, ${priority}: con auto se camina lo mismo que sin auto (Louvre → Orangerie)`, [a, b]);
}
// el máximo del día y la caminata que se cuenta
{
  const ids = ['notredame', 'saintechapelle', 'conciergerie', 'louvre', 'orsay'];
  reset({ fitness: 1, move: 'auto' });
  const r = opt.simulate(ids, opt.makeCtx(S, 1)), legs = r.steps.map(s => s.leg).filter(Boolean);
  t(legs.length >= 3 && legs.every(x => x.mode === 'walk' || x.mode === 'auto'), '58.57: un día de nivel 1 con auto no tiene tramos en transporte público ni en taxi', legs.map(x => x.mode));
  t(legs.filter(x => x.capped).every(x => x.mode === 'auto'), '58.57: …y lo que el máximo del día saca de «a pie» pasa a auto', legs.map(x => [x.mode, !!x.capped]));
  t(r.transitLegs === legs.filter(x => x.mode !== 'walk').length, '58.57: los tramos en auto cuentan en «tramos» del día', [r.transitLegs, legs.map(x => x.mode)]);
  const aPie = legs.filter(x => x.mode === 'walk').reduce((s, x) => s + x.km, 0);
  t(Math.abs(r.walkKm - aPie) < 1e-6, '58.57: la caminata del día es la de los tramos a pie: los tramos en auto no suman metros', [r.walkKm, aPie]);
  reset({ fitness: 1, move: 'publico' });
  const p = opt.simulate(ids, opt.makeCtx(S, 1));
  t(Math.abs(p.walkKm - r.walkKm) < 1e-6 && p.steps.map(s => s.leg && s.leg.mode === 'walk').join() === r.steps.map(s => s.leg && s.leg.mode === 'walk').join(), '58.57: …y se caminan los mismos tramos que yendo en transporte público', [p.walkKm, r.walkKm]);
}
// a mano, por tramo
l = leg('notredame', 'saintechapelle', { fitness: 6, move: 'auto' }, 'paris', () => ({ [clave('notredame', 'saintechapelle')]: 'auto' }));
t(l.mode === 'auto' && l.forced === true, '58.57: «Ir en auto» a mano en un tramo que se caminaba: va en auto y figura como elegido a mano', [l.mode, l.forced]);
l = leg('notredame', 'saintechapelle', { fitness: 6 }, 'paris', () => ({ [clave('notredame', 'saintechapelle')]: 'auto' }));
t(l.mode === 'walk' && !l.forced, '58.57: un «auto» a mano guardado no vale para quien ya no viaja en auto: el tramo queda en lo recomendado', [l.mode, l.forced]);
l = leg('notredame', 'saintechapelle', { fitness: 1 }, 'paris', () => ({ [clave('notredame', 'saintechapelle')]: 'auto' }));
t(l.mode === 'taxi' && !l.forced, '58.57: …y en el nivel 1 sin auto, lo recomendado es el taxi', [l.mode, l.forced]);
for (const [m, nombre] of [['walk', 'Ir a pie'], ['transit', 'Usar transporte público'], ['taxi', 'Ir en taxi']]) {
  l = leg('notredame', 'saintechapelle', { fitness: 1, move: 'auto' }, 'paris', () => ({ [clave('notredame', 'saintechapelle')]: m }));
  t(l.mode === m && l.forced === true, `58.57: «${nombre}» a mano le gana a la preferencia «auto»`, [l.mode, l.forced]);
}
// más de 10 km: con auto va en auto (sin auto sigue en tren)
l = leg('vincennes', 'citroen', { fitness: 6, move: 'auto' });
t(l.straight > 10 && l.mode === 'auto' && l.min === am(l.straight) && !l.forced, '58.57: un tramo de más de 10 km, con auto, va en auto con su tiempo estimado', [l.straight, l.mode, l.min]);
l = leg('vincennes', 'citroen', { fitness: 6 });
t(l.mode === 'train', '58.57: …y sin auto sigue en tren, como antes', l.mode);
l = leg('vincennes', 'citroen', { fitness: 6, move: 'auto' }, 'paris', () => ({ [clave('vincennes', 'citroen')]: 'walk' }));
t(l.mode === 'auto' && !l.forced, '58.57: …un tramo de más de 10 km no se puede fijar a pie tampoco con auto', [l.mode, l.forced]);
// excursiones: con auto, las que eran en tren u ómnibus van en auto; sin auto, como antes
{
  const EXC = Object.values(BY_ID).filter(it => it.city === 'paris' && it.cat === 'excursion').map(it => it.id), malos = [], antes = [];
  for (const e of EXC) {
    const x = leg('louvre', e, { fitness: 6, move: 'auto' });
    if (x.mode !== 'auto' || x.min !== am(x.straight) || x.forced) malos.push([e, x.mode, x.min]);
    const y = leg('louvre', e, { fitness: 6 });
    if (y.mode !== 'train') antes.push([e, y.mode]);
  }
  t(EXC.length > 0 && !malos.length, `58.57: París: las ${EXC.length} excursiones (en tren u ómnibus) van en auto para quien viaja en auto`, malos.slice(0, 4));
  t(!antes.length, '58.57: …y siguen en tren para quien no', antes.slice(0, 4));
}
// el costo del armado: un tramo en auto «molesta» lo mismo que uno en transporte (estacionar)
{
  const a = sim('notredame', 'saintechapelle', { fitness: 1, move: 'publico' }), b = sim('notredame', 'saintechapelle', { fitness: 1, move: 'auto' });
  const da = a.cost - a.travel, db = b.cost - b.travel;
  t(Math.abs(da - db) < 1e-6, '58.57: fuera del tiempo de viaje, el costo del día es el mismo en auto que en transporte (misma «molestia» por tramo)', [da, db]);
}
// (revisión) …y un tramo en auto que sin auto iría en tren (más de 10 km, o una excursión) no suma esa molestia, igual que el tren
{
  // (Notre Dame → Versalles y no Louvre → Versalles: con el Louvre antes, la visita a Versalles termina después del cierre y esa penalización
  // depende de la hora de llegada, que no es la misma en auto que en tren.)
  for (const [x, y, que] of [['vincennes', 'citroen', 'un tramo de más de 10 km'], ['notredame', 'versalles', 'una excursión']]) {
    const a = sim(x, y, { fitness: 6, move: 'publico' }), b = sim(x, y, { fitness: 6, move: 'auto' });
    const da = a.cost - a.travel, db = b.cost - b.travel;
    t(a.steps[1].leg.mode === 'train' && b.steps[1].leg.mode === 'auto' && Math.abs(da - db) < 1e-6, `58.57 (revisión): ${que} en auto no suma «molestia»: fuera del tiempo de viaje cuesta lo mismo que en tren`, [a.steps[1].leg.mode, b.steps[1].leg.mode, da, db]);
  }
}
// (revisión) una excursión ORGANIZADA (con entrada comprada para ese día) no cambia por elegir el auto: el traslado va incluido, con su tiempo de siempre
{
  const dia = (move, entrada, hora) => {
    reset({ fitness: 6, ...(move ? { move } : {}) }, 'madrid');
    if (entrada) S.tickets = [{ id: 'TK1', placeId: 'm-toledo', date: '2027-01-20', time: '08:00', provider: 'Prueba', qty: 1, price: 0 }];
    if (hora) S.assign = [{ uid: 'a1', id: 'm-toledo', day: 1, time: '08:00' }];
    return opt.makeCtx(S, 1);
  };
  const tramos = r => [...r.steps.map(x => x.leg), r.back].filter(Boolean);
  const sinE = opt.simulate(['m-prado', 'm-toledo'], dia('auto', false)), conE = opt.simulate(['m-prado', 'm-toledo'], dia('auto', true)), pub = opt.simulate(['m-prado', 'm-toledo'], dia('publico', true));
  const exc = BY_ID['m-toledo'].access;
  t(sinE.steps[1].leg.mode === 'auto', '58.57 (revisión): Madrid, Prado → Toledo con auto y SIN entrada: el tramo va en auto', sinE.steps[1].leg.mode);
  t(conE.steps[1].leg.mode === 'train' && conE.steps[1].leg.min === exc.min && !tramos(conE).some(l => l.mode === 'auto'), '58.57 (revisión): …con la excursión organizada comprada para ese día, el traslado sigue incluido: en tren, con su tiempo, y sin tramos en auto', tramos(conE).map(l => [l.mode, l.min]));
  t(conE.end === pub.end && conE.steps[1].leg.min === pub.steps[1].leg.min, '58.57 (revisión): …y el día termina a la misma hora que para quien no viaja en auto', [conE.end, pub.end]);
  t(((await import('../../src/lib/auto.js')).usaAuto || (() => null))([{ sim: conE }]) === false, '58.57 (revisión): …con lo que el Presupuesto no trae la nota del auto por ese día', null);
  // (revisión, ronda 2) solo una EXCURSIÓN con entrada es «organizada»: la entrada de un museo no marca nada
  const marca = (placeId) => { reset({ fitness: 6, move: 'auto' }, 'madrid'); S.tickets = [{ id: 'TK2', placeId, date: '2027-01-20', time: '10:00', provider: 'Prueba', qty: 1, price: 0 }]; return Object.keys(opt.makeCtx(S, 1).tour || { '?': 1 }).join(); };
  t(marca('m-toledo') === 'm-toledo' && marca('m-prado') === '', '58.57 (revisión): el armado marca como organizada la excursión con entrada (Toledo), no la entrada de un museo (Prado)', [marca('m-toledo'), marca('m-prado')]);
  // la memoria de planDay no confunde una entrada con una hora fijada a mano (las dos fijan la misma hora)
  const ids = ['m-prado', 'm-toledo'];
  const pE = opt.planDay(ids, dia('auto', true)), pE2 = opt.planDay(ids, dia('auto', true)), pH = opt.planDay(ids, dia('auto', false, true));
  t(pE === pE2 && pE !== pH, '58.57 (revisión): planDay() no devuelve el plan guardado de «hora fijada a mano» (tramo en auto) cuando hay una excursión organizada (tramo en tren): los tiempos de viaje no son los mismos', [pE === pE2, pE !== pH]);
}
// el plan guardado en memoria no mezcla las formas de moverse
{
  const ids = ['notredame', 'saintechapelle', 'louvre'];
  reset({ fitness: 1, move: 'taxi' });
  const p1 = opt.planDay(ids, opt.makeCtx(S, 1));
  reset({ fitness: 1, move: 'auto' });
  const p2 = opt.planDay(ids, opt.makeCtx(S, 1)), p2b = opt.planDay(ids, opt.makeCtx(S, 1));
  t(p2 === p2b && p1 !== p2, '58.57: planDay() distingue el auto del taxi (no devuelve el plan guardado de la otra forma de moverse)', [p2 === p2b, p1 !== p2]);
}

// ---- c) dónde el auto no entra (src/data/auto.js y src/lib/auto.js)
const dat = await import('../../src/data/auto.js').catch(() => ({})), au = await import('../../src/lib/auto.js').catch(() => ({}));
const SIN_AUTO = dat.SIN_AUTO || {}, hayAuto = au.hayAuto || (() => null);
const { CITIES } = await import('../../src/data/cities.js');
const idsCiudad = new Set(CITIES.map(c => c.id));
t('hallstatt' in SIN_AUTO && 'venecia' in SIN_AUTO, '58.57: Venecia y Hallstatt están en la lista de ciudades donde el auto no entra (las nombró Franco)', Object.keys(SIN_AUTO));
t(Object.keys(SIN_AUTO).every(id => idsCiudad.has(id)), '58.57: cada ciudad de la lista existe en el catálogo', Object.keys(SIN_AUTO).filter(id => !idsCiudad.has(id)));
{
  const mal = Object.entries(SIN_AUTO).filter(([, x]) => !(x && typeof x.motivo === 'string' && x.motivo.length >= 20 && /^https:\/\/[^\s]+$/.test(x.fuente || '') && typeof x.quien === 'string' && x.quien.length >= 5 && /^\d{4}-\d{2}-\d{2}$/.test(x.leida || '') && typeof x.donde === 'string' && x.donde.length >= 5)).map(([id]) => id);
  t(Object.keys(SIN_AUTO).length >= 2 && !mal.length, '58.57: cada ciudad sin auto lleva su motivo, dónde queda el auto, la fuente oficial (quién la publica y la dirección) y la fecha de lectura', mal);
  // Lo estimado no se presenta como confirmado: cada ciudad dice CÓMO se cotejó la fuente. «pagina» = se leyó el texto en la página oficial;
  // «buscador» = solo se vio el extracto que el buscador da de esa página (no se pudo abrir). Sin ese campo, la ciudad no entra.
  const sinCotejo = Object.entries(SIN_AUTO).filter(([, x]) => !['pagina', 'buscador'].includes(x && x.cotejo)).map(([id]) => id);
  t(Object.keys(SIN_AUTO).length >= 2 && !sinCotejo.length, '58.57: cada ciudad sin auto dice cómo se cotejó su fuente: leyendo la página («pagina») o solo por el extracto del buscador («buscador»)', sinCotejo);
}
t(hayAuto('paris') === true && hayAuto('madrid') === true, '58.57: en París y en Madrid se puede ir en auto');
t(hayAuto('venecia') === false && hayAuto('hallstatt') === false && hayAuto('no-existe') === false, '58.57: en Venecia y en Hallstatt, no (ni en una ciudad que no existe)', [hayAuto('venecia'), hayAuto('hallstatt'), hayAuto('no-existe')]);
t(Object.keys(SIN_AUTO).every(id => hayAuto(id) === false), '58.57: …ni en ninguna de la lista');
// Venecia y Hallstatt con «auto» elegido: el día se arma como a pie y en transporte público, y la caminata cuenta como siempre
l = leg('v-marcos', 'v-rialto', { fitness: 1, move: 'auto' }, 'venecia');
t(l.mode === 'transit', '58.57: Venecia con «auto» elegido: el tramo va en transporte (vaporetto), no en auto', l.mode);
l = leg('v-marcos', 'v-rialto', { fitness: 6, move: 'auto' }, 'venecia', () => ({ [clave('v-marcos', 'v-rialto')]: 'auto' }));
t(l.mode !== 'auto' && !l.forced, '58.57: Venecia con un «auto» a mano guardado: no va en auto', [l.mode, l.forced]);
{
  // v58.61: el par tiene que ser un tramo común. Desde que Hallstatt tiene sus subidas cargadas, un tramo a un lugar de arriba del funicular
  // va por el funicular (modo «train») o se camina arriba, con o sin auto: no es lo que se compara acá (eso lo mira subidas.test.mjs)
  const H = Object.values(BY_ID).filter(it => it.city === 'hallstatt' && it.cat !== 'excursion' && it.cat !== 'paseo' && Number.isFinite(it.lat));
  let par = null;
  for (const a of H) { for (const b of H) { if (a === b) continue; reset({ fitness: 1 }, 'hallstatt'); const x = opt.simulate([a.id, b.id], opt.makeCtx(S, 1)).steps[1].leg; if (x.straight > 0.4 && x.straight < 8 && !x.exc && !x.boat && !x.sub && !x.arriba) { par = [a.id, b.id]; break; } } if (par) break; }
  t(!!par, '58.57: (control) Hallstatt tiene dos lugares a más de 400 m para probar', H.length);
  if (par) {
    const sinElegir = leg(par[0], par[1], { fitness: 2 }, 'hallstatt'), conAuto = leg(par[0], par[1], { fitness: 2, move: 'auto' }, 'hallstatt');
    t(conAuto.mode === 'transit' && conAuto.mode === sinElegir.mode && conAuto.min === sinElegir.min, '58.57: Hallstatt con «auto» elegido: el tramo se arma igual que a pie y en transporte público', [sinElegir.mode, conAuto.mode]);
    const fijado = leg(par[0], par[1], { fitness: 2, move: 'auto' }, 'hallstatt', () => ({ [clave(par[0], par[1])]: 'auto' }));
    t(fijado.mode === 'transit' && !fijado.forced, '58.57: …y un «auto» a mano guardado tampoco vale ahí', [fijado.mode, fijado.forced]);
    reset({ fitness: 6, move: 'auto' }, 'hallstatt');
    const ids = H.slice(0, 5).map(x => x.id), r = opt.simulate(ids, opt.makeCtx(S, 1));
    reset({ fitness: 6, move: 'publico' }, 'hallstatt');
    const p = opt.simulate(ids, opt.makeCtx(S, 1));
    t(r.steps.every(s => !s.leg || s.leg.mode !== 'auto') && Math.abs(r.walkKm - p.walkKm) < 1e-6 && r.walkKm > 0, '58.57: …un día en Hallstatt con auto no tiene tramos en auto y la caminata cuenta como siempre', [r.walkKm, p.walkKm]);
  }
}

// ---- d) el aviso «según tu preferencia de caminata» también vale para un tramo en auto
const { porTopeDeTramo } = await import('../../src/lib/caminata.js');
t(porTopeDeTramo({ mode: 'auto', walkMin: 8, transitMin: 14, min: 12 }) === true, '58.57: un tramo en auto que a pie llegaba igual o antes que en auto: «según tu preferencia de caminata»');
t(porTopeDeTramo({ mode: 'auto', walkMin: 20, transitMin: 14, min: 12 }) === false, '58.57: …no si el auto llega antes que ir a pie');
t(porTopeDeTramo({ mode: 'auto', walkMin: 8, transitMin: 14, min: 12, forced: true }) === false, '58.57: …ni si fue elegido a mano');

// ---- e) los textos de los avisos (src/lib/auto.js): lo estimado se dice, y los gastos del auto no se muestran como gratis
const avisoAuto = au.avisoAuto || (() => ''), avisoSinAuto = au.avisoSinAuto || (() => ''), NOTA = au.NOTA_PRESUPUESTO_AUTO || '';
{
  const a = avisoAuto();
  t(/estimado/.test(a) && /10 min/.test(a) && /estacionar/.test(a), '58.57: el aviso del día dice que el tiempo en auto es estimado y que suma 10 min por tramo para estacionar', a);
  t(/peatonal/.test(a) && /acceso restringido/.test(a) && /no está contada/.test(a), '58.57: …y que en zonas peatonales o de acceso restringido el auto queda lejos y esa caminata no está contada', a);
  t(!/gratis|sin costo|no cuesta/i.test(a) && !/gratis|sin costo|no cuesta/i.test(NOTA), '58.57: ningún texto del auto lo presenta como gratis');
  t(/alquiler/.test(NOTA) && /combustible/.test(NOTA) && /estacionamiento/.test(NOTA) && /peajes/.test(NOTA) && /no están incluidos/.test(NOTA), '58.57: la nota del Presupuesto dice que el alquiler, el combustible, el estacionamiento y los peajes no están incluidos', NOTA);
  const h = avisoSinAuto('hallstatt'), v = avisoSinAuto('venecia');
  t(/Hallstatt/.test(h) && /no entra/.test(h) && /armado sin el auto/.test(h) && /la caminata cuenta como siempre/.test(h) && h.includes(SIN_AUTO.hallstatt ? SIN_AUTO.hallstatt.donde : '\u0000'), '58.57: en Hallstatt el aviso dice que el auto no entra, dónde queda (leído en la página oficial) y que el día está armado sin el auto', h);
  // (revisión) el aviso no nombra el medio («a pie y en vaporetto»): un día de Venecia con excursión a Padua va en tren y lo contradecía
  t(/Venecia/.test(v) && /no entra/.test(v) && /armado sin el auto/.test(v) && !/vaporetto|ómnibus|tren/.test(v), '58.57 (revisión): en Venecia dice que el auto no entra y que el día está armado sin el auto, sin nombrar un medio que puede no ser el del día', v);
  // (revisión) lo que no se leyó en la página oficial no se afirma en pantalla: el «dónde queda» sale solo de las fuentes con cotejo «pagina»
  const soloBuscador = Object.entries(SIN_AUTO).filter(([, x]) => x.cotejo !== 'pagina'), leidas = Object.entries(SIN_AUTO).filter(([, x]) => x.cotejo === 'pagina');
  t(soloBuscador.every(([id, x]) => !avisoSinAuto(id).includes(x.donde) && !/queda en/.test(avisoSinAuto(id))) && leidas.length >= 1 && leidas.every(([id, x]) => avisoSinAuto(id).includes('queda en ' + x.donde)), '58.57 (revisión): el aviso dice dónde queda el auto solo en las ciudades cuya fuente se leyó en la página', [soloBuscador.map(([id]) => avisoSinAuto(id)), leidas.map(([id]) => id)]);
  t(avisoSinAuto('paris') === '', '58.57: en una ciudad donde el auto entra no hay aviso de «sin auto»', avisoSinAuto('paris'));
  t(![a, NOTA, h, v].some(x => /[<>]/.test(x)), '58.57: los avisos son texto llano (sin etiquetas)');
}

// ---- f) el Presupuesto: el auto no suma ninguna línea
{
  const { lineasDeTaxi } = await import('../../src/lib/taxi.js');
  const dia = modo => ({ sim: { steps: [{ leg: { mode: modo, straight: 3 } }, { leg: { mode: modo, straight: 5 } }], back: null } });
  t(lineasDeTaxi([dia('auto')], () => 'madrid', 2).length === 0, '58.57: un día con tramos en auto no suma ninguna línea al Presupuesto', lineasDeTaxi([dia('auto')], () => 'madrid', 2));
  t(lineasDeTaxi([dia('taxi')], () => 'madrid', 2).length === 1, '58.57: (control) el mismo día en taxi sí suma su línea');
  const usa = au.usaAuto || (() => null);
  t(usa([dia('auto')]) === true && usa([dia('taxi'), dia('walk')]) === false && usa([null, { sim: null }]) === false && usa(null) === false, '58.57: usaAuto() dice si el itinerario tiene algún tramo en auto (para mostrar la nota del Presupuesto)', [usa([dia('auto')]), usa([dia('taxi')])]);
}

// ---- g) la tarjeta del día: qué dice debajo de «N tramos» (noPie, en taxi, en auto)
{
  const m = au.medioDelDia || (() => null);
  const casos = [[0, 0, 0, 'Transporte'], [1, 0, 0, 'Transporte'], [2, 2, 0, 'Taxi o app'], [3, 1, 0, 'Transporte y taxi'], [2, 0, 2, 'Auto'], [3, 0, 2, 'Auto y transporte'], [3, 1, 2, 'Auto y taxi'], [4, 1, 2, 'Auto, transporte y taxi']];
  const mal = casos.filter(([n, tx, a, dice]) => m(n, tx, a) !== dice).map(([n, tx, a, dice]) => [n, tx, a, dice, m(n, tx, a)]);
  t(!mal.length, '58.57: la tarjeta del día nombra los medios de los tramos que no se caminan («Auto», «Auto y transporte», «Transporte y taxi»…)', mal);
}

// ---- h) (revisión) costo: hayAuto() no recorre la lista de ciudades cada vez, y el auto no le agrega búsquedas al armado
{
  const { CITIES } = await import('../../src/data/cities.js');
  const ultima = CITIES[CITIES.length - 1].id;
  let n = 0; const find = Array.prototype.find;
  (au.hayAuto || (() => null))(ultima);                                  // la primera vez puede buscarla
  CITIES.find = function (...a) { n++; return find.apply(this, a); };
  try {
    for (let i = 0; i < 50; i++) au.hayAuto(ultima);
    t(n === 0, '58.57 (revisión): hayAuto() no vuelve a recorrer las 250 ciudades en cada llamada', n);
    const L = Object.values(BY_ID).filter(x => x.city === ultima && x.cat !== 'excursion' && x.cat !== 'paseo').slice(0, 2).map(x => x.id);
    const cuenta = move => { reset({ fitness: 6, move }, ultima); const ctx = opt.makeCtx(S, 1); opt.simulate(L, ctx); n = 0; for (let i = 0; i < 20; i++) opt.simulate(L, ctx); return n; };
    const nPub = cuenta('publico'), nAuto = cuenta('auto');
    t(L.length === 2 && nPub === nAuto, `58.57 (revisión): simular un día en ${ultima} recorre la lista de ciudades las mismas veces con auto que sin auto (el auto no agrega búsquedas)`, [nPub, nAuto]);
  } finally { delete CITIES.find; }
}

done();
