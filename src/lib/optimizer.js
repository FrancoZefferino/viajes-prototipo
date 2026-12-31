// =====================================================================
// MOTOR DE RECORRIDOS (no usa IA: es un algoritmo de optimización)
// - El usuario decide qué día va a cada lugar; acá se calcula el MEJOR ORDEN
//   de cada día: se prueban todas las combinaciones (hasta 7 bloques) o se
//   usa "vecino más cercano + 2-opt" si hay más.
// - Una caminata propia de A a B arma un bloque fijo: A → caminata → B.
// - Cada tramo se resuelve a pie o en transporte según el perfil del viajero
//   (nivel de caminata + movilidad: la tabla está en prefs.js) y un máximo de kilómetros caminados por día.
// - Costo = minutos de traslado + esperas + penalidades (llegar tarde a una
//   entrada o a una hora indicada, pasar el cierre, día cerrado, restaurante
//   fuera de hora) + una molestia por cada tramo en transporte + un costo por
//   kilómetro recorrido en línea recta. Esos dos últimos son los que evitan el
//   zigzag: dos recorridos que tardan parecido pero uno va y vuelve, o usa
//   metro de más, no empatan.
// - Una caminata recomendada se puede hacer en los dos sentidos, y los lugares que
//   quedan a menos de 600 m de su trazado se visitan DURANTE la caminata, con un tope de desvío (la caminata
//   se parte en tramos): así no se camina de ida y vuelta por la misma calle.
// - Una hora indicada fija ese lugar a esa hora y el día se acomoda alrededor.
// - "No antes de las…" (lo pone el armado automático cuando completa un día desde una hora):
//   ese lugar no empieza antes de esa hora; lo que ya tenías ocupa el rato anterior.
// - "Solo por fuera": visita corta, sin entrada y sin importar el horario.
// - Pausa entre lugares (v58.52): la elige el viajero después de un lugar y corre lo que sigue. No es espera ni traslado,
//   y no entra en el cálculo del orden: poner una pausa no reordena el día.
// - Pueblos (v58.60): en un pueblo (lib/pueblos.js), el día que tiene su paseo principal arranca por el paseo y lo de afuera va después,
//   salvo que eso traiga un problema de horario o alargue el día más de 45 minutos (ver orderDay). En las demás ciudades no cambia nada.
// - Subidas (v58.61): en una ciudad con funiculares o teleféricos cargados (lib/subidas.js), a un lugar de arriba se llega solo por su subida
//   (hasta la estación de abajo, la espera, el viaje y lo que se camina arriba), arriba solo se camina y lo de una misma subida se hace
//   en un solo viaje (ver baseLeg, modoSubida y simulate). En las demás ciudades no cambia nada.
// Tiempos de transporte ESTIMADOS hasta conectar la API de Île-de-France Mobilités.
// =====================================================================
import { BY_ID, cityTransport } from '../data/index.js';
import { distKm, hm, pathLenKm, projectOnPath, subPath, islandOf, hopKm } from './utils.js';
import { getRoute, getVersion } from './routing.js';
import { rutaCreible } from './rodeo.js';
import { walkLimits, profileFor, moveMode, WALK_TOL, MAX_LEG_KM } from './prefs.js';
import { hayAuto } from './auto.js';
import { VISITA_KM, CATS_VISITA } from './caminata.js';
import { rutaDeTramo, kmHastaEstaciones } from './lineas.js';
import { jour, dIdx, hotelOf, cutOf } from './trip.js';
import { windowOf } from './transfers.js';
import { pauseMin } from './pausas.js';
import { getCity } from '../data/cities.js';
import { paseoDePueblo, CERCA_PUEBLO_KM } from './pueblos.js';
import { haySubidas, tramoSubida, mismoNivel, cierreDe, cerradasEl, arribaDe, finalDe } from './subidas.js';

export { walkLimits };
export const WALK_SPEED = 4.5; // km/h
const MEALS = [[12 * 60, 14 * 60 + 30], [19 * 60, 22 * 60]];
export const OUTSIDE_MIN = 30; // minutos de una visita "solo por fuera"
export const DAY_START = 9 * 60 + 30; // 9:30: cuando arranca un día si no elegiste otra hora (la hora más temprana que se puede elegir es 7:00)
// Respiro al llegar: entre la llegada a un lugar y el comienzo de la visita hay 10 minutos (entrar, sacar el celular, ubicarse),
// redondeados hacia arriba a un múltiplo de 5: llegada 11:34 → +10 = 11:44 → comienzo 11:45.
export const ARRIVAL_GAP = 10;
export const startAfterArrival = arrive => Math.ceil((arrive + ARRIVAL_GAP) / 5 - 1e-9) * 5;

// Ajustes del costo de un recorrido (en "minutos equivalentes")
export const TUNE = {
  transitBase: 11,     // caminar a la estación + esperar + caminar al destino
  transitSpeed: 24,    // km/h de viaje en metro/ómnibus (sobre el trazado, no la línea recta)
  transitDetour: 1.3,  // el trazado del metro es más largo que la línea recta
  transitSave: 8,      // «Priorizar el ahorro»: si el transporte no ahorra al menos esto, se camina un tramo algo más largo que el tope
  comfortSave: 4,      // «Priorizar la comodidad»: si el transporte ahorra al menos esto, se toma aunque el tramo entre en el tope (v58.51)
  transitNuisance: 7,  // molestia de cada tramo en transporte (comprar/validar, esperar, incertidumbre)
  perKm: 3,            // costo por km en línea recta: castiga ir y volver sobre la misma zona
  // v58.56 · Caminatas 5A: taxi o app de viajes. No se calculan rutas en auto: el tiempo sale de la línea recta.
  taxiWait: 5,         // minutos de espera hasta que llega
  taxiSpeed: 20,       // km/h de viaje por ciudad
  taxiDetour: 1.3,     // el recorrido por calle es más largo que la línea recta
  taxiExtra: 3,        // subir, bajar y pagar
  // v58.57 · Caminatas 5C: auto propio o alquilado. Tampoco se calculan rutas: el tiempo sale de la línea recta.
  autoSpeed: 20,       // km/h de viaje por ciudad (como el taxi)
  autoDetour: 1.3,     // el recorrido por calle es más largo que la línea recta
  autoUrbanKm: 13,     // km de recorrido que se hacen a velocidad de ciudad (los 10 km en línea recta del tope urbano × 1,3)
  autoRoadSpeed: 90,   // km/h de lo que pasa de ahí (ruta): así un tramo más largo nunca tarda menos. Con 60 (el primer número) Madrid – Toledo
                       // daba 2 h 4 min; con 90 da 1 h 38 min, todavía del lado prudente (revisión del 27/12/2026)
  autoPark: 10,        // estacionar y llegar a la puerta (decisión de Franco, 27/12/2026)
};
// Minutos de un tramo en taxi: 5 de espera + (km ÷ 20) × 60 + 3, con km = línea recta × 1,3 (especificación de Franco, 26/12/2026)
export const taxiMinutes = straight => Math.round(TUNE.taxiWait + straight * TUNE.taxiDetour / TUNE.taxiSpeed * 60 + TUNE.taxiExtra);
// Minutos de un tramo en auto: el recorrido (línea recta × 1,3) a 20 km/h, y lo que pase de 13 km de recorrido a 90 km/h, más 10 de estacionar
export const autoMinutes = straight => {
  const km = straight * TUNE.autoDetour, urb = Math.min(km, TUNE.autoUrbanKm);
  return Math.round(urb / TUNE.autoSpeed * 60 + (km - urb) / TUNE.autoRoadSpeed * 60 + TUNE.autoPark);
};

export function dateAt(start, i) { const d = new Date(start + 'T12:00:00'); d.setDate(d.getDate() + i); return d; }
export function dayIndexOf(start, days, dateStr) {
  const a = new Date(start + 'T12:00:00'), b = new Date(dateStr + 'T12:00:00');
  const i = Math.round((b - a) / 864e5);
  return i >= 0 && i < days ? i : -1;
}
export const legKey = (a, b) => a.lat.toFixed(5) + ',' + a.lng.toFixed(5) + '>' + b.lat.toFixed(5) + ',' + b.lng.toFixed(5);

// Contexto de un día: horas fijas (entradas compradas y horas indicadas), lugares "solo por fuera", pausas elegidas,
// día de la semana, hotel y preferencias. d es una jornada del viaje (ver lib/trip.js).
// extra.startMin: el día que se cambia de ciudad, la jornada de la segunda ciudad empieza cuando termina la primera.
export function makeCtx(S, d, extra = {}) {
  const j = jour(d);
  const fixed = {}, outside = {}, after = {}, pause = {};
  for (const a of S.assign || []) {
    if (a.day !== d) continue;
    if (a.time) fixed[a.id] = hm(a.time);
    else if (a.after) after[a.id] = hm(a.after);
    if (a.outside) outside[a.id] = true;
    const pz = pauseMin(a.pause);   // v58.52: pausa elegida después de este lugar (minutos); 0 si no tiene o no es válida
    if (pz) pause[a.id] = pz;
  }
  const tk = {};
  for (const t of S.tickets || []) {
    if (dIdx(t.date, t.placeId) !== d) continue;
    const m = hm(t.time);
    if (tk[t.placeId] == null || m < tk[t.placeId]) tk[t.placeId] = m;
  }
  for (const [id, m] of Object.entries(tk)) { fixed[id] = m; delete outside[id]; } // con entrada comprada, se entra
  // v58.57: excursiones ORGANIZADAS de este día (una excursión con entrada comprada): su traslado va incluido y no pasa a auto
  const tour = {};
  for (const id of Object.keys(tk)) if (BY_ID[id] && BY_ID[id].cat === 'excursion') tour[id] = true;
  const dt = j ? new Date(j.date + 'T12:00:00') : dateAt(S.trip.start, d);
  for (const id of Object.keys(fixed)) delete after[id];
  // traslado entre ciudades (lib/transfers.js): el día de llegada se arma desde un rato después; el de salida hay que terminarlo un rato antes.
  // Desde la v58.64 ese rato depende del medio (bufOf: avión 3 h y 2 h, barco 2 h y 1 h, tren y autobús 1 h y 1 h, auto 30 min y 30 min)
  const w = windowOf(d);
  // v58.60: ¿a esta jornada le sigue, el mismo día, la de otra ciudad? Esa empieza cuando termina esta (ver evalDay, lib/dayfit.js): lo usa
  // orderDay para que en un pueblo el día no termine más tarde por arrancar por el paseo (correría todo lo de la segunda ciudad)
  const sig = j ? jour(d + 1) : null;
  // «Hasta las…» que eligió el usuario para esta jornada (se guarda con clave estable tramo:día)
  const lm = j && S.limits ? S.limits[j.legId + ':' + j.off] : null;
  // «Desde las…» elegido para esta jornada, cuando es antes de las 09:30 (lo más tarde se marca por visita con «no antes de las…»)
  const sf = j && S.starts ? S.starts[j.legId + ':' + j.off] : null;
  // v58.61: la fecha del día (AAAA-MM-DD), para los cierres con fecha de una subida (lib/subidas.js)
  const fecha = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
  return { fixed, outside, after, pause, tour, limitMax: Number.isInteger(lm) ? lm : null, dayFrom: Number.isInteger(sf) ? sf : null, wd: dt.getDay(), month: dt.getMonth() + 1, fecha, hotel: hotelOf(d), city: j && j.city, profile: profileFor(S, j && j.city), prefs: S.legPrefs || {},
    startMin: Math.max(extra.startMin || 0, w.from || 0), endMax: w.out ? w.until : null, trf: w, cut: cutOf(d), sigue: !!(sig && sig.date === j.date) };
}

