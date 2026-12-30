// =====================================================================
// ENTRADAS CONFIABLES (v58.19 · auditoría funcional de la v58.16, AUD-01 a AUD-06)
// Antes de guardar una entrada (compra simulada o registro a mano) se mira el día ENTERO con la misma simulación que dibuja
// la pantalla (dayfit.evalDay): si la entrada nueva deja algo con hora fija en conflicto (no llegás, terminás después del cierre,
// o seguís en la ciudad cuando ya salió tu traslado), se avisa ANTES de guardar. Lo que ya estaba mal antes no se cuenta.
// Reglas de integridad: ninguna entrada anterior se mueve, se borra ni deja de estar en el itinerario por registrar otra.
// No toca el motor (optimizer.js, autoplan.js): solo lo consulta.
// =====================================================================
import { S } from './state.js';
import { hm, fmt } from './utils.js';
import { journeys, dIdx } from './trip.js';
import { evalDay } from './dayfit.js';
import { windowOf } from './transfers.js';
import { keepPause } from './pausas.js';
import { groupPause } from './pausadia.js';

/* ---------------- turnos que se pueden elegir y la hora recomendada (AUD-02) ---------------- */
// Los horarios del selector de la compra: cada 30 min, desde la apertura (no antes de las 08:00) hasta el último turno en que entra la visita entera (tope 22:00)
export function timeSlots(it) {
  if (it.cat === 'excursion') return ['07:00', '07:30', '08:00', '08:30', '09:00', '09:30'];   // horarios de salida de las excursiones
  const o = hm(it.open), c = Math.min(hm(it.close) - it.visit, 22 * 60), out = [];
  for (let m = Math.ceil(Math.max(o, 480) / 30) * 30; m <= c; m += 30) out.push(fmt(m));
  return out.length ? out : [fmt(Math.max(o, 540))];
}
// La hora recomendada es SIEMPRE uno de esos turnos: el primero al que llegás (startMin = cuando empezarías la visita según tu recorrido).
// Si llegás después del último, no se inventa uno: late = true y last = el último que existe (la pantalla lo dice así).
export function suggestTime(it, startMin) {
  const sl = timeSlots(it), pick = sl.find(s => hm(s) >= startMin);
  return pick ? { time: pick, late: false, last: sl[sl.length - 1] } : { time: null, late: true, last: sl[sl.length - 1] };
}

/* ---------------- a esa hora, ¿está abierto? (AUD-04) ---------------- */
// '' si se puede entrar; si no, el motivo. Una excursión o un paseo no tienen «apertura». No bloquea: quien llama avisa y deja guardar igual
// (una entrada de afuera puede ser un acceso especial).
export function closedAt(it, date, time) {
  if (!it || it.cat === 'excursion' || it.cat === 'paseo' || it.virtual) return '';
  const dt = new Date(date + 'T12:00:00');
  if (it.months && !it.months.includes(dt.getMonth() + 1)) return 'esa fecha está fuera de temporada: no abre';
  if ((it.closed || []).includes(dt.getDay())) return 'ese día no abre';
  if (!time || !it.open || !it.close) return '';
  const t = hm(time), o = hm(it.open), c = hm(it.close);
  if (c <= o) return '';   // abre hasta pasada la medianoche: no se juzga la hora
  if (t < o) return `a las ${time} todavía está cerrado (abre a las ${it.open})`;
  if (t >= c) return `a las ${time} ya está cerrado (cierra a las ${it.close})`;
  return '';
}

/* ---------------- otra entrada al mismo lugar ese día (AUD-03) ---------------- */
// A la misma hora puede ser para más personas (no se avisa); a otra hora, el itinerario muestra una sola visita (la más temprana): se avisa.
export const sameDayOther = (placeId, date, time) => S.tickets.find(t => t.placeId === placeId && t.date === date && t.time !== time) || null;

/* ---------------- poner el lugar en el día de la entrada (AUD-05) ---------------- */
const daysOf = id => [...new Set(S.assign.filter(a => a.id === id && a.day < S.trip.days).map(a => a.day))].sort((a, b) => a - b);
const ticketOn = (id, d) => S.tickets.some(t => t.placeId === id && dIdx(t.date, t.placeId) === d);
const newUid = () => 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
// La entrada del día d manda: el lugar queda ese día, sin hora fija propia (la hora es la de la entrada) y adentro (no «por fuera»).
// move (compra): si el lugar estaba en UN solo otro día, se pasa al de la entrada… salvo que ese otro día también tenga entrada: entonces se suma.
// Devuelve { moved }: el día del que se sacó, o null.
export function placeTicket(id, d, { move = false } = {}) {
  let moved = null;
  if (d < 0) return { moved };
  const ds = daysOf(id);
  if (!ds.includes(d)) {
    let pz = {};   // v58.52: la pausa de después de ese lugar va con él al día de la entrada
    if (move && ds.length === 1 && !ticketOn(id, ds[0])) { moved = ds[0]; pz = keepPause({ pause: groupPause(moved, id) }); S.assign = S.assign.filter(a => !(a.id === id && a.day === moved)); }
    S.assign.push({ uid: newUid(), id, day: d, ...pz });
  }
  const a = S.assign.find(x => x.id === id && x.day === d);
  if (a) { delete a.outside; delete a.time; }
  return { moved };
}

