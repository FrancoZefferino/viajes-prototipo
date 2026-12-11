// =====================================================================
// MODO VIAJE: «hoy» (real o simulado), visitas hechas o salteadas, y la próxima reserva.
// Lo que se marca se guarda por viaje en S.live, con la clave 'idTramo:númeroDeDía|idLugar' (así sigue siendo el mismo día aunque cambien las fechas).
//   marks: { clave: 'done' | 'skip' }   ended: { 'idTramo:número': true }   order/eta: el recorrido recalculado de lo que queda del día
//   sim: { min, at } → «hoy es el Día 1»: el reloj arranca en la hora elegida y sigue corriendo
// =====================================================================
import { S } from './state.js';
import { journeys, isoOf, cutKey, daysBetween } from './trip.js';
import { fmt } from './utils.js';

export const live = () => (S.live = S.live || { sim: null, marks: {}, ended: {}, order: {}, eta: {}, last: {} });
export function nowInfo() {
  const L = live(), d = new Date();
  if (L.sim) {
    const J = journeys();
    return { date: J.length ? J[0].date : isoOf(d), min: Math.min(24 * 60 - 1, Math.round(L.sim.min + (Date.now() - L.sim.at) / 60000)), sim: true };
  }
  return { date: isoOf(d), min: d.getHours() * 60 + d.getMinutes(), sim: false };
}
// La simulación («probar que hoy es el Día 1») no toca tu viaje de verdad: al empezar se guarda una foto de las visitas y del progreso,
// y al terminar todo vuelve a como estaba (aunque se haya cerrado la app en el medio, la foto queda guardada con la simulación).
const copy = x => JSON.parse(JSON.stringify(x));
const LIVE_PARTS = ['marks', 'ended', 'order', 'eta', 'last'];
export const startSim = min => {
  const L = live(), snap = L.sim && L.sim.snap ? L.sim.snap : { assign: copy(S.assign || []), live: Object.fromEntries(LIVE_PARTS.map(k => [k, copy(L[k] || {})])) };
  L.sim = { min, at: Date.now(), snap };
};
export const setSimMin = min => { const L = live(); if (L.sim) L.sim = { ...L.sim, min, at: Date.now() }; };
export function stopSim() {
  const L = live(), sn = L.sim && L.sim.snap;
  if (sn) { S.assign = copy(sn.assign); for (const k of LIVE_PARTS) L[k] = copy(sn.live[k] || {}); }
  L.sim = null;
}
// El viaje como es de verdad: si hay una simulación en curso, sin lo que se hizo durante la prueba
export function realView(st) {
  const sn = st && st.live && st.live.sim && st.live.sim.snap;
  if (!sn) return st;
  return { ...st, assign: sn.assign, live: { ...st.live, ...Object.fromEntries(LIVE_PARTS.map(k => [k, sn.live[k] || {}])), sim: null } };
}
const dayKey = k => cutKey(k) || ('k' + k);
export const markKey = (k, id) => dayKey(k) + '|' + id;
export const markOf = (k, id) => live().marks[markKey(k, id)] || null;
export function setMark(k, id, v) { if (v) live().marks[markKey(k, id)] = v; else delete live().marks[markKey(k, id)]; }
// la última visita marcada como hecha (de ahí sale el recorrido que se recalcula si no hay GPS)
export const lastOf = k => (live().last || {})[dayKey(k)] || null;
export function setLast(k, id) { const L = live(); L.last = L.last || {}; if (id) L.last[dayKey(k)] = id; else delete L.last[dayKey(k)]; }
export const dayEnded = k => !!live().ended[dayKey(k)];
export function setEnded(k, v) { if (v) live().ended[dayKey(k)] = true; else delete live().ended[dayKey(k)]; }
export const orderOf = k => live().order[dayKey(k)] || null;
export const etaOf = k => live().eta[dayKey(k)] || null;
export function setPlan(k, order, eta) { const L = live(); if (order) { L.order[dayKey(k)] = order; L.eta[dayKey(k)] = eta || {}; } else { delete L.order[dayKey(k)]; delete L.eta[dayKey(k)]; } }
// Las jornadas de hoy (un día de cambio de ciudad tiene dos)
export const todayJourneys = () => { const n = nowInfo(); return journeys().filter(j => j.date === n.date); };

// Texto de cuánto falta: «en 3 h 10 min», «ahora», «mañana», «faltan 3 días»
export function untilText(date, min) {
  const n = nowInfo(), dd = daysBetween(n.date, date);
  if (dd === 0) {
    const diff = min - n.min;
    if (diff <= 0) return 'ahora';
    return diff < 60 ? `en ${diff} min` : `en ${Math.floor(diff / 60)} h${diff % 60 ? ' ' + (diff % 60) + ' min' : ''}`;
  }
  return dd === 1 ? 'mañana' : `faltan ${dd} días`;
}
// Lo próximo con fecha y hora: entradas y traslados desde ahora. items: [{ kind, date, min, title, ... }]
export function upcoming(items) {
  const n = nowInfo();
  return items.filter(x => x.date > n.date || (x.date === n.date && x.min >= n.min - 15)).sort((a, b) => a.date.localeCompare(b.date) || a.min - b.min);
}
export const fmtMin = fmt;