// v58.61 · SUBIDAS (definido con Franco el 29/12/2026; la regla y los datos están en lib/subidas.js). SUB: ¿la ciudad del día que se está
// simulando tiene subidas cargadas? Lo fija simulate(); en las demás ciudades baseLeg no consulta nada y todo queda exactamente como antes.
// Un tramo con un lugar de arriba en alguna punta lleva:
//   l.arriba = true   los dos están arriba, en la misma parada: se camina y nada más (no hay transporte, taxi ni auto);
//   l.sub             se va por la subida (lo que devuelve tramoSubida) y l.acc, el tramo que se hace abajo: hasta la estación de abajo,
//                     desde ella, o de una estación a otra. Dos lugares a metros en el mapa pero en niveles distintos SÍ tienen tramo.
let SUB = false;
const SUBIDA_PEN = 240;   // minutos equivalentes por cada vez de más que el día sube por una misma subida («en un solo viaje»)
function baseLeg(a, b) {
  const straight = distKm(a, b);
  const sb = SUB ? tramoSubida(a, b) : null;
  if (straight < 0.04 && !(sb && !sb.arriba)) return { from: a, to: b, none: true, km: 0, min: 0, mode: 'walk' };
  const r = rutaCreible(a, b, getRoute([a, b]));   // v58.67: una ruta con un rodeo inventado no se usa (lib/rodeo.js)
  const l = { from: a, to: b, straight, walkKm: r ? r.km : straight * 1.3, real: !!r, key: legKey(a, b), exc: a.access || b.access || null };
  if (sb) { if (sb.arriba) l.arriba = true; else { l.sub = sb; l.acc = sb.acc ? baseLeg(sb.acc[0], sb.acc[1]) : null; } }
  return l;
}
// Cada ciudad puede ajustar el transporte (city.transit: { base, speed, label }) y la caminata (city.walkFactor: subidas)
let CT = { ...TUNE, label: 'transporte público', walkFactor: 1 };
function cityTune(cityId) {
  const c = getCity(cityId || 'paris'), t = c.transit || {};
  return { ...TUNE, transitBase: t.base ?? TUNE.transitBase, transitSpeed: t.speed ?? TUNE.transitSpeed, label: t.label || 'transporte público', walkFactor: c.walkFactor || 1, water: !!t.water, id: c.id };
}
function setMode(l, mode) {
  l.mode = mode;
  // cuánto serían a pie (también en un tramo en transporte: se muestra «a pie serían 41 min»)
  if (mode === 'walk' || mode === 'transit' || mode === 'taxi' || mode === 'auto') {
    l.walkMin = Math.max(1, Math.round(l.walkKm / WALK_SPEED * 60 * CT.walkFactor));
    l.transitMin = Math.round(CT.transitBase + l.straight * CT.transitDetour / CT.transitSpeed * 60);   // y cuánto tardaría en transporte
  }
  if (mode === 'walk') { l.km = l.walkKm; l.min = Math.max(1, Math.round(l.walkKm / WALK_SPEED * 60 * CT.walkFactor)); }
  else if (mode === 'train') { l.km = l.straight; l.min = l.exc ? l.exc.min : Math.round(20 + l.straight / 35 * 60); l.label = l.exc ? l.exc.label : 'tren'; }
  else if (mode === 'taxi') { l.km = l.straight; l.min = taxiMinutes(l.straight); l.label = 'taxi o app'; }   // v58.56
  else if (mode === 'auto') { l.km = l.straight; l.min = autoMinutes(l.straight); l.label = 'auto'; }   // v58.57
  else { l.km = l.straight; l.min = Math.round(CT.transitBase + l.straight * CT.transitDetour / CT.transitSpeed * 60); l.label = CT.label; }
}
// v58.61 · Un tramo que va por una subida. El tramo de abajo (l.acc) se resuelve como cualquier tramo, a pie o en lo que corresponda
// (modoAbajo lo decide con la misma regla de siempre); después van la espera, el viaje y lo que se camina arriba (los minutos que da el sitio
// oficial o, si no, los de la distancia con la pendiente de la ciudad). Se muestra como un tramo «en tren» con el nombre de la subida.
// l.pieKm: lo que se camina dentro del tramo (hasta la estación, si se va a pie, y arriba): cuenta en el «A pie» del día y en su máximo.
function modoSubida(l, modoAbajo) {
  const s = l.sub;
  let a = null;
  if (l.acc && !l.acc.none) { a = { ...l.acc }; setMode(a, modoAbajo(a)); }   // una copia: el tramo base se comparte entre simulaciones
  l.acc = a;
  l.arribaMin = s.pieFijoMin + (s.pieLibreKm > 0 ? Math.max(1, Math.round(s.pieLibreKm / WALK_SPEED * 60 * CT.walkFactor)) : 0);
  l.pieKm = s.arribaKm + (a && a.mode === 'walk' ? a.km : 0);
  l.mode = 'train'; l.km = l.straight; l.label = s.como;
  l.min = (a ? a.min : 0) + s.esperaMin + s.viajeMin + l.arribaMin;
}

// v58.51 · Caminatas 2: ¿este tramo se camina? lim = walkLimits(perfil): el tramo de la tabla es un tope duro.
//   «Balanceado» (y cualquier valor desconocido): se camina hasta el tope.
//   «Priorizar el ahorro»: hasta 50 % más que el tope, nunca más de 2 km, si el transporte ahorra menos de 8 minutos.
//   «Priorizar la comodidad»: dentro del tope, pero en transporte si así se llega 4 minutos antes o más.
// walkMin y transitMin son los minutos de ese tramo a pie y en transporte. La movilidad ya no cambia el tope: solo inclina esta elección.
const KM_EPS = 1e-9;   // 0,3 × 1,5 no da 0,45 exacto
export function walksLeg(lim, priority, walkKm, walkMin, transitMin) {
  const dentro = walkKm <= lim.leg + KM_EPS, ahorro = walkMin - transitMin;
  if (priority === 'ahorrar') return dentro || (walkKm <= Math.min(MAX_LEG_KM, lim.leg * 1.5) + KM_EPS && ahorro < TUNE.transitSave);
  if (priority === 'comodidad') return dentro && ahorro < TUNE.comfortSave;
  return dentro;
}
// v58.51 · Qué tramos a pie pasan a transporte para respetar el máximo del día. kms: los tramos a pie que se pueden cambiar;
// fixedKm: lo que no se puede cambiar (tramos fijados a mano, paseos a pie y los 200 m de cada visita). Devuelve los índices de kms,
// del más largo al más corto, hasta que el día entra en la franja (máximo + 10 %). Si ya está dentro, no devuelve nada: el máximo no es una meta.
export function legsOverCap(kms, fixedKm, dayKm) {
  const techo = dayKm * (1 + WALK_TOL) + KM_EPS, out = [];
  let total = fixedKm + kms.reduce((s, k) => s + k, 0);
  for (const i of kms.map((_, i) => i).sort((a, b) => kms[b] - kms[a])) {
    if (total <= techo) break;
    total -= kms[i]; out.push(i);
  }
  return out;
}

