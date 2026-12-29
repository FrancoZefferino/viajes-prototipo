// =====================================================================
// VIAJE CON VARIAS CIUDADES
// El viaje es una lista de tramos: [{ id, city, start, end, hotel }] (fechas 'AAAA-MM-DD', inclusive).
// Dos tramos pueden compartir UN día (el del cambio de ciudad): ese día tiene dos "jornadas",
// primero la de la ciudad que dejás y después la de la ciudad a la que llegás. No se dibuja el traslado.
// Internamente cada jornada es un índice k (0, 1, 2…) y los lugares se asignan a una jornada (a.day = k).
// Lo que ve la persona es "Día N": N cuenta fechas, así las dos jornadas de un mismo día dicen el mismo número.
// =====================================================================
import { S, UI } from './state.js';
import { BY_ID } from '../data/index.js';

const pad = n => String(n).padStart(2, '0');
export const isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDaysIso = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return isoOf(d); };
export const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
export const legLen = l => daysBetween(l.start, l.end) + 1;
// Calendario de fechas (v58.2): el día con el que abre. Al cambiar unas fechas, su llegada; al agregar otra ciudad, la salida de la última
// (si ya pasó, hoy); en un viaje nuevo, hoy. Los días anteriores a hoy están bloqueados: no se abre en un mes que ya pasó.
// v58.62: `ref` es el primer día de un hueco entre dos ciudades («2 días sin destino» → «Agregar destino»): el calendario abre en ese mes y no en el de la última ciudad.
export const calendarRef = ({ s = null, legs = [], today, ref = null }) => {
  if (s) return s;
  const last = ref || (legs.length ? legs[legs.length - 1].end : today);
  return last < today ? today : last;
};
// ---- v58.62 · «Revisá tu viaje» e Inicio (dibujos de Franco del 29/12/2026) ----
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const partes = iso => { const [y, m, d] = iso.split('-').map(Number); return { y, m, d }; };
// Las fechas escritas en largo: «5–8 de enero» · «5 de enero» · «28 de enero – 3 de febrero» · con dos años, el año de cada uno
export const fmtRangeLong = l => {
  const a = partes(l.start), b = partes(l.end), dia = (x, anio) => `${x.d} de ${MESES[x.m - 1]}${anio ? ' de ' + x.y : ''}`;
  if (a.y !== b.y) return `${dia(a, true)} – ${dia(b, true)}`;
  if (a.m !== b.m) return `${dia(a)} – ${dia(b)}`;
  return a.d === b.d ? dia(a) : `${a.d}–${dia(b)}`;
};
// De qué día a qué día va el viaje, cuántos días son (cada fecha una vez) y cuántas ciudades distintas
export const tripSpan = legs => {
  if (!legs.length) return { start: null, end: null, days: 0, cities: 0 };
  const start = legs.reduce((m, l) => (l.start < m ? l.start : m), legs[0].start), end = legs.reduce((m, l) => (l.end > m ? l.end : m), legs[0].end);
  return { start, end, days: daysBetween(start, end) + 1, cities: new Set(legs.map(l => l.city)).size };
};
// Los días que quedan sin ciudad entre una ciudad y la siguiente. No es un error (puede ir a un pueblo que la app no tiene): solo se muestra, con «Agregar destino».
export const tripGaps = legs => {
  const orden = [...legs].sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end)), out = [];
  let prev = null;   // la ciudad que termina más tarde de las ya vistas
  for (const l of orden) {
    if (prev && daysBetween(prev.end, l.start) > 1) out.push({ after: prev.id, before: l.id, start: addDaysIso(prev.end, 1), end: addDaysIso(l.start, -1), days: daysBetween(prev.end, l.start) - 1 });
    if (!prev || l.end >= prev.end) prev = l;
  }
  return out;
};
// El título del viaje en Inicio: «Roma, Italia» · «Roma y Florencia» · «Roma, Florencia y Venecia» · «Roma y 3 ciudades más»
export const citiesTitle = (names, country) => {
  const n = [...new Set(names)], y = x => (/^h?i(?![aeo])/i.test(x.normalize('NFD').replace(/[\u0300-\u036f]/g, '')) ? 'e' : 'y');
  if (n.length <= 1) return n.length ? (country ? `${n[0]}, ${country}` : n[0]) : '';
  if (n.length === 2) return `${n[0]} ${y(n[1])} ${n[1]}`;
  if (n.length === 3) return `${n[0]}, ${n[1]} ${y(n[2])} ${n[2]}`;
  return `${n[0]} y ${n.length - 1} ciudades más`;
};
// «Mes anterior» solo sirve si el mes mostrado es posterior al de hoy (el mes de hoy ya es el primero con días para elegir)
export const canGoBack = (month, today) => month > today.slice(0, 7);
export const newLegId = () => 'L' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
// colores de cada ciudad del viaje (en el calendario y en la lista de ciudades)
export const LEG_COLORS = ['#e8590c', '#1971c2', '#2f9e44', '#9c36b5', '#0c8599', '#d6336c', '#5c940d', '#495057'];
export const legColor = i => LEG_COLORS[i % LEG_COLORS.length];

export const sortLegs = legs => legs.sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end));

export function buildJourneys(legs) {
  const out = [];
  legs.forEach((l, li) => { for (let o = 0; o < legLen(l); o++) out.push({ date: addDaysIso(l.start, o), city: l.city, legId: l.id, legIdx: li, off: o }); });
  out.sort((a, b) => a.date.localeCompare(b.date) || a.legIdx - b.legIdx);
  const dates = [...new Set(out.map(j => j.date))];
  out.forEach((j, k) => { j.k = k; j.num = dates.indexOf(j.date) + 1; j.shared = out.filter(x => x.date === j.date).length > 1; });
  return out;
}

