// =====================================================================
// TRASLADOS ENTRE CIUDADES
// Se cargan a mano entre una ciudad y la siguiente: tipo, hora de salida, día y hora de llegada, referencia y nota.
// Se guardan en S.transfers con la clave 'idTramoA>idTramoB' (así siguen siendo "ese traslado" aunque cambien las fechas).
//   { type, depT, arrDate, arrT, ref, note }   → traslado cargado
//   { skip: true }                              → la persona prefirió omitirlo. v58.13: si las dos ciudades comparten un día, ese día no se arma solo;
//                                                  si cada ciudad tiene sus propios días, se arman completos (como si se viajara de noche)
// La salida es siempre el último día del primer tramo; la llegada, ese mismo día o hasta el primer día del tramo siguiente.
// El armado: no se asigna nada desde un rato antes de la salida ni hasta un rato después de la llegada. Cuánto, depende del medio (bufOf).
// =====================================================================
import { S } from './state.js';
import { journeys, fmtRangeLong } from './trip.js';
import { hm, fmt } from './utils.js';
import { tzOf, instantOf } from './tz.js';

export const KINDS = [['tren', 'Tren', 'train-front'], ['avion', 'Avión', 'plane'], ['bus', 'Autobús', 'bus'], ['auto', 'Auto', 'car'], ['barco', 'Barco', 'ship'], ['otro', 'Otro', 'route']];
export const kindOf = k => KINDS.find(x => x[0] === k) || KINDS[KINDS.length - 1];
// v58.64 · Márgenes según el medio (decisión de Franco del 29/12/2026): [minutos antes de la salida, minutos después de la llegada] en los que no se arma nada.
// Hasta la v58.63 eran 3 h y 2 h para todos, pensados para un vuelo: a quien viaja en tren o en auto le sacaban media jornada.
//   avión: llegar al aeropuerto y despachar; al llegar, salir y entrar a la ciudad · barco: embarque con tiempo, puerto cerca
//   tren y autobús: la estación está en la ciudad · auto: cargar y salir · otro (o un medio que no se conoce): el más largo, el de antes
export const BUFS = { avion: [180, 120], barco: [120, 60], tren: [60, 60], bus: [60, 60], auto: [30, 30], otro: [180, 120] };
export const bufOf = type => { const b = BUFS[kindOf(type)[0]] || BUFS.otro; return { before: b[0], after: b[1] }; };
const TIME = /^\d{1,2}:\d{2}$/;

// Pares de tramos seguidos: de uno a otro hay un traslado
export function pairs() {
  journeys();                                   // ordena los tramos por fecha
  const L = S.trip.legs || [], out = [];
  for (let i = 0; i < L.length - 1; i++) out.push({ key: L[i].id + '>' + L[i + 1].id, from: L[i], to: L[i + 1], i });
  return out;
}
export const pairByKey = key => pairs().find(p => p.key === key) || null;
export const recOf = key => (S.transfers && S.transfers[key]) || null;
export function setTransfer(key, v) {
  S.transfers = S.transfers || {};
  if (v) S.transfers[key] = v; else delete S.transfers[key];
}
// Fechas en las que puede llegar: del día de la salida hasta el primer día del tramo siguiente
export const arrDates = p => p.to.start > p.from.end ? [p.from.end, p.to.start] : [p.from.end];
export function arrDateOf(p, t) {
  const opts = arrDates(p);
  return t && t.arrDate && t.arrDate >= opts[0] && t.arrDate <= opts[opts.length - 1] ? t.arrDate : opts[opts.length - 1];
}
// v58.13: el día de llegada que se propone. El mismo día, salvo que la llegada sea a una hora anterior (o igual) a la salida: entonces el
// siguiente (tren nocturno). Se comparan instantes, porque cada hora es de su ciudad (Madrid 19:00 → Lisboa 18:20 llega el mismo día).
export function autoArrDate(p, depT, arrT) {
  const opts = arrDates(p);
  if (opts.length < 2 || !TIME.test(depT || '') || !TIME.test(arrT || '')) return opts[0];
  return instantOf(opts[0], hm(arrT), tzOf(p.to.city)) > instantOf(p.from.end, hm(depT), tzOf(p.from.city)) ? opts[0] : opts[1];
}
export const hasData = t => !!(t && !t.skip && TIME.test(t.depT || '') && TIME.test(t.arrT || ''));
export function errorOf(p, t) {
  if (!hasData(t)) return 'Falta la hora de salida o la de llegada.';
  // la salida es hora de la ciudad de origen y la llegada hora de la de destino: se comparan como instantes (Madrid 19:00 → Lisboa 18:20 es un viaje de 20 minutos)
  const dep = instantOf(p.from.end, hm(t.depT), tzOf(p.from.city)), arr = instantOf(arrDateOf(p, t), hm(t.arrT), tzOf(p.to.city));
  return arr <= dep ? 'La llegada tiene que ser después de la salida.' : null;
}
// 'ok': cargado y válido · 'skip': omitido · 'none': todavía sin cargar
export function statusOf(p) {
  const t = recOf(p.key);
  return t && t.skip ? 'skip' : hasData(t) && !errorOf(p, t) ? 'ok' : 'none';
}