export function simulate(order, ctx, cache) {
  CT = cityTune(ctx.city);
  SUB = haySubidas(ctx.city);   // v58.61
  const lim = walkLimits(ctx.profile);
  const its = order.map(id => BY_ID[id]);
  const getLeg = (ka, a, kb, b) => {
    if (!cache) return baseLeg(a, b);
    const k = ka + '>' + kb;
    let base = cache.get(k);
    if (!base) { base = baseLeg(a, b); cache.set(k, base); }
    return { ...base };
  };
  // 1) tramos
  const legs = [];
  // startPos (Modo Viaje): el recorrido sale de donde estás ahora; el regreso sigue siendo al alojamiento
  let pos = ctx.startPos || ctx.hotel, posK = ctx.startPos ? 'S' : 'H';
  for (const it of its) {
    legs.push(pos ? getLeg(posK, pos, it.id, it) : null);
    if (it.end) { pos = { lat: it.end.lat, lng: it.end.lng, access: it.access, island: it.island, ...(SUB ? { de: finalDe(it) } : {}) }; posK = it.id + '@e'; }   // de (v58.61): de qué paseo es este final (un paseo de arriba termina arriba; una caminata propia, donde está su último lugar)
    else { pos = it; posK = it.id; }
  }
  const back = ctx.hotel && its.length ? getLeg(posK, pos, 'H', ctx.hotel) : null;
  const all = [...legs, back].filter(l => l && !l.none);
  // 2) a pie o transporte: cada tramo se compara solo contra el tope de la tabla; la movilidad inclina la elección (walksLeg, v58.51)
  // v58.56 · Caminatas 5A: lo que NO se camina va en transporte público o en taxi, según «¿Cómo te vas a mover?» (moveMode: lo elegido o, sin
  // elegir, taxi en el nivel 1). Qué se camina no cambia: walksLeg sigue comparando contra el transporte público. En Venecia no hay taxi.
  // Un tramo elegido a mano vale si es «walk», «transit» o «taxi»; cualquier otro valor guardado se ignora (queda en lo recomendado).
  // v58.57 · Caminatas 5C: con «Auto propio o alquilado» van en auto, salvo donde el auto del visitante no entra (hayAuto: Venecia, Hallstatt…;
  // ahí el día se arma a pie y en transporte público, como siempre). Con auto, una excursión en tren u ómnibus y un tramo de más de 10 km también
  // van en auto (los barcos no cambian, ni el traslado de una excursión organizada: ctx.tour). Un «auto» fijado a mano solo vale para quien viaja
  // en auto en esa ciudad. hayAuto() se consulta solo para quien eligió el auto: el armado de los demás no hace ni una búsqueda más.
  const mv = moveMode(ctx.profile), enAuto = mv === 'auto' && hayAuto(CT.id);
  const organizada = l => !!ctx.tour && !!((l.from && ctx.tour[l.from.id]) || (l.to && ctx.tour[l.to.id]));
  const noWalk = enAuto ? 'auto' : mv === 'taxi' && !CT.water ? 'taxi' : 'transit';
  for (const l of all) {
    const p0 = ctx.prefs[l.key];
    const pref = p0 === 'walk' || p0 === 'transit' ? p0 : p0 === 'taxi' ? (CT.water ? 'transit' : 'taxi') : p0 === 'auto' && enAuto ? 'auto' : null;
    const otherIsland = CT.water && (l.from.island || 'main') !== (l.to.island || 'main');   // Venecia: entre islas no se camina
    // v58.61 · subidas: arriba solo se camina (ni el máximo del día ni una elección guardada lo cambian) y un tramo por la subida resuelve
    // su parte de abajo con la regla de siempre (más de 10 km, tren o auto; si no, a pie o en lo que no se camina). Lo elegido a mano para
    // ese par de lugares antes de la v58.61 no se aplica: el tramo ya no es el mismo.
    if (l.arriba) { setMode(l, 'walk'); continue; }
    if (l.sub) {
      modoSubida(l, a => (a.straight > 10 && !CT.water ? (enAuto ? 'auto' : 'train')
        : walksLeg(lim, ctx.profile.priority, a.walkKm, a.walkKm / WALK_SPEED * 60 * CT.walkFactor, CT.transitBase + a.straight * CT.transitDetour / CT.transitSpeed * 60) ? 'walk' : noWalk));
      continue;
    }
    if (l.exc && !/vaporetto|barco/.test(l.exc.label)) setMode(l, enAuto && !organizada(l) ? 'auto' : 'train');   // excursión en tren (en auto, para quien viaja en auto y va por su cuenta)
    else if (otherIsland || l.exc) { setMode(l, 'transit'); l.boat = CT.water; }       // excursión en barco o cambio de isla
    else if (l.straight > 10 && !CT.water) setMode(l, enAuto ? 'auto' : 'train');
    else if (pref && (pref !== 'walk' || l.straight < 8)) { setMode(l, pref); l.forced = true; }   // a pie, solo hasta 8 km; en transporte o en taxi (v58.56), hasta los 10 km del tren
    else {
      const walkMin = l.walkKm / WALK_SPEED * 60 * CT.walkFactor;
      const tMin = CT.transitBase + l.straight * CT.transitDetour / CT.transitSpeed * 60;
      setMode(l, walksLeg(lim, ctx.profile.priority, l.walkKm, walkMin, tMin) ? 'walk' : noWalk);
    }
  }
  // 3) máximo del día: si el día pasa del máximo más la franja (10 %), los tramos a pie más largos pasan a transporte hasta entrar en ella.
  // v58.51: cuentan también los 200 m de cada visita (como en el «A pie» que se ve, src/lib/caminata.js) y puede pasar cualquier tramo a pie
  // que no esté fijado a mano (antes, solo los de más de 600 m). Si aun así no entra, el día queda con su número real.
  const paseosKm = its.filter(i => i.cat === 'paseo').reduce((s, i) => s + i.km, 0);
  const visitasKm = its.filter(i => CATS_VISITA.includes(i.cat)).length * VISITA_KM;
  // v58.61: lo que se camina arriba no se puede pasar a transporte (no hay), y lo que se camina dentro de un tramo de subida (subKm) tampoco
  const aPie = all.filter(l => l.mode === 'walk'), cands = aPie.filter(l => !l.forced && !l.arriba);
  const subKm = SUB ? all.reduce((s, l) => s + (l.sub ? l.pieKm : 0), 0) : 0;
  const fijoKm = aPie.filter(l => l.forced || l.arriba).reduce((s, l) => s + l.km, 0) + paseosKm + visitasKm + subKm;
  for (const i of legsOverCap(cands.map(l => l.km), fijoKm, lim.day)) { setMode(cands[i], noWalk); cands[i].capped = true; }
  // v58.58 · Caminatas 5B (definido con Franco el 27/12/2026): lo que se camina hasta las estaciones. En un tramo en transporte público al que
  // se le muestra una línea (lib/lineas.js) se anota cuánto se camina hasta sus estaciones (l.estKm: el mismo número del bloque de la línea,
  // estimado) y el día lo suma (estKm). Quien muestra el «A pie» del día lo agrega al total (lib/caminata.js) y con ese total se avisa si el día
  // supera el máximo (lib/exceso.js).
  // (v58.59: con el total «A pie» del día, que incluye esta anotación, el planificador ordena los DÍAS por cansancio: lib/autoplan.js, fatigueGroup.)
  // ESTO NO CAMBIA EL ARMADO DEL DÍA: es una anotación sobre los tramos ya decididos. No pasa ningún tramo a transporte, no toca minutos ni el orden
  // (la primera versión sí pasaba tramos a pie cuando el día superaba el máximo por las estaciones; la revisión del 27/12/2026 mostró que eran
  // tramos cortos y sin línea, que tardaban el doble, que el día muchas veces igual no entraba y que alguno llegaba tarde a una hora fija).
  // Donde no se sabe no se anota nada: ciudades sin estaciones cargadas, Venecia (ahí no se sugiere línea), taxi, auto, tren, barco y tramos
  // sin una línea que los una. En la búsqueda del orden tampoco (orderDay pasa ctx.sinEst): no hace falta y buscar la línea de cada tramo en
  // cada una de sus miles de pruebas la hacía entre 11 y 20 veces más lenta.
  let estKm = 0;
  if (!ctx.sinEst && !CT.water && ctx.city && cityTransport(ctx.city)) for (const l of all) if (l.mode === 'transit') { l.estKm = kmHastaEstaciones(rutaDeTramo(l, ctx.city, ctx.profile)); estKm += l.estKm; }
  // walkKm sigue siendo traslados a pie + paseos, sin los 200 m: quien lo muestra suma las visitas una sola vez (caminata.js)
  const walkTotal = all.filter(l => l.mode === 'walk').reduce((s, l) => s + l.km, 0) + paseosKm + subKm;   // (v58.61: y lo que se camina en los tramos de subida)
  // 4) horarios
  const fx = Object.values(ctx.fixed);
  const cut = ctx.cut || null;   // día cortado: { s: empieza, a: pausa, b: retoma, e: termina } en minutos
  const dayFrom = cut ? null : ctx.dayFrom ?? null, base = dayFrom ?? DAY_START;   // 9:30, o la hora más temprana que elegiste en «Desde las» (un día con pausa usa el horario de su pausa)
  let t = Math.min(cut ? cut.s : base, fx.length ? Math.min(...fx) - 20 : base); // 9:30 (o la hora que elegiste), o antes si hay una entrada temprano
  if (ctx.startMin) t = Math.max(t, ctx.startMin);                 // día de cambio de ciudad: después de la otra ciudad
  const AF = ctx.after || {};
  const afterOf = it => AF[it.id] ?? (it.first && it.parent ? AF[it.parent] : undefined);
  // el día arranca más tarde (todo es "no antes de las…"): salís del hotel a tiempo. Si hay algo tuyo sin esa marca,
  // el día empieza a la hora de siempre (así lo tuyo va a la mañana y no se gana nada dejándolo para la tarde)
  const afterAny = it => AF[it.id] ?? (it.parent ? AF[it.parent] : undefined);
  if (its.length && afterOf(its[0]) != null && ctx.fixed[its[0].id] == null && its.every(it => afterAny(it) != null || ctx.fixed[it.id] != null)) {
    const l0 = legs[0] && !legs[0].none ? legs[0].min : 0;
    t = Math.max(t, afterOf(its[0]) - l0);
  }
  const dayStart = t;
  let travel = 0, wait = 0, pen = 0, pauseTotal = 0;
  // v58.52 · pausas entre lugares: la de un lugar va después de su ÚLTIMO paso (un paseo a pie puede venir en varios tramos) y solo si
  // después hay algo más ese día. Corre el reloj y nada más: no es traslado ni espera, y no tiene castigo propio (lo que la pausa
  // deja fuera de horario se castiga y se avisa como siempre: cierres, horas fijas, «Hasta las…», día de traslado).
  // (al buscar el orden no hay pausas: PZ queda en null y este bloque no cuesta nada en las miles de pruebas de orderDay)
  let PZ = null, ultimoDe = null;
  if (ctx.pause) for (const k in ctx.pause) { PZ = ctx.pause; break; }
  if (PZ) { ultimoDe = {}; its.forEach((it, i) => { ultimoDe[it.parent || it.id] = i; }); }
  const steps = [];
  its.forEach((it, i) => {
    const l = legs[i] && !legs[i].none ? legs[i] : null;
    const t0 = t;
    if (l) { t += l.min; travel += l.min; }
    let arrive = t;
    const fixed = ctx.fixed[it.id] ?? (it.first && it.parent ? ctx.fixed[it.parent] : undefined);
    const outside = !!(ctx.outside && ctx.outside[it.id]) && it.cat !== 'paseo' && it.cat !== 'excursion';
    const visit = outside ? Math.min(it.visit, OUTSIDE_MIN) : it.visit, close = hm(it.close);
    // respiro: no se suma a lo que tiene hora fija (la hora manda) ni al tramo de una caminata que sigue a otro (es la misma actividad)
    const cont = !!(it.virtual && !it.first);
    const readyAt = tt => (fixed != null || cont ? tt : startAfterArrival(tt));
    const startAt = tt => (fixed != null ? Math.max(tt, fixed) : Math.max(outside ? readyAt(tt) : Math.max(readyAt(tt), hm(it.open)), afterOf(it) ?? 0));
    let st = startAt(t);
    // pausa del día cortado: una visita que se mete en la pausa se hace después (el tramo hasta ahí se camina recién cuando retomás)
    if (cut && fixed == null && st + visit > cut.a && st < cut.b) { t = Math.max(t0, cut.b) + (l ? l.min : 0); arrive = t; st = startAt(t); }
    if (fixed != null) { if (t > fixed) pen += (t - fixed) * 40; }
    wait += st - readyAt(t);   // el respiro no cuenta como espera: solo lo que se espera de más (apertura, «no antes de las…», hora fija)
    let closedDay = false, offSeason = false, lateClose = false;
    if (!outside) {   // por fuera no importa el horario ni el día de cierre
      if (st + visit > close) { pen += (st + visit - close) * 15; lateClose = true; }
      closedDay = it.closed.includes(ctx.wd);
      offSeason = !!(it.months && !it.months.includes(ctx.month));
      if (closedDay || offSeason) pen += 500;
    }
    // v58.61: si la subida de este lugar no funciona ese día (cierre con fecha del sitio oficial) no se puede llegar, tampoco para verlo
    // «por fuera»: cuenta como cerrado ese día y lleva el motivo (sinSubida). Hace falta la fecha del día (ctx.fecha).
    const sinSubida = SUB && ctx.fecha ? cierreDe(it, ctx.fecha) : null;
    if (sinSubida) { if (!closedDay && !offSeason) pen += 500; closedDay = true; }
    if (it.meal) pen += Math.min(...MEALS.map(([a, b]) => (st < a ? a - st : st > b ? st - b : 0))) * 1.5;
    let pz = 0;
    if (PZ && i < its.length - 1) { const lugar = it.parent || it.id; if (PZ[lugar] > 0 && ultimoDe[lugar] === i) pz = PZ[lugar]; }
    steps.push({ id: it.id, it, leg: l, arrive, start: st, end: st + visit, fixed, outside, closedDay, offSeason,
      late: fixed != null && arrive > fixed, lateClose, close, pause: pz, ...(sinSubida ? { sinSubida } : {}) });
    t = st + visit + pz;
    pauseTotal += pz;
  });
  const b = back && !back.none ? back : null;
  if (b) travel += b.min;
  const transitLegs = all.filter(l => l.mode !== 'walk').length;
  // v58.56: un tramo en taxi «molesta» igual (pedirlo, esperarlo, pagarlo). v58.57: y uno en auto también (estacionar), salvo los que sin auto
  // irían en tren (excursiones y más de 10 km), que tampoco contaban.
  // v58.61: en un tramo de subida «molesta» su parte de abajo, si no se hace a pie; el funicular en sí no (es parte de la visita)
  const nuisance = all.filter(l => l.mode === 'transit' || l.mode === 'taxi' || (l.mode === 'auto' && !l.exc && l.straight <= 10)
    || (l.sub && l.acc && (l.acc.mode === 'transit' || l.acc.mode === 'taxi' || l.acc.mode === 'auto'))).length * TUNE.transitNuisance;
  // v58.61 · «en un solo viaje»: cada vez de más que el día sube por una misma subida se castiga. La vuelta y pasar de una parada a otra no cuentan.
  let viajesDeMas = 0;
  // Un día sin alojamiento empieza en su primer lugar, sin tramo: si ese lugar está arriba, su subida ya cuenta (bajar y volver a subir es un viaje de más).
  // Lo mismo en el Modo Viaje cuando se sale de una visita de arriba (ctx.startPos.de).
  if (SUB) {
    const ya = {}, n0 = ctx.startPos ? arribaDe(ctx.startPos) : steps.length && !steps[0].leg ? arribaDe(steps[0].it) : null;
    if (n0) ya[n0.s.id] = true;
    for (const l of all) if (l.sub && l.sub.sube) { if (ya[l.sub.sube]) viajesDeMas++; ya[l.sub.sube] = true; }
    pen += viajesDeMas * SUBIDA_PEN;
  }
  const straightKm = all.reduce((s2, l) => s2 + l.straight, 0);
  const end = t + (b ? b.min : 0);
  // día de salida de una ciudad: si el recorrido no termina antes de la hora límite (salida − el margen de su medio), se castiga y se avisa
  const overTransfer = ctx.endMax != null && its.length ? Math.max(0, end - ctx.endMax) : 0;
  pen += overTransfer * 6;
  // «Hasta las…» elegido: se castiga pasarse (una visita con hora fija puede pasarlo: se avisa y no se mueve sola)
  const overLimit = ctx.limitMax != null && its.length ? Math.max(0, end - ctx.limitMax) : 0;
  pen += overLimit * 6;
  const lateFixed = overLimit > 0 && steps.some(x => x.fixed != null && x.end > ctx.limitMax);
  // día cortado: la pausa cae antes del primer paso que arranca después de que empieza la pausa
  let cutAt = -1;
  if (cut) {
    cutAt = steps.findIndex(x => x.start >= cut.a);
    // pasarse de la hora en que querías terminar y dejar la mañana vacía (se corre todo) se castigan un poco
    pen += Math.max(0, end - cut.e) * 3 + (t - dayStart) * 0.2;
  }
  return { steps, back: b, travel, walkKm: walkTotal, estKm, transitLegs, straightKm, dayStart, dayFrom, end, cutAt, cut, pauseMin: pauseTotal, endMax: ctx.endMax, overTransfer, limitMax: ctx.limitMax == null ? null : ctx.limitMax, overLimit, lateFixed, viajesDeMas,
    cost: travel + wait * 0.25 + pen + nuisance + straightKm * TUNE.perKm };
}

