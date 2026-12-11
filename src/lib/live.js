// =====================================================================
// MODO VIAJE: «hoy» (real o simulado), visitas hechas o salteadas, y la próxima reserva.
// Lo que se marca se guarda por viaje en S.live, con la clave 'idTramo:númeroDeDía|idLugar' (así sigue siendo el mismo día aunque cambien las fechas).
//   marks: { clave: 'done' | 'skip' }   ended: { 'idTramo:número': true }   order/eta: el recorrido recalculado de lo que queda del día
//   sim: { min, at } → «hoy es el Día 1»: el reloj arranca en la hora elegida y sigue corriendo
// =====================================================================
import { S } from './state.js';
import { journeys, isoOf, cutKey, daysBetween } from './trip.js';
import { fmt } from './utils.js';
import { tzOf, partsAt, instantOf } from './tz.js';

export const live = () => (S.live = S.live || { sim: null, marks: {}, ended: {}, order: {}, eta: {}, last: {} });
// «Hoy» en el lugar donde estás. La hora de las reservas es hora de la ciudad, así que «hoy» y «ahora» se miran en la zona horaria del tramo del viaje
// que corresponde (desde Uruguay, a las 22:00 del 18 ya es el 19 en París). Fuera de las fechas del viaje se usa la hora del dispositivo.
// ms es el instante absoluto: con él se miden las diferencias contra cualquier ciudad.
export function nowInfo() {
  const L = live();
  if (L.sim) {
    const j0 = journeys()[0], date = j0 ? j0.date : isoOf(new Date()), tz = j0 ? tzOf(j0.city) : null;
    const min = Math.min(24 * 60 - 1, Math.round(L.sim.min + (Date.now() - L.sim.at) / 60000));
    return { date, min, sim: true, tz, ms: instantOf(date, min, tz) };
  }
  const ms = Date.now();
  for (const l of (S.trip && S.trip.legs) || []) {
    const tz = tzOf(l.city); if (!tz) continue;
    const p = partsAt(ms, tz);
    if (p.date >= l.start && p.date <= l.end) return { date: p.date, min: p.min, sim: false, tz, ms };
  }
  const p = partsAt(ms, null);
  return { date: p.date, min: p.min, sim: false, tz: null, ms };
}
// La fecha y la hora de ahora en la zona de una ciudad (para comparar con una reserva de allá)
export function nowIn(tz) { const n = nowInfo(); return tz ? partsAt(n.ms, tz) : { date: n.date, min: n.min }; }
// La simulación («probar que hoy es el Día 1») tiene su propio estado: el reloj, lo que marcás, los días que terminás y los recorridos que se recalculan
// viven dentro de L.sim.parts. Tu viaje de verdad (visitas, entradas, progreso real) no se toca, y lo que cambies de verdad mientras tanto se queda.
// Al terminar la simulación simplemente se descarta (aunque se haya cerrado la app en el medio: la simulación se guarda con su estado).
const part = name => { const L = live(), o = L.sim ? (L.sim.parts = L.sim.parts || {}) : L; return (o[name] = o[name] || {}); };
export const startSim = min => { const L = live(); if (!L.sim) L.sim = { min, at: Date.now(), parts: {} }; else L.sim = { ...L.sim, min, at: Date.now() }; };
export const setSimMin = min => { const L = live(); if (L.sim) L.sim = { ...L.sim, min, at: Date.now() }; };
export function stopSim() { live().sim = null; }
// El viaje como es de verdad, sin la simulación (para guardar, duplicar o exportar)
export function realView(st) {
  if (!st || !st.live || !st.live.sim) return st;
  return { ...st, live: { ...st.live, sim: null } };
}
const dayKey = k => cutKey(k) || ('k' + k);
export const markKey = (k, id) => dayKey(k) + '|' + id;
export const markOf = (k, id) => part('marks')[markKey(k, id)] || null;
export function setMark(k, id, v) { if (v) part('marks')[markKey(k, id)] = v; else delete part('marks')[markKey(k, id)]; }
// la última visita marcada como hecha (de ahí sale el recorrido que se recalcula si no hay GPS)
export const lastOf = k => part('last')[dayKey(k)] || null;
export function setLast(k, id) { const o = part('last'); if (id) o[dayKey(k)] = id; else delete o[dayKey(k)]; }
export const dayEnded = k => !!part('ended')[dayKey(k)];
export function setEnded(k, v) { if (v) part('ended')[dayKey(k)] = true; else delete part('ended')[dayKey(k)]; }
export const orderOf = k => part('order')[dayKey(k)] || null;
export const etaOf = k => part('eta')[dayKey(k)] || null;
export function setPlan(k, order, eta) { if (order) { part('order')[dayKey(k)] = order; part('eta')[dayKey(k)] = eta || {}; } else { delete part('order')[dayKey(k)]; delete part('eta')[dayKey(k)]; } }
// Las jornadas de hoy (un día de cambio de ciudad tiene dos)
export const todayJourneys = () => { const n = nowInfo(); return journeys().filter(j => j.date === n.date); };

// Texto de cuánto falta: «en 3 h 10 min», «ahora», «mañana», «faltan 3 días». date y min son hora de la ciudad de la reserva (tz).
export function untilText(date, min, tz) {
  const n = nowInfo(), loc = tz ? partsAt(n.ms, tz) : n, dd = daysBetween(loc.date, date);
  if (dd === 0) {
    const diff = Math.round((instantOf(date, min, tz) - n.ms) / 60000);
    if (diff <= 0) return 'ahora';
    return diff < 60 ? `en ${diff} min` : `en ${Math.floor(diff / 60)} h${diff % 60 ? ' ' + (diff % 60) + ' min' : ''}`;
  }
  return dd === 1 ? 'mañana' : `faltan ${dd} días`;
}
// Lo próximo con fecha y hora: entradas y traslados desde ahora, ordenados por instante absoluto. items: [{ kind, date, min, tz, title, ... }]
export function upcoming(items) {
  const n = nowInfo(), at = x => instantOf(x.date, x.min, x.tz);
  return items.filter(x => at(x) >= n.ms - 15 * 60000).sort((a, b) => at(a) - at(b));
}
export const fmtMin = fmt;