// Los traslados cargados, con fechas y minutos: { p, t, dep, depM, arr, arrM }
export function active() {
  return pairs().map(p => ({ p, t: recOf(p.key) })).filter(x => statusOf(x.p) === 'ok')
    .map(x => ({ ...x, dep: x.p.from.end, depM: hm(x.t.depT), arr: arrDateOf(x.p, x.t), arrM: hm(x.t.arrT) }));
}
// Lo que pide el traslado a una jornada k: hasta qué hora se arma (salida − el margen de su medio) y desde cuál (llegada + el margen de su medio)
export function windowOf(k) {
  const w = { from: 0, until: Infinity, out: null, in: null };
  const j = journeys()[k];
  if (!j) return w;
  for (const x of active()) {
    const b = bufOf(x.t.type);
    if (x.p.from.id === j.legId && x.dep === j.date) { w.until = Math.min(w.until, x.depM - b.before); w.out = x; }
    if (x.p.to.id === j.legId && x.arr === j.date) { w.from = Math.max(w.from, x.arrM + b.after); w.in = x; }
  }
  return w;
}
// Minutos de un día en los que se está viajando (no se puede fijar ahí una visita con hora)
export function busyOn(date) {
  const out = [];
  for (const x of active()) {
    if (x.dep > date || x.arr < date) continue;
    out.push({ a: x.dep === date ? x.depM : 0, b: x.arr === date ? x.arrM : 24 * 60, x });
  }
  return out;
}
// ¿Una visita de f a to (minutos) ese día pisa un traslado? Los márgenes de antes y después sí se pueden usar.
export const clashOn = (date, f, to) => busyOn(date).find(b => f < b.b && b.a < to) || null;

// ¿Las dos ciudades del traslado comparten un día (el último de una es el primero de la otra)?
export const sharedDay = p => p.from.end === p.to.start;
// Jornadas (k) que no se arman solas porque se omitió el traslado. v58.13: solo pasa si las dos ciudades comparten ese día (las dos jornadas
// de esa fecha); con cada ciudad en sus propios días, omitir el traslado no deja ningún día sin armar.
export function skippedDays() {
  const ks = new Set();
  for (const p of pairs()) {
    if (statusOf(p) !== 'skip' || !sharedDay(p)) continue;
    journeys().forEach(j => { if ((j.legId === p.from.id && j.date === p.from.end) || (j.legId === p.to.id && j.date === p.to.start)) ks.add(j.k); });
  }
  return ks;
}
// Traslados sin cargar ni omitir que tocan alguno de los días que se van a armar (chosen: Set de jornadas)
export function missingFor(chosen) {
  return pairs().filter(p => statusOf(p) === 'none' && journeys().some(j => chosen.has(j.k) && ((j.legId === p.from.id && j.date === p.from.end) || (j.legId === p.to.id && j.date === p.to.start))));
}
export const lineOf = x => `${kindOf(x.t.type)[1]} ${fmt(x.depM)} → ${fmt(x.arrM)}`;

// ---- v58.63 · Traslado a pantalla completa (pedido de Franco del 29/12/2026): lo que la pantalla dice del traslado ----
// Cuánto dura el viaje, en minutos. Cada hora es la de su ciudad (París 10:00 → Londres 11:30 son 2 h 30, no 1 h 30), así que se restan instantes.
// null si falta una hora o si la llegada no es después de la salida: ahí la pantalla muestra el error de errorOf, nunca una duración inventada.
export function durOf(p, t) {
  if (!p || !hasData(t) || errorOf(p, t)) return null;
  const dep = instantOf(p.from.end, hm(t.depT), tzOf(p.from.city)), arr = instantOf(arrDateOf(p, t), hm(t.arrT), tzOf(p.to.city));
  return Math.round((arr - dep) / 60000);
}
// ¿Las dos ciudades tienen horas distintas el día de la salida? Entonces la pantalla aclara que cada hora es la de su ciudad (si no, «10:00 → 11:30 = 2 h 30» parece un error).
export const tzDiffer = p => instantOf(p.from.end, 720, tzOf(p.from.city)) !== instantOf(p.from.end, 720, tzOf(p.to.city));
// Qué pasa si se omite (v58.13): con las dos ciudades el mismo día, ese día no se arma; con cada una en sus días, se arman completos.
export const skipNote = p => (sharedDay(p) ? `Si lo omitís, el ${fmtRangeLong({ start: p.from.end, end: p.from.end })} queda sin armar.` : 'Si lo omitís, no se reserva tiempo para viajar.');
// El lugar del traslado dentro del viaje, por fechas: «Traslado 1 de 2». Cuenta todos los del viaje (no solo los que faltan cargar); con uno solo no se numera.
export const orderOf = p => { const all = pairs(); return { n: all.findIndex(x => x.key === p.key) + 1, of: all.length }; };
export const orderTxt = p => { const o = orderOf(p); return o.of > 1 && o.n > 0 ? `Traslado ${o.n} de ${o.of}` : ''; };