// Algoritmo de Heap: recorre todas las permutaciones de 0..n-1
export function permute(n, cb) {
  const a = [...Array(n).keys()], c = new Array(n).fill(0); cb(a); let i = 0;
  while (i < n) {
    if (c[i] < i) { if (i % 2 === 0) [a[0], a[i]] = [a[i], a[0]]; else [a[c[i]], a[i]] = [a[i], a[c[i]]]; cb(a); c[i]++; i = 0; }
    else { c[i] = 0; i++; }
  }
}

// ---------------------------------------------------------------------
// Caminatas recomendadas con paradas en el camino
// ---------------------------------------------------------------------
const ONWAY_KM = 0.6;        // un lugar a menos de 600 m del trazado se visita durante la caminata (un desvío corto)
const ONWAY_WATER_KM = 0.25; // en Venecia, menos: 600 m en línea recta suele ser del otro lado del Gran Canal
export const onwayKm = W => (getCity(W.city || 'paris').transit || {}).water ? ONWAY_WATER_KM : ONWAY_KM;
const MIN_SEG_KM = 0.15;     // no se crean tramos más cortos que esto
const ONWAY_CATS = ['monumento', 'museo', 'parque', 'tienda', 'restaurante'];
// Las visitas en el camino no estiran el paseo sin límite (v58.36): entre el primer tramo y el último pueden sumar como mucho
// 600 m, o la mitad del largo del paseo si eso es más (en línea recta). Las que no entran se hacen antes o después, como cualquier lugar.
const DETOUR_KM = 0.6, DETOUR_SHARE = 0.5;