let J = [], SIG = '';
const sig = () => JSON.stringify((S.trip.legs || []).map(l => [l.id, l.city, l.start, l.end]));
// Recalcula las jornadas (y S.trip.days / S.trip.start, que usa el resto de la app) si cambiaron los tramos
export function syncTrip() {
  const s = sig();
  if (s === SIG && S.trip.days === J.length) return J;
  SIG = s;
  sortLegs(S.trip.legs);
  J = buildJourneys(S.trip.legs);
  S.trip.days = J.length;
  if (J.length) S.trip.start = J[0].date;
  if (!S.trip.legs.some(l => l.city === S.trip.city) && S.trip.legs.length) S.trip.city = S.trip.legs[0].city;
  return J;
}
export const journeys = () => syncTrip();
export const jour = k => syncTrip()[k];
export const tripDate = k => { const j = jour(k); return new Date((j ? j.date : S.trip.start) + 'T12:00:00'); };
export const jNum = k => { const j = jour(k); return j ? j.num : k + 1; };
export const jCity = k => { const j = jour(k); return j ? j.city : S.trip.city; };
export const legOf = k => { const j = jour(k); return j ? S.trip.legs.find(l => l.id === j.legId) : null; };
export const hotelOf = k => { const l = legOf(k); return l ? l.hotel || null : null; };
export const isMulti = () => (S.trip.legs || []).length > 1;
export const cityOfItem = id => (BY_ID[id] && BY_ID[id].city) || null;
// Jornadas de una ciudad (índices k)
export const daysOfCity = city => syncTrip().filter(j => j.city === city).map(j => j.k);
// La jornada de una fecha: la de la ciudad del lugar si se indica (un día compartido tiene dos jornadas)
export function dIdx(date, placeId) {
  const c = placeId ? cityOfItem(placeId) : null;
  const js = syncTrip().filter(j => j.date === date);
  const j = (c && js.find(x => x.city === c)) || (c ? null : js[0]);
  return j ? j.k : -1;
}
// El tramo que se está mirando: el del día elegido, o el primero de la ciudad que muestra el mapa
export function curLeg() {
  syncTrip();
  if (typeof UI.view === 'number') { const l = legOf(UI.view); if (l && l.city === S.trip.city) return l; }
  return S.trip.legs.find(l => l.city === S.trip.city) || S.trip.legs[0] || null;
}
export const curHotel = () => { const l = curLeg(); return l ? l.hotel || null : null; };

// Reglas entre tramos: pueden compartir como mucho un día, y solo en el borde (el día que dejás una ciudad y llegás a otra)
export function legConflict(legs, cand, skipId) {
  for (const l of legs) {
    if (l.id === skipId) continue;
    const a = cand.start > l.start ? cand.start : l.start, b = cand.end < l.end ? cand.end : l.end;
    if (a > b) continue;                                   // no se tocan
    const one = a === b && (cand.start === l.end || cand.end === l.start);
    if (!one) return l;
  }
  return null;
}

// Cambia los tramos y reacomoda los lugares ya marcados: cada uno queda en el mismo día de SU tramo
// (el "Día 2 de París" sigue siendo el Día 2 de París aunque cambien las fechas).
// Si el tramo se borró, sus lugares se quitan; si quedó más corto, pasan "fuera del viaje" (con aviso para quitarlos).
export const OUT_DAY = 9999;
export function editLegs(fn) {
  const old = syncTrip().slice();
  fn(S.trip.legs);
  sortLegs(S.trip.legs);
  const now = syncTrip();
  const legIds = new Set(S.trip.legs.map(l => l.id));
  let out = 0;
  S.assign = S.assign.filter(a => {
    const o = old[a.day];
    if (!o) return true;                                   // ya estaba fuera del viaje
    if (!legIds.has(o.legId)) return false;                // se quitó esa ciudad
    const n = now.find(j => j.legId === o.legId && j.off === o.off);
    if (n) a.day = n.k; else { a.day = OUT_DAY; out++; }
    return true;
  });
  return { out };
}

// Día cortado: una pausa en el medio (por ejemplo, de 8 a 12, parar, y de 16 a 20). Se guarda por tramo y número de día,
// así sigue siendo el mismo día aunque cambien las fechas. { s: empieza, a: pausa, b: retoma, e: termina } en minutos.
export const cutKey = k => { const j = jour(k); return j ? j.legId + ':' + j.off : null; };
export function cutOf(k) {
  const key = cutKey(k), c = key && S.cuts && S.cuts[key];
  return c && c.s < c.a && c.a < c.b && c.b < c.e ? c : null;
}
export function setCut(k, v) {
  const key = cutKey(k); if (!key) return;
  S.cuts = S.cuts || {};
  if (v) S.cuts[key] = { s: Math.round(v.s), a: Math.round(v.a), b: Math.round(v.b), e: Math.round(v.e) }; else delete S.cuts[key];
}

// v58.47 · Mapa, «Solo mi viaje»: ¿la ciudad que se ve tiene algo en el viaje? (si no, no se ofrece: el mapa quedaría vacío)
export const cityHasStops = () => S.assign.some(a => a.day < S.trip.days && jCity(a.day) === S.trip.city);
// ¿se esconden los lugares sin día? Mientras se elige el destino de un paseo propio se ven todos: hay que poder tocarlos
export const onlyTripOn = () => S.onlyTrip && !UI.walkFrom && cityHasStops();