/* ---------------- ¿qué queda en conflicto ese día? (AUD-01 y AUD-06) ---------------- */
// Lo que vería la persona en la pantalla del día, solo de lo que tiene hora fija (entrada u «hora indicada"):
//   late    → llegarías después de su hora (arrive)
//   salida  → termina después de que sale tu traslado de esa ciudad (cada ciudad con su hora: sirve con husos distintos)
//   cierre  → la visita terminaría después del cierre del lugar
function dateIssues(date) {
  const out = [];
  let prev = null;
  for (const j of journeys().filter(x => x.date === date)) {
    const chained = prev && prev.d === j.k - 1 ? prev : null;
    const ev = evalDay(j.k, chained);
    prev = ev;
    const w = windowOf(j.k);
    // La hora más temprana a la que puede empezar esta jornada (la misma que le pasa evalDay al motor): la llegada del traslado + el margen de su medio,
    // o el final de la ciudad anterior ese mismo día. Sin nada de eso, 0: se puede salir del hotel a cualquier hora.
    const sm = Math.max(w.from || 0, chained && chained.order.length ? chained.sim.end : 0);
    // La primera visita del día: el motor arranca el día 20 min antes de la primera hora fija sin contar el tramo desde el hotel (optimizer.js,
    // sin tocar), así que puede marcarla «tarde» aunque alcance con salir antes. Solo es «no llegás» si, saliendo a la hora más temprana posible
    // (sm) y con ese mismo tramo, igual se llega después de su hora.
    ev.sim.steps.forEach((s, i) => {
      if (s.fixed == null || s.outside) return;
      const base = { k: j.k, id: s.it.parent || s.id, fixed: s.fixed, arrive: s.arrive, start: s.start, end: s.end };
      const reachable = i === 0 && sm + (s.arrive - ev.sim.dayStart) <= s.fixed;
      if (s.late && !reachable) out.push({ ...base, kind: 'late' });
      if (w.out && s.end > w.out.depM) out.push({ ...base, kind: 'salida', dep: w.out.depM });
      if (s.lateClose && !s.closedDay && !s.offSeason) out.push({ ...base, kind: 'cierre', close: s.close });
    });
  }
  return out;
}
const keyOf = x => x.k + '|' + x.id + '|' + x.kind;
const WORSE = 10;   // un conflicto que ya estaba cuenta como nuevo si empeora más de 10 min (llegás o terminás más tarde)
const worse = (x, b) => (x.kind === 'late' ? x.arrive - b.arrive : x.end - b.end) > WORSE;
// Los conflictos que aparecerían al guardar esta entrada (y que no estaban antes, o que empeoran). No cambia nada: prueba y deja todo como estaba.
export function newConflicts({ placeId, date, time, move = false }) {
  const before = new Map(dateIssues(date).map(x => [keyOf(x), x]));
  const A = S.assign, T = S.tickets;
  let after;
  try {
    S.assign = A.map(a => ({ ...a }));
    S.tickets = [...T, { id: '__nueva', placeId, date, time, qty: 1 }];
    placeTicket(placeId, dIdx(date, placeId), { move });
    after = dateIssues(date);
  } finally { S.assign = A; S.tickets = T; }
  return after.filter(x => !before.has(keyOf(x)) || worse(x, before.get(keyOf(x))));
}
// Todo lo que conviene revisar antes de guardar una entrada. Si la simulación fallara, no frena el guardado: devuelve sin conflictos
// (el estado ya quedó restaurado por newConflicts).
export function ticketChecks({ placeId, date, time, move = false, it }) {
  let conflicts = [];
  try { conflicts = newConflicts({ placeId, date, time, move }); } catch (e) { conflicts = []; }
  return { closed: closedAt(it, date, time), other: sameDayOther(placeId, date, time), conflicts };
}

/* ---------------- cambio de fechas: entradas que quedan fuera del viaje ---------------- */
export const ticketsInTrip = () => S.tickets.filter(t => dIdx(t.date, t.placeId) >= 0).map(t => t.id);
export const ticketsLeftOut = before => S.tickets.filter(t => !t.used && before.includes(t.id) && dIdx(t.date, t.placeId) < 0);   // una entrada ya usada no se avisa