// La misma caminata en sentido inverso (un "ítem virtual" que se registra una sola vez)
const lenCache = new Map();
const lenOf = W => { const k = W.id; let v = lenCache.get(k); if (v == null) { v = pathLenKm(W.path); lenCache.set(k, v); } return v; };
function revWalk(W) {
  const id = W.id + '~inv';
  if (BY_ID[id]) return BY_ID[id];
  const path = [...W.path].reverse(), a = path[0], b = path[path.length - 1];
  return (BY_ID[id] = { ...W, id, virtual: true, parent: W.id, rev: true, first: true,
    name: W.name + ' (en sentido inverso)', path, lat: a[0], lng: a[1], end: { lat: b[0], lng: b[1] } });
}
// Un tramo de una caminata, entre los km a y b de su trazado.
// nombra = false (v58.67): si el tramo ya existe no se le toca el nombre ni «first». Lo pasa la cuenta rápida de km (quickRoute), que parte
// los paseos sin el repaso de sinIdaYVuelta: comparte los tramos con el día que se está mostrando y les dejaba «tramo 1 de 3» en un día de dos.
function segItem(W, k, n, a, b, L, nombra = true) {
  const id = `${W.id}#${a.toFixed(2)}-${b.toFixed(2)}`, share = (b - a) / L;
  if (BY_ID[id]) { const c = BY_ID[id]; if (nombra) { c.first = k === 1; c.name = `${(BY_ID[c.parent] || c).name} (tramo ${k} de ${n}${W.rev ? ', en sentido inverso' : ''})`; } return c; }
  const path = subPath(W.path, a, b), p0 = path[0], p1 = path[path.length - 1];
  const root = BY_ID[W.parent || W.id] || W;
  return (BY_ID[id] = { ...W, id, virtual: true, parent: root.id, first: k === 1, rev: !!W.rev,
    name: `${root.name} (tramo ${k} de ${n}${W.rev ? ', en sentido inverso' : ''})`, wiki: null, path, lat: p0[0], lng: p0[1], end: { lat: p1[0], lng: p1[1] },
    km: +(root.km * share).toFixed(2), visit: Math.max(5, Math.round(root.visit * share)) });
}
// Orden de los lugares pegados a una punta de la caminata (se visitan antes de arrancar o después de terminar): el recorrido más corto que
// termina en esa punta (antes) o que sale de ella (después). Antes iban «de más lejos a más cerca» y hacían zigzag (en «Le Marais» sobraba 1 km).
// Hasta MAX_TIDY lugares se prueban todos los órdenes (con poda); con más queda «de más lejos a más cerca», como siempre. Si empatan, gana ese orden.
const MAX_TIDY = 7;
const tidyCache = new Map();
function tidyGroup(ids, P, before) {
  const to = id => distKm(BY_ID[id], { lat: P[0], lng: P[1] });
  const base = ids.slice().sort((a, b) => (before ? to(b) - to(a) : to(a) - to(b)));
  if (ids.length < 2 || ids.length > MAX_TIDY) return base;
  const key = `${P[0]},${P[1]}|${before ? 'a' : 'd'}|${ids.join(',')}`;
  const hit = tidyCache.get(key); if (hit) return hit;
  const d = (a, b) => distKm(BY_ID[a], BY_ID[b]);
  const total = o => { let n = before ? 0 : to(o[0]); for (let i = 1; i < o.length; i++) n += d(o[i - 1], o[i]); return n + (before ? to(o[o.length - 1]) : 0); };
  let best = base, bestLen = total(base);
  const walk = (o, left, len) => {
    if (len >= bestLen - 1e-9) return;   // ya no puede mejorar al mejor
    if (!left.length) { const n = len + (before ? to(o[o.length - 1]) : 0); if (n < bestLen - 1e-9) { best = o; bestLen = n; } return; }
    for (let i = 0; i < left.length; i++) {
      const id = left[i], step = o.length ? d(o[o.length - 1], id) : (before ? 0 : to(id));
      walk([...o, id], [...left.slice(0, i), ...left.slice(i + 1)], len + step);
    }
  };
  walk([], ids, 0);
  tidyCache.set(key, best);
  return best;
}
// Cuánto se camina de más entre el primer tramo y el último con estas paradas (ordenadas a lo largo del paseo): parte igual que chainFor
function detourKm(W, stops) {
  const L = lenOf(W), runs = [];
  let cursor = 0;
  for (const s of stops) {
    if (s.t - cursor >= MIN_SEG_KM) { cursor = s.t; runs.push({ at: cursor, ids: [] }); }
    else if (!runs.length) runs.push({ at: 0, ids: [] });
    runs[runs.length - 1].ids.push(s.id);
  }
  const end = L - cursor >= MIN_SEG_KM ? L : cursor;   // si después del último corte no queda tramo, lo de ese corte va al final del paseo
  let km = 0;
  for (const r of runs) {
    if (r.at <= 0 || r.at >= end) continue;            // lo pegado a una punta se visita antes o después: no estira el paseo
    const [lat, lng] = subPath(W.path, r.at, r.at + 1e-4)[0];
    let prev = { lat, lng, island: W.island };
    for (const id of r.ids) { km += hopKm(prev, BY_ID[id]); prev = BY_ID[id]; }
    km += hopKm(prev, { lat, lng, island: W.island });
  }
  return km;
}
// De los lugares cercanos a un paseo, cuáles se visitan en el camino sin pasar el tope, en los dos sentidos: primero los más pegados al trazado
const onwayCache = new Map();
function withinDetour(W, near) {
  // la ubicación va en la clave: un lugar propio que se mueve conserva su id
  const key = `${W.id}|${near.map(s => `${s.id}@${BY_ID[s.id].lat},${BY_ID[s.id].lng}`).join(';')}`, hit = onwayCache.get(key);
  if (hit) return hit;
  const L = lenOf(W), max = Math.max(DETOUR_KM, L * DETOUR_SHARE), rev = revWalk(W);
  let kept = [];
  for (const s of near.slice().sort((a, b) => a.dist - b.dist || a.t - b.t)) {
    const cand = [...kept, s].sort((a, b) => a.t - b.t);
    if (detourKm(W, cand) <= max && detourKm(rev, cand.map(x => ({ id: x.id, t: L - x.t })).reverse()) <= max) kept = cand;
  }
  if (onwayCache.size > 2000) onwayCache.clear();
  onwayCache.set(key, kept);
  return kept;
}
// Cadena de una caminata con sus paradas: [tramo, parada, tramo, parada, tramo]
function chainFor(W, stops, nombra = true) {
  if (!stops.length) return [W.id];
  const L = lenOf(W), raw = [];
  let cursor = 0;
  for (const s of stops) {
    if (s.t - cursor >= MIN_SEG_KM) { raw.push({ seg: [cursor, s.t] }); cursor = s.t; }
    raw.push({ id: s.id });
  }
  if (L - cursor >= MIN_SEG_KM) raw.push({ seg: [cursor, L] });
  else { const last = [...raw].reverse().find(r => r.seg); if (last) last.seg[1] = L; }   // un final de menos de 150 m no se pierde: va con el último tramo
  // lo que está pegado al principio de la caminata va justo antes de ella, y lo pegado al final, justo después
  // (los otros lugares cercanos a esa punta se hacen antes o después, por el recorrido más corto: ver tidyGroup)
  const P0 = W.path[0], P1 = W.path[W.path.length - 1];
  const tidy = (rs, P, before) => tidyGroup(rs.map(r => r.id), P, before).map(id => ({ id }));
  const fs = raw.findIndex(r => r.seg);
  if (fs < 0) raw.splice(0, raw.length, ...tidy(raw, P0, true));
  else {
    const ls = raw.length - 1 - [...raw].reverse().findIndex(r => r.seg);
    if (fs > 1) raw.splice(0, fs, ...tidy(raw.slice(0, fs), P0, true));
    if (raw.length - ls > 2) raw.splice(ls + 1, raw.length - ls - 1, ...tidy(raw.slice(ls + 1), P1, false));
  }
  const segs = raw.filter(r => r.seg);
  if (!segs.length) return [...raw.map(r => r.id), W.id];
  if (segs.length === 1 && segs[0].seg[1] - segs[0].seg[0] >= 0.9 * L) return raw.map(r => (r.id ? r.id : W.id)); // paradas solo en los extremos
  let k = 0;
  return raw.map(r => (r.id ? r.id : segItem(W, ++k, segs.length, r.seg[0], r.seg[1], L, nombra).id));
}

// Bloques de un día. Cada bloque es una lista de ids que se hace seguida:
//  - caminata propia A→B: [A, caminata, B]
//  - caminata recomendada: sus tramos con las paradas que quedan en el camino (con .alt = el otro sentido)
//  - cualquier otro lugar: solo
export function makeBlocks(ids, ctx = {}) {
  const fixed = ctx.fixed || {}, after = ctx.after || {}, puntas = ctx.puntas || null;   // puntas (v58.67): lo que se visita desde una punta del paseo, sin cortarlo (ver sinIdaYVuelta)
  const used = new Set(), blocks = [];
  for (const id of ids) {
    const it = BY_ID[id];
    if (!it || !it.custom || used.has(id)) continue;
    const b = [];
    if (ids.includes(it.from) && !used.has(it.from)) { b.push(it.from); used.add(it.from); }
    b.push(id); used.add(id);
    if (ids.includes(it.to) && !used.has(it.to)) { b.push(it.to); used.add(it.to); }
    blocks.push(b);
  }
  const walks = ids.filter(id => !used.has(id) && BY_ID[id] && BY_ID[id].path && !BY_ID[id].virtual);
  if (walks.length) {
    const near = new Map(walks.map(w => [w, []]));
    for (const id of ids) {
      const it = BY_ID[id];
      if (used.has(id) || !it || !ONWAY_CATS.includes(it.cat) || fixed[id] != null) continue;   // un lugar con hora fija no se mete en una caminata
      let best = null;
      for (const w of walks) {
        const pr = projectOnPath(BY_ID[w].path, it);
        if ((after[id] || 0) !== (after[w] || 0)) continue;   // lo que ya tenías y lo que se suma después no se mezclan en una caminata
        if (islandOf(it) !== islandOf(BY_ID[w])) continue;     // Venecia: lo que está en otra isla no queda "en el camino" (hay agua en el medio)
        if (!mismoNivel(it, BY_ID[w])) continue;               // v58.61: un lugar de arriba de una subida no queda "en el camino" de un paseo de abajo (ni al revés)
        if (pr.dist <= onwayKm(BY_ID[w]) && (!best || pr.dist < best.pr.dist)) best = { w, pr };
      }
      if (best) near.get(best.w).push({ id, t: best.pr.t, dist: best.pr.dist });
    }
    for (const w of walks) {
      const W = BY_ID[w], L = lenOf(W);
      let stops = withinDetour(W, near.get(w).sort((a, b) => a.t - b.t));
      // v58.67: las mismas paradas de siempre; las de `puntas` van al principio (0) o al final (1) del trazado en vez de cortar el paseo
      if (puntas && stops.some(x => puntas.has(x.id))) stops = stops.map(x => (puntas.has(x.id) ? { ...x, t: puntas.get(x.id) ? L : 0 } : x)).sort((a, b) => a.t - b.t);
      const fwd = chainFor(W, stops, !ctx.sinNombres);
      fwd.alt = chainFor(revWalk(W), stops.map(s => ({ id: s.id, t: L - s.t })).reverse(), !ctx.sinNombres);
      blocks.push(fwd); used.add(w); stops.forEach(s => used.add(s.id));
    }
  }
  for (const id of ids) if (!used.has(id)) { blocks.push([id]); used.add(id); }
  return blocks;
}

const entryOf = b => BY_ID[b[0]];
const exitOf = b => { const l = BY_ID[b[b.length - 1]]; return l.end ? { lat: l.end.lat, lng: l.end.lng } : l; };
const MAX_SIMS = 12000;
const EXACTA_MAX = 7;   // hasta 7 bloques se prueban todos los órdenes (v58.67: el número de siempre, con nombre)

// Lugares "pegados": a menos de 250 m uno del otro (o el principio/final de una caminata y el lugar donde empieza o termina).
// Se hacen uno a continuación del otro: si entre dos pegados se mete algo que queda lejos de ambos, el orden se castiga.
// Un bloque (caminata con sus paradas, A→caminata→B) cuenta como una sola cosa: lo que está adentro ya va seguido.
const PEGADO_KM = 0.25;
const PEGADO_PEN = 60;   // minutos equivalentes por cada lugar que se mete en el medio de dos pegados
const rootOf_ = id => (BY_ID[id] && BY_ID[id].parent) || id;
export function pegadosOf(ids, blocks = []) {
  const its = [...new Set(ids)].map(id => BY_ID[id]).filter(Boolean);
  const pts = it => (it.end ? [it, { lat: it.end.lat, lng: it.end.lng, island: it.island }] : [it]);
  const dist = (a, b) => { let m = Infinity; for (const p of pts(a)) for (const q of pts(b)) m = Math.min(m, hopKm(p, q)); return m; };
  const near = new Map(its.map(a => [a.id, new Set()])), pairs = [];
  for (let i = 0; i < its.length; i++) for (let j = i + 1; j < its.length; j++) {
    if (dist(its[i], its[j]) < PEGADO_KM && mismoNivel(its[i], its[j])) { near.get(its[i].id).add(its[j].id); near.get(its[j].id).add(its[i].id); pairs.push([its[i].id, its[j].id]); }   // v58.61: pegados solo en el mismo nivel
  }
  // grupo de cada lugar: el bloque que lo contiene (si no está en ninguno, él solo)
  const groupOf = {}, members = {};
  blocks.forEach((b, gi) => { for (const v of [b, b.alt]) if (v) for (const id of v) { const r = rootOf_(id); groupOf[r] = 'g' + gi; (members['g' + gi] ||= new Set()).add(r); } });
  for (const it of its) if (!groupOf[it.id]) { groupOf[it.id] = it.id; members[it.id] = new Set([it.id]); }
  return { pairs, near, groupOf, members };
}
// Cuántos lugares se meten en el medio de dos pegados, en un orden de visita
export function pegadosCount(order, pg) {
  if (!pg.pairs.length) return 0;
  const lo = {}, hi = {}, at = [];
  order.forEach((id, i) => { const g = pg.groupOf[rootOf_(id)] || rootOf_(id); at.push(g); if (lo[g] == null) lo[g] = i; hi[g] = i; });
  let n = 0;
  for (const [a, b] of pg.pairs) {
    const ga = pg.groupOf[a], gb = pg.groupOf[b];
    if (ga === gb || lo[ga] == null || lo[gb] == null) continue;
    const [x, y, gx, gy] = hi[ga] < lo[gb] ? [a, b, ga, gb] : hi[gb] < lo[ga] ? [b, a, gb, ga] : [null, null, null, null];
    if (!x) continue;
    const seen = new Set();
    for (let i = hi[gx] + 1; i < lo[gy]; i++) {
      const g = at[i];
      if (g === gx || g === gy || seen.has(g)) continue;
      let mate = false;
      for (const m of pg.members[g]) if (pg.near.get(x).has(m) || pg.near.get(y).has(m)) { mate = true; break; }
      if (!mate) seen.add(g);
    }
    n += seen.size;
  }
  return n;
}
export const pegadosPenalty = (order, pg) => pegadosCount(order, pg) * PEGADO_PEN;

// v58.60 · PUEBLOS (definido con Franco el 28/12/2026: «primero se recorre el pueblo»; la lista está en lib/pueblos.js). En un pueblo, el día que
// tiene su paseo principal ARRANCA POR EL PASEO: antes de su primer tramo solo puede haber lugares del paseo (a 150 m o menos de su recorrido);
// lo que queda fuera del pueblo (la subida, la mina, el mirador de arriba) va después. Si el paseo, en ninguno de sus dos sentidos, puede
// arrancar así, alcanza con que su bloque (el paseo con sus paradas) vaya primero.
// No es a cualquier costo. Se compara con el mejor orden libre (el de siempre) y queda el mejor orden que arranca por el paseo SIN EMPEORAR
// NADA del horario: a ninguna hora fija (una entrada) se llega más tarde, ninguna visita termina más minutos después del cierre de su lugar, el
// día no pasa más de la hora máxima elegida ni de la del traslado (ni de la hora de terminar de un día cortado), y no termina más de
// PUEBLO_MAX_MIN minutos después (un paseo que recién se puede hacer a la tarde no corre todo el día). Se mira lugar por lugar y en minutos,
// no la cantidad de problemas: cambiar «un museo cierra 10 minutos antes» por «llegás 30 minutos tarde a tu entrada» no vale (revisión
// independiente del 28/12/2026). Si ningún orden que arranca por el paseo cumple, queda el orden libre.
// El orden libre es SIEMPRE el de la búsqueda de siempre, sin cambiarle nada (segunda ronda de la revisión): es la vara con la que se compara.
// (v58.67: cuando el repaso de sinIdaYVuelta encontró algo, la vara pasa a ser el orden libre que quedó después del repaso, que es el mejor
// orden libre que hay; y la regla se aplica igual. Ver enPuebloConRepaso.)
// El día que se cambia de ciudad (ctx.sigue: a esta jornada le sigue, el mismo día, la de otra ciudad, que empieza cuando termina esta) el
// margen de PUEBLO_MAX_MIN es 0: el pueblo no termina más tarde que con el orden libre, para no correr lo de la segunda ciudad.
// No vale en el Modo Viaje cuando se recalcula desde donde estás (ctx.startPos): ahí manda llegar bien a lo que falta. ctx.sinPueblo apaga la
// regla (lo usan las pruebas para comparar con el orden libre; la pantalla no lo pasa). En una ciudad que no es un pueblo, o si el día no tiene
// el paseo (la persona lo sacó), nada de esto corre y el orden es exactamente el de antes.
const PUEBLO_MAX_MIN = 45;
const MIN_EPS = 1e-6;   // minutos: solo para no confundir un redondeo con llegar más tarde
// Lo que el día simulado `s` tiene fuera de horario, en minutos: por lugar, cuánto se llega tarde a su hora fija y cuánto termina la visita
// después del cierre; y cuánto pasa el día de «Hasta las…», de la hora del traslado y de la hora de terminar de un día cortado.
function fueraDeHora(s) {
  const tarde = new Map(), cierre = new Map();
  for (const x of s.steps) {
    const k = x.it.parent || x.id;
    if (x.late) tarde.set(k, Math.max(tarde.get(k) || 0, x.arrive - x.fixed));
    if (x.lateClose) cierre.set(k, Math.max(cierre.get(k) || 0, x.end - x.close));
  }
  return { tarde, cierre, limite: s.overLimit || 0, traslado: s.overTransfer || 0, corte: s.cut ? Math.max(0, s.end - s.cut.e) : 0 };
}
// ¿El día `a` empeora algo del horario respecto de `B` = fueraDeHora(b), o termina más de `margen` minutos después que `b`?
function empeoraElDia(a, b, B, margen) {
  if (a.end > b.end + margen + MIN_EPS) return true;
  const A = fueraDeHora(a);
  if (A.limite > B.limite + MIN_EPS || A.traslado > B.traslado + MIN_EPS || A.corte > B.corte + MIN_EPS) return true;
  for (const [k, v] of A.tarde) if (v > (B.tarde.get(k) || 0) + MIN_EPS) return true;
  for (const [k, v] of A.cierre) if (v > (B.cierre.get(k) || 0) + MIN_EPS) return true;
  return false;
}
// ¿Esta variante del bloque del paseo (uno de sus dos sentidos) arranca por el paseo? Lo que va antes de su primer tramo tiene que ser del paseo.
function arrancaPorElPaseo(v, P) {
  const W = BY_ID[P], linea = W.traza || W.path, k = v.findIndex(id => rootOf_(id) === P);
  for (let i = 0; i < k; i++) if (projectOnPath(linea, BY_ID[v[i]]).dist > CERCA_PUEBLO_KM) return false;
  return k >= 0;
}

// v58.67 · SIN IDA Y VUELTA POR LA MISMA CALLE (regla 7 del diseño de paseos; pedida por Franco el 30/12/2026).
// Un lugar que queda cerca del medio de un paseo se visitaba SIEMPRE cortando el paseo en el punto más cercano: se salía, se iba hasta el lugar
// y se volvía por el mismo camino al mismo punto para seguir. Caso medido (Madrid, Gran Vía con el Thyssen): se bajaba al museo (394 m), se
// volvía (394 m) para terminar el paseo en Cibeles, y de ahí se caminaba al Prado pasando de nuevo por la zona del museo.
// Ahora, antes de cortar un paseo se compara con visitar ese lugar DESDE UNA PUNTA: antes de empezar el paseo o después de terminarlo, junto
// con lo que ya estaba pegado a esa punta (y en el orden más corto: tidyGroup). Cómo:
//   1. Se busca el orden de siempre (ordenDe). Si ningún paseo quedó cortado por un desvío de verdad, ese es el resultado: nada cambia.
//   2. Por cada lugar que corta un paseo y queda a PUNTA_MIN_KM o más de su trazado (un desvío de ida y vuelta; lo que está sobre el paseo no
//      se toca), del más alejado al más cercano y hasta MAX_PUNTAS por día: se busca de nuevo el orden del día entero con ese lugar en una
//      punta y en la otra (ctx.puntas), con la misma búsqueda y la misma cuenta de siempre. Así cuenta hacia dónde sigue el día.
//   3. Queda la variante si el día no cuesta más que PARECIDO_MIN minutos de más («si dan parecido, gana el camino que no repite calle»), no
//      empeora nada del horario (la misma vara que en los pueblos: empeoraElDia) y no termina más de PARECIDO_MIN minutos después. De las
//      dos puntas, la que menos cuesta. El día que se cambia de ciudad (ctx.sigue) no puede terminar NI UN MINUTO después: lo que sigue (la
//      otra ciudad) empieza cuando termina este.
//   4. En un pueblo, la regla de los pueblos se aplica al final, con el orden libre que quedó como vara (enPuebloConRepaso).
// Gana, entonces, lo que menos cuesta en la cuenta del armado (minutos de traslado, esperas y problemas de horario), no la distancia sola.
// Las paradas del paseo son las mismas de siempre: solo cambia si una se visita cortándolo o desde una punta.
// ctx.sinPuntas apaga el repaso (lo usan las pruebas para comparar con el orden de antes; la pantalla no lo pasa).
const PUNTA_MIN_KM = 0.1, PARECIDO_MIN = 1, MAX_PUNTAS = 3;
// Los lugares que cortan un paseo en este orden (quedan entre dos tramos del mismo paseo) y a qué distancia están de su trazado
function cortesDe(order) {
  const lim = new Map();   // paseo → [primer tramo, último tramo]
  order.forEach((id, i) => { const it = BY_ID[id]; if (it && it.virtual && it.path && id.includes('#')) { const l = lim.get(it.parent); if (l) l[1] = i; else lim.set(it.parent, [i, i]); } });
  const out = [];
  for (const [w, [a, b]] of lim) {
    const W = BY_ID[w]; if (!W || !W.path) continue;
    for (let i = a + 1; i < b; i++) {
      const it = BY_ID[order[i]]; if (!it || it.path) continue;
      const pr = projectOnPath(W.path, it);
      out.push({ id: order[i], w, dist: pr.dist, cerca: pr.t <= lenOf(W) / 2 ? 0 : 1 });   // cerca: su punta más cercana (0 = donde empieza el trazado, 1 = donde termina)
    }
  }
  return out.filter(c => c.dist >= PUNTA_MIN_KM).sort((x, y) => y.dist - x.dist);
}
// Cuántas búsquedas de más puede hacer el repaso en este día. Cada variante es otra búsqueda del orden, tan larga como la de siempre: se
// permiten las que entren en PUNTAS_SIMS simulaciones (lo que cuesta la búsqueda exacta más larga que ya había), y siempre una. Así, en un día
// de 7 bloques (5.040 órdenes por cada sentido del paseo) se prueba una sola variante —el lugar más alejado desde su punta más cercana—; en
// un día más chico entran todas (hasta MAX_PUNTAS lugares × 2 puntas). No depende del reloj.
// Lo que cuesta, medido (31/12/2026): el tope es de simulaciones, NO «el doble de cada día». En los 63 días que armó el asistente en 18 viajes,
// ordenarlos todos pasó de 76 a 86 ms (el paseo junta sus paradas en un solo bloque, así que esos días tienen pocos bloques). Los peores días
// buscados a propósito por la revisión independiente —un paseo cortado y otros 5 o 6 bloques sueltos— pasaron de 82 a 403 ms (6 bloques, 7
// búsquedas) y de 287 a 660 ms (7 bloques, 2 búsquedas): ningún día cuesta más que unas dos búsquedas de las más largas que ya había.
const PUNTAS_SIMS = 12000;
function busquedasDeMas(blocks) {
  if (blocks.length > EXACTA_MAX) return 2 * MAX_PUNTAS;   // con más bloques la búsqueda es la del vecino más cercano, que es corta
  let fact = 1; for (let i = 2; i <= blocks.length; i++) fact *= i;
  const alts = blocks.filter(b => b.alt).length;
  let m = 0; while (m < alts && fact * 2 ** (m + 1) <= MAX_SIMS) m++;
  return Math.max(1, Math.min(2 * MAX_PUNTAS, Math.floor(PUNTAS_SIMS / (fact * 2 ** m))));
}
// El repaso: parte del orden libre de la búsqueda de siempre (info) y devuelve el orden libre que queda. `vistas` junta lo que encontró cada
// búsqueda que se hizo (la de siempre y las variantes), para que en un pueblo compitan también los órdenes que arrancan por el paseo.
function sinIdaYVuelta(ids, ctx, info, vistas) {
  const cand = cortesDe(info.libre).slice(0, MAX_PUNTAS);
  if (!cand.length) return info.libre;
  let quedan = busquedasDeMas(info.blocks);
  const ctxB = { ...ctx, sinEst: true }, cache = new Map();
  const medir = inf => { const o = inf.libre, sim = simulate(o, ctxB, cache); return { o, sim, c: sim.cost + pegadosPenalty(o, pegadosOf(ids, inf.blocks)) }; };
  const cero = medir(info), B0 = fueraDeHora(cero.sim);
  let mejor = cero;
  const puntas = new Map(ctx.puntas || []);
  const margen = ctx.sigue ? 0 : PARECIDO_MIN;   // cuánto más tarde puede terminar el día (el día que se cambia de ciudad, nada)
  const vale = v => v.c <= mejor.c + PARECIDO_MIN && v.c <= cero.c + PARECIDO_MIN
    && !empeoraElDia(v.sim, cero.sim, B0, margen) && !empeoraElDia(v.sim, mejor.sim, fueraDeHora(mejor.sim), margen);
  for (const c of cand) {
    if (quedan <= 0) break;
    if (!cortesDe(mejor.o).some(x => x.id === c.id)) continue;   // con lo ya aceptado dejó de cortar el paseo
    let elegida = null, punta = 0;
    for (const p of [c.cerca, 1 - c.cerca]) {
      if (quedan-- <= 0) break;
      const inf = {};
      ordenDe(ids, { ...ctx, puntas: new Map([...puntas, [c.id, p]]) }, inf, true);
      vistas.push(inf);
      const v = medir(inf);
      if (vale(v) && (!elegida || v.c < elegida.c - 1e-9)) { elegida = v; punta = p; }
    }
    if (elegida) { mejor = elegida; puntas.set(c.id, punta); }
  }
  return mejor.o;
}
// Los tramos de un paseo partido se llaman «tramo k de n» según el orden que quedó (el nombre y «first» se escriben al armar cada variante:
// sin esto podían quedar los de una variante que se probó y no se eligió).
function rotular(order) {
  const por = new Map();
  for (const id of order) { const it = BY_ID[id]; if (it && it.virtual && it.path && id.includes('#')) { const l = por.get(it.parent); if (l) l.push(it); else por.set(it.parent, [it]); } }
  for (const its of por.values()) its.forEach((it, i) => { it.first = i === 0; it.name = `${(BY_ID[it.parent] || it).name} (tramo ${i + 1} de ${its.length}${it.rev ? ', en sentido inverso' : ''})`; });
  return order;
}
// v58.60 · PUEBLOS: el orden libre o uno que arranca por el paseo (ver arriba cuándo queda cada uno): el de menor costo de los que arrancan por
// el paseo y no empeoran nada; si no hay, el de menor costo de los que llevan su bloque primero y no empeoran nada; si tampoco, el libre.
// primero: { 1: [...], 2: [...] }, cada uno { o: el orden, c: su costo }.
function elegirEnPueblo(libre, primero, ctx, cache = new Map()) {
  const ctxB = { ...ctx, sinEst: true }, b = simulate(libre, ctxB, cache), B = fueraDeHora(b), margen = ctx.sigue ? 0 : PUEBLO_MAX_MIN;
  for (const nv of [2, 1]) {
    for (const { o } of primero[nv].sort((x, y) => x.c - y.c)) if (!empeoraElDia(simulate(o, ctxB, cache), b, B, margen)) return o;
  }
  return libre;
}
// v58.67 · Un pueblo, después del repaso de sinIdaYVuelta. Se aplica la regla de los pueblos tal cual (elegirEnPueblo), con dos cosas nuevas:
// la vara es el orden libre que quedó después del repaso (el mejor orden libre que hay), y compiten los órdenes que arrancan por el paseo de
// todas las búsquedas que se hicieron. Consecuencia (medida el 31/12/2026, con las dos revisiones independientes): como el orden libre ahora
// puede ser bastante más corto, hay días de pueblo en los que arrancar por el paseo pasa a terminar más de PUEBLO_MAX_MIN minutos después, o
// a dejar más minutos fuera de horario, y el día deja de arrancar por él. En días armados por la app no pasó (156 días en 6 pueblos). En
// días armados a mano al azar pasa casi solo en Alberobello (51 de 400: el Museo Casa Pezzolla hace esperar; por el paseo el día terminaba
// 19:17 y ahora 17:31) y alguna vez en Rothenburg (dos museos que abren a la tarde: 16:40 contra 15:20). Es la regla, no una excepción:
// «no es a cualquier costo».
// Lo que el repaso NO hace es cambiar el orden de siempre (`base`) por uno que cueste más de PARECIDO_MIN minutos de más, empeore algo del
// horario o termine más tarde (más de PARECIDO_MIN; nada si ese día se cambia de ciudad) mientras `base` siga valiendo: si `base` arrancaba
// por el paseo y sigue cumpliendo la regla contra el orden libre que quedó, queda `base`. Si `base` era el orden libre, vale el libre
// repasado. Y si `base` ya no cumple la regla, queda lo elegido con la vara nueva (`final`), que termina antes o cumple mejor los horarios
// aunque en la cuenta del armado pueda costar más (visto en 18 de 60.620 días de pueblo al azar).
function enPuebloConRepaso(ids, ctx, info, base, libre, vistas) {
  const ctxB = { ...ctx, sinEst: true }, cache = new Map();
  const final = elegirEnPueblo(libre, { 1: vistas.flatMap(v => v.primero[1]), 2: vistas.flatMap(v => v.primero[2]) }, ctx, cache);
  if (final === base) return final;
  const pg = pegadosOf(ids, info.blocks), costo = (o, sim) => sim.cost + pegadosPenalty(o, pg);
  const sF = simulate(final, ctxB, cache), sB = simulate(base, ctxB, cache);
  if (costo(final, sF) <= costo(base, sB) + PARECIDO_MIN && !empeoraElDia(sF, sB, fueraDeHora(sB), ctx.sigue ? 0 : PARECIDO_MIN)) return final;
  if (![2, 1].some(nv => info.primero[nv].some(x => x.o === base))) return libre;   // el orden de siempre era el libre: vale el libre repasado
  const sL = simulate(libre, ctxB, cache);
  return empeoraElDia(sB, sL, fueraDeHora(sL), ctx.sigue ? 0 : PUEBLO_MAX_MIN) ? final : base;
}
export function orderDay(ids, ctx) {
  const info = {}, base = ordenDe(ids, ctx, info);
  if (ctx.sinPuntas) return rotular(base);
  const vistas = [info], libre = sinIdaYVuelta(ids, ctx, info, vistas);
  if (vistas.length === 1) return rotular(base);   // ningún paseo cortado por un desvío: el orden de siempre
  if (info.iP < 0) return rotular(libre);
  return rotular(enPuebloConRepaso(ids, ctx, info, base, libre, vistas));
}
// La búsqueda del orden de un día (la de siempre). info (opcional) recibe lo que encontró: los bloques, el orden libre (el de menor costo, sin
// la regla de los pueblos) y, en un pueblo, el bloque de su paseo (iP) y los órdenes que arrancan por él (primero).
// soloLibre: devuelve el orden libre sin elegir entre los que arrancan por el paseo (lo usa el repaso de sinIdaYVuelta, que elige al final).
function ordenDe(ids, ctx, info = {}, soloLibre = false) {
  const blocks = makeBlocks(ids, ctx);
  info.blocks = blocks; info.iP = -1; info.libre = []; info.primero = { 1: [], 2: [] };
  if (ctx.cuenta) ctx.cuenta.n++;   // (pruebas) cuántas búsquedas hizo orderDay
  if (!blocks.length) return [];
  const cache = new Map();
  const pg = pegadosOf(ids, blocks);
  const ctxB = { ...ctx, sinEst: true };   // v58.58: al buscar el orden no se anotan las estaciones (no cambian el armado; se anotan después, con el orden elegido)
  const cost = o => simulate(o, ctxB, cache).cost + pegadosPenalty(o, pg);
  // v58.60 · PUEBLOS: iP = el bloque del paseo principal del pueblo (-1 si esta ciudad no es un pueblo o el día no lo tiene: entonces no cambia nada).
  // Los órdenes que arrancan por ese bloque se guardan por nivel (2 = arranca por el paseo; 1 = el bloque va primero), para elegir al final.
  const P = ctx.sinPueblo || ctx.startPos ? null : paseoDePueblo(ctx.city), iP = P && BY_ID[P] ? blocks.findIndex(b => b.some(id => rootOf_(id) === P)) : -1;
  info.iP = iP;
  const withAlt = blocks.map((b, i) => (b.alt ? i : -1)).filter(i => i >= 0);
  if (blocks.length === 1 && !withAlt.length) return (info.libre = blocks[0].slice());
  const nivelDe = iP < 0 ? null : new Map([blocks[iP], blocks[iP].alt].filter(Boolean).map(v => [v, arrancaPorElPaseo(v, P) ? 2 : 1]));
  const primero = info.primero;   // { o: el orden, c: su costo }
  // El orden libre o uno que arranca por el paseo (elegirEnPueblo, más arriba)
  const elegir = libre => (soloLibre ? libre : elegirEnPueblo(libre, primero, ctx, cache));
  if (blocks.length <= EXACTA_MAX) {
    let fact = 1; for (let i = 2; i <= blocks.length; i++) fact *= i;
    let m = 0; while (m < withAlt.length && fact * 2 ** (m + 1) <= MAX_SIMS) m++;
    let best = null, bc = Infinity;
    for (let mask = 0; mask < 2 ** m; mask++) {
      const bl = blocks.map((b, i) => { const k = withAlt.indexOf(i); return k >= 0 && k < m && (mask >> k) & 1 ? b.alt : b; });
      const nv = iP < 0 ? 0 : nivelDe.get(bl[iP]);
      permute(bl.length, perm => {
        const o = perm.flatMap(i => bl[i]); const c = cost(o); if (c < bc) { bc = c; best = o; }
        if (nv && perm[0] === iP) primero[nv].push({ o, c });
      });
    }
    info.libre = best;
    if (iP < 0) return best;
    // El otro sentido del paseo del pueblo, si la búsqueda de arriba no llegó a probarlo (con 7 bloques solo se prueban los dos sentidos del
    // primer paseo de la lista: MAX_SIMS). Solo los órdenes que arrancan por él, y no compiten por ser el orden libre.
    if (blocks[iP].alt && withAlt.indexOf(iP) >= m) {
      const alt = blocks[iP].alt, nv = nivelDe.get(alt), otros = blocks.map((_, i) => i).filter(i => i !== iP);
      for (let mask = 0; mask < 2 ** m; mask++) {
        const bl = blocks.map((b, i) => { const k = withAlt.indexOf(i); return k >= 0 && k < m && (mask >> k) & 1 ? b.alt : b; });
        permute(otros.length, perm => { const o = [...alt, ...perm.flatMap(i => bl[otros[i]])]; primero[nv].push({ o, c: cost(o) }); });
      }
    }
    return elegir(best);
  }
  // muchos bloques: vecino más cercano (eligiendo el sentido de cada caminata) + mejoras.
  // `fijo` (v58.60): una variante de un bloque que va primera y no se mueve; sin `fijo` es la búsqueda de siempre.
  const buscar = fijo => {
    const left = blocks.filter(b => !fijo || (b !== fijo && b.alt !== fijo)), ord = fijo ? [fijo] : [], i0 = fijo ? 1 : 0;
    let pos = fijo ? exitOf(fijo) : (ctx.startPos || ctx.hotel || entryOf(left[0]));
    while (left.length) {
      let bi = 0, bv = null, bd = Infinity;
      left.forEach((b, i) => [b, b.alt].filter(Boolean).forEach(v => { const d = distKm(pos, entryOf(v)); if (d < bd) { bd = d; bi = i; bv = v; } }));
      left.splice(bi, 1); ord.push(bv); pos = exitOf(bv);
    }
    let best = ord, bc = cost(ord.flat()), improved = true, guard = 0;
    while (improved && guard++ < 30) {
      improved = false;
      for (let i = i0; i < best.length; i++) for (let j = i0; j < best.length; j++) {   // mover un bloque a otra posición
        if (i === j) continue;
        const cand = best.slice(); const [b] = cand.splice(i, 1); cand.splice(j, 0, b);
        const c = cost(cand.flat());
        if (c < bc - 0.01) { best = cand; bc = c; improved = true; }
      }
      for (let i = i0; i < best.length; i++) {                                          // cambiar el sentido de una caminata
        const o = blocks.find(b => b === best[i] || b.alt === best[i]);
        const other = o && (best[i] === o ? o.alt : o);
        if (!other) continue;
        const cand = best.slice(); cand[i] = other;
        const c = cost(cand.flat());
        if (c < bc - 0.01) { best = cand; bc = c; improved = true; }
      }
    }
    return { o: best.flat(), c: bc };
  };
  const libre = info.libre = buscar(null).o;
  if (iP < 0) return libre;
  for (const [v, nv] of nivelDe) primero[nv].push(buscar(v));
  return elegir(libre);
}

// Largo aproximado (km, en línea recta) del recorrido de un día. Es rápido: lo usa el armado automático
// para repartir los lugares entre días sin que dos días pasen por la misma zona.
// Recorrido aproximado de un día (línea recta): { km, order } con el orden de visita (cada bloque es una lista de ids).
export function quickRoute(ids, hotel) {
  const blocks = makeBlocks(ids, { fixed: {}, sinNombres: true });   // solo se cuentan km: no les cambia el nombre a los tramos que ya existen (ver segItem)
  if (blocks.length < 2 && !hotel) return { km: 0, order: blocks.map(b => b.slice ? b.slice() : b) };
  const exitPt = b => { const l = BY_ID[b[b.length - 1]]; return l.end ? { lat: l.end.lat, lng: l.end.lng, island: l.island } : l; };
  const inner = b => { let d = 0; for (let i = 1; i < b.length; i++) d += hopKm(exitPt([b[i - 1]]), BY_ID[b[i]]); return d; };
  const conn = (order) => {
    let d = 0, pos = hotel || null;
    for (const b of order) { d += inner(b); if (pos) d += hopKm(pos, entryOf(b)); pos = exitPt(b); }
    if (hotel && order.length) d += hopKm(pos, hotel);
    return d;
  };
  const left = blocks.slice(), ord = [];
  let pos = hotel || entryOf(left[0]);
  while (left.length) {
    let bi = 0, bv = null, bd = Infinity;
    left.forEach((b, i) => [b, b.alt].filter(Boolean).forEach(v => { const d = hopKm(pos, entryOf(v)); if (d < bd) { bd = d; bi = i; bv = v; } }));
    left.splice(bi, 1); ord.push(bv); pos = exitPt(bv);
  }
  let best = ord, bc = conn(ord), improved = true, guard = 0;
  while (improved && guard++ < 20) {
    improved = false;
    for (let i = 0; i < best.length; i++) for (let j = 0; j < best.length; j++) {
      if (i === j) continue;
      const cand = best.slice(); const [b] = cand.splice(i, 1); cand.splice(j, 0, b);
      const c = conn(cand);
      if (c < bc - 0.005) { best = cand; bc = c; improved = true; }
    }
  }
  return { km: bc, order: best };
}
export function quickRouteKm(ids, hotel) { return quickRoute(ids, hotel).km; }

const memo = new Map();
// Lo que el orden de un día mira de cada lugar (ubicación, horario, duración, días de cierre…). Va en la clave de la memoria: un lugar propio que se edita
// conserva su id pero cambia el mejor orden, y con solo los ids la memoria devolvía el orden de antes (v58.5).
const placeSig = id => {
  const it = BY_ID[id];
  return !it ? '-' : [it.lat, it.lng, it.end ? it.end.lat + '/' + it.end.lng : '', it.open, it.close, it.visit, it.cat === 'paseo' ? it.km : '', it.closed ? it.closed.join('') : '', it.months ? it.months.join('.') : '', it.meal ? 1 : 0].join(',');
};
export function planDay(ids, ctx) {
  const cerradas = ctx.fecha ? cerradasEl(ctx.city, ctx.fecha) : '';
  const key = ids.join(',') + '|' + ids.map(placeSig).join(';') + '|' + JSON.stringify(ctx.fixed) + '|' + JSON.stringify(ctx.outside) + '|' + JSON.stringify(ctx.after || {}) + '|T' + Object.keys(ctx.tour || {}).sort().join(',') + '|' + (ctx.hotel ? ctx.hotel.lat + ',' + ctx.hotel.lng : '') + (ctx.startPos ? '@' + ctx.startPos.lat.toFixed(4) + ',' + ctx.startPos.lng.toFixed(4) + (ctx.startPos.de ? '^' + ctx.startPos.de : '') : '') +
    '|' + ctx.profile.fitness + ctx.profile.priority + moveMode(ctx.profile) + '|' + ctx.wd + ctx.month + '|' + (ctx.startMin || 0) + '|F' + (ctx.dayFrom == null ? '' : ctx.dayFrom) + '|' + (ctx.endMax == null ? '' : ctx.endMax) + '|L' + (ctx.limitMax == null ? '' : ctx.limitMax) + '|' + JSON.stringify(ctx.cut || null) + '|' + (ctx.city || '') + (ctx.sinPueblo ? '|sinP' : '') + (ctx.sinPuntas ? '|sinPu' : '') + (ctx.sigue ? '|sig' : '') + '|' + getVersion()
    + (cerradas ? '|sc' + cerradas : '');   // v58.61: las subidas que no funcionan ese día cambian el mejor orden (en las demás ciudades no agrega nada)
  if (memo.has(key)) return rotular(memo.get(key));
  // Lo que el usuario elige a mano para un tramo («Ir a pie» / «Usar transporte público») cambia ese tramo, no el orden del día:
  // si entrara en el cálculo, el plan se reordenaba para esquivar justo el tramo que acababa de elegir (v58.1).
  // Con las pausas entre lugares pasa lo mismo (v58.52): la pausa corre las horas de lo que sigue, no reordena el día. Si entrara en el
  // cálculo, el armado daba vuelta el día para dejar la pausa en el último lugar, donde no cuenta. Por eso tampoco está en la clave.
  const aMano = (ctx.prefs && Object.keys(ctx.prefs).length) || (ctx.pause && Object.keys(ctx.pause).length);
  const r = orderDay(ids, aMano ? { ...ctx, prefs: {}, pause: {} } : ctx);
  if (memo.size > 400) memo.clear();
  memo.set(key, r);
  return r;
}
