// =====================================================================
// QUE EL DÍA ENTERO ENTRE EN SU HORARIO (v58.5 · 86 y 90)
// Una sola regla para decir que una visita «no entra»: la misma simulación (simulate) que dibuja el día en pantalla.
// Una visita no entra cuando, con el recorrido del día, está cerrada ese día, está fuera de temporada o terminaría después de su cierre
// (un lugar visto «solo por fuera» no cuenta: se ve igual). El armado automático miraba cuánto tiempo libre quedaba, no si los horarios de
// dos lugares se pisan: dos imprescindibles de 50 min que abren de 10:00 a 11:00 quedaban el mismo día y el segundo terminaba a las 11:50.
//
// repairDays() corrige lo que el armado dejó mal, en este orden y sin tocar nada de lo que la persona decidió:
//   1. pasa la visita a otro día de la MISMA ciudad donde sí entra (el que menos alarga el recorrido, respetando los máximos y el tiempo de ese día);
//   2. la cambia por otro lugar parecido (del mismo tipo) que sí entra;
//   3. la saca, solo si es opcional (no imprescindible);
//   (desde la v58.34, también cuando lo agregado hace llegar tarde a una entrada o a un horario fijado; si ni sacándolo todo se llega, solo se avisa)
//   4. si nada de eso se puede, la deja y la avisa (repairDays.left): una reserva, un horario fijado, un imprescindible o algo que ya tenías
//      NUNCA se mueve ni se saca solo.
//   (desde la v58.65, también cuando el día termina después de su límite —el del traslado o la «Hora máxima» elegida—: ver dentroDelLimite, más abajo)
// Todo lo que se hace queda en el resultado (moved, swapped, removed) y en frases para avisar (notes).
// =====================================================================
import { S } from './state.js';
import { BY_ID, CLOSED_TXT, cityRank } from '../data/index.js';
import { makeCtx, planDay, simulate, quickRouteKm, OUTSIDE_MIN } from './optimizer.js';
import { journeys, jour, jNum, hotelOf, dIdx, tripDate } from './trip.js';
import { fmt } from './utils.js';
import { dayBudgetOf, slackExtra, MUST_SLACK } from './autoplan.js';
import { grupoDe, cierreDe, infoSubida } from './subidas.js';

const LATE_END = 22 * 60;   // un día no se deja terminando después de las 22 h (el mismo aviso de «Jornada extensa»)

/* ---------------- el día, calculado como lo ve la persona ---------------- */
const idsOf = d => [...new Set(S.assign.filter(a => a.day === d && BY_ID[a.id]).map(a => a.id))];
// Un día: el orden que se muestra y su simulación. Un día de cambio de ciudad empieza cuando termina el de la ciudad anterior (prev).
export function evalDay(d, prev = null) {
  const c = makeCtx(S, d, prev && prev.order.length ? { startMin: prev.sim.end } : {}), order = planDay(idsOf(d), c);
  return { d, order, sim: simulate(order, c), sm: c.startMin || 0 };   // sm: lo más temprano que puede empezar la jornada
}
// Todos los días del viaje (es lo que usa la pantalla para dibujarlos)
export function evalAll() {
  const J = journeys(), out = [];
  J.forEach((j, d) => out.push(evalDay(d, d > 0 && J[d - 1].date === j.date ? out[d - 1] : null)));
  return out;
}
export const evalUpTo = d => { const J = journeys(); return evalDay(d, d > 0 && J[d - 1].date === J[d].date ? evalUpTo(d - 1) : null); };

/* ---------------- qué visitas no entran ---------------- */
// De una simulación: las visitas que no entran en su horario. kind: 'closed' (cerrado ese día), 'season' (fuera de temporada), 'late' (terminaría después del cierre).
// fixed = tiene hora fijada o entrada (esa hora no se mueve sola). rootId = el lugar tal como está en el itinerario (un tramo de un paseo apunta a su paseo).
export function problemsOf(sim) {
  const out = [];
  for (const s of sim.steps) {
    if (s.outside && !s.sinSubida) continue;   // (v58.61: si la subida no funciona ese día, tampoco se llega para verlo por fuera)
    const kind = s.closedDay ? 'closed' : s.offSeason ? 'season' : s.lateClose ? 'late' : null;
    if (kind) out.push({ id: s.id, rootId: s.it.parent || s.id, kind, fixed: s.fixed != null, step: s });
  }
  return out;
}
// v58.34: llegar después de una entrada o de un horario fijado también es un día mal armado. No va en problemsOf (esos son lugares que no entran):
// la hora fija no se mueve; lo que se corrige es lo que el armado puso antes. min = minutos de atraso.
// La primera visita del día no cuenta si saliendo más temprano del hotel se llega (la misma regla que lib/entradas.js).
export const tardesOf = ev => ev.sim.steps
  .filter((s, i) => s.late && !(i === 0 && ev.sm + (s.arrive - ev.sim.dayStart) <= s.fixed))
  .map(s => ({ id: s.id, rootId: s.it.parent || s.id, kind: 'tarde', fixed: true, step: s, min: s.arrive - s.fixed }));
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
// [4,5,6,7,8,9,10] → «de abril a octubre»; meses sueltos → «en enero y julio»
export function monthsText(months) {
  const ms = [...new Set(months || [])].filter(m => m >= 1 && m <= 12).sort((a, b) => a - b), set = new Set(ms);
  if (!ms.length) return '';
  const prev = m => (m + 10) % 12 + 1, next = m => m % 12 + 1;
  const start = ms.find(m => !set.has(prev(m)));
  if (start == null) return 'todo el año';
  let end = start, n = 1;
  while (set.has(next(end)) && n < ms.length) { end = next(end); n++; }
  if (n === ms.length) return ms.length === 1 ? `en ${MES[start - 1]}` : `de ${MES[start - 1]} a ${MES[end - 1]}`;
  return 'en ' + ms.map(m => MES[m - 1]).join(', ').replace(/, ([^,]*)$/, ' y $1');
}
// El aviso con datos concretos (texto plano: quien lo muestre en pantalla lo escapa)
export function problemText(p, d) {
  const s = p.step, it = BY_ID[p.rootId] || s.it, name = it.name;
  if (p.kind === 'tarde') return `No llegás a «${name}» a las ${fmt(s.fixed)}: con el recorrido de ese día llegarías a las ${fmt(s.arrive)}.`;
  if (p.kind === 'closed' && s.sinSubida) { const i = infoSubida(it); return `No se puede subir a «${name}» ese día${i ? ` (${i.como}: ${s.sinSubida}, según ${i.sitio})` : ''}.`; }   // v58.61
  if (p.kind === 'closed') return `«${name}» está cerrado ese día (cierra los ${CLOSED_TXT[tripDate(d).getDay()]}).`;
  if (p.kind === 'season') return `«${name}» no abre en esa época${it.months ? ' (abre ' + monthsText(it.months) + ')' : ''}.`;
  if (p.fixed) return `«${name}» tiene horario fijado a las ${fmt(s.fixed)} y la visita terminaría a las ${fmt(s.end)}, después del cierre (${s.it.close}).`;
  return `«${name}» abre de ${it.open} a ${it.close}: con este recorrido la visita sería de ${fmt(s.start)} a ${fmt(s.end)}.`;
}

/* ---------------- el mismo lugar dos veces el mismo día (solo queda así por una copia o un enlace viejos) ---------------- */
export function dupIds(d) {
  const seen = new Set(), dup = [];
  for (const a of S.assign) if (a.day === d && BY_ID[a.id]) { if (seen.has(a.id) && !dup.includes(a.id)) dup.push(a.id); seen.add(a.id); }
  return dup;
}
// Deja una sola visita: la última con hora fija; si ninguna la tiene, la última (la misma regla que al restaurar una copia o abrir un enlace)
export function dedupeDay(d, id) {
  const idx = [];
  S.assign.forEach((a, i) => { if (a.day === d && a.id === id) idx.push(i); });
  if (idx.length < 2) return false;
  const keep = [...idx].reverse().find(i => S.assign[i].time) ?? idx[idx.length - 1];
  S.assign = S.assign.filter((a, i) => !idx.includes(i) || i === keep);
  return true;
}

/* ---------------- pasar una visita a otro día / arreglar lo que quedó mal ---------------- */
const tOf = e => { const it = BY_ID[e.id]; return ((e.outside && it.cat !== 'paseo' && it.cat !== 'excursion') ? Math.min(it.visit, OUTSIDE_MIN) : it.visit) + 15; };
export const entriesOf = k => { const seen = new Set(); return S.assign.filter(a => a.day === k && BY_ID[a.id] && !seen.has(a.id) && seen.add(a.id)); };
const hasTicketOn = (e, d) => S.tickets.some(t => t.placeId === e.id && dIdx(t.date, t.placeId) === d);
// Lo que nunca se toca solo: horario fijado, entrada comprada, excursiones y lo que creó la persona (lugares y paseos propios)
export const locked = (e, d) => { const it = BY_ID[e.id]; return !it || !!e.time || it.cat === 'excursion' || !!it.mine || !!it.custom || hasTicketOn(e, d); };
export const dayHas = (k, f) => entriesOf(k).some(e => f(BY_ID[e.id], e));
// v58.61: también está cerrado el día en que su subida no funciona (lib/subidas.js); isoDe: la fecha del día k como AAAA-MM-DD
const isoDe = k => { const dt = tripDate(k); return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0'); };
export const closedOnDay = (it, k) => { const dt = tripDate(k); return it.closed.includes(dt.getDay()) || !!(it.months && !it.months.includes(dt.getMonth() + 1)) || cierreDe(it, isoDe(k)) != null; };
// v58.61 · SUBIDAS: los lugares de una misma subida van el mismo día (un solo viaje). ¿Pasar esta visita al día k la separa de los suyos?
// (solo cuentan los días del viaje: un lugar que quedó fuera del viaje, al acortarlo, no está «en otro día»)
export const separaSubida = (id, k) => { const g = grupoDe(id); return !!g && S.assign.some(a => a.id !== id && a.day !== k && jour(a.day) && BY_ID[a.id] && grupoDe(a.id) === g); };
// Cómo está un día (y el que arranca cuando este termina, si comparten fecha): visitas que no entran, horas de más y si pasa de las 22 h
const healthOf = list => ({
  n: list.reduce((x, ev) => x + problemsOf(ev.sim).length, 0),
  over: list.reduce((x, ev) => x + (ev.sim.overTransfer || 0) + (ev.sim.overLimit || 0), 0),
  late: list.reduce((x, ev) => x + (ev.order.length ? Math.max(0, ev.sim.end - LATE_END) : 0), 0),
  tarde: list.reduce((x, ev) => x + tardesOf(ev).reduce((y, p) => y + p.min, 0), 0),   // minutos de atraso a horas fijas
});
export function look(d) {
  const J = journeys(), ev = evalUpTo(d), list = [ev];
  if (J[d + 1] && J[d + 1].date === J[d].date) list.push(evalDay(d + 1, ev));
  return { ev, h: healthOf(list) };
}
export const addKm = (id, k) => { const ids = idsOf(k), h = hotelOf(k); return quickRouteKm([...ids, id], h) - quickRouteKm(ids, h); };
// Cambia el día de una visita (y su «no antes de las…» pasa a ser el del día nuevo). Devuelve cómo deshacerlo.
export function moveEntry(e, k, afterOf) {
  const old = { day: e.day, has: Object.prototype.hasOwnProperty.call(e, 'after'), after: e.after };
  e.day = k;
  const af = afterOf ? afterOf(k) : null;
  if (af) e.after = af; else delete e.after;
  return () => { e.day = old.day; if (old.has) e.after = old.after; else delete e.after; };
}
export const fails = (id, ev) => problemsOf(ev.sim).some(p => p.rootId === id) || tardesOf(ev).some(p => p.rootId === id);
const accepts = (e, hb, ev, ha) => !fails(e.id, ev) && ha.n <= hb.n && ha.over <= hb.over && ha.late <= hb.late && ha.tarde <= hb.tarde;

// ¿Entra la visita (hoy en el día d) en el día k sin que ese día quede con algo que no entra en su horario ni termine después de las 22 h?
// No cambia nada: prueba el cambio y lo deshace.
export function fitsOn(d, id, k) {
  const e = S.assign.find(a => a.day === d && a.id === id), it = BY_ID[id];
  if (!e || !it || !jour(k) || k === d || k >= S.trip.days) return false;
  if (S.assign.some(a => a.day === k && a.id === id) || (!e.outside && closedOnDay(it, k)) || dayHas(k, c => c.cat === 'excursion')) return false;
  const hb = look(k).h, undo = moveEntry(e, k, null);
  try { const r = look(k); return accepts(e, hb, r.ev, r.h); } finally { undo(); }
}
// ¿A qué otros días de la misma ciudad se puede pasar la visita sin que ese día quede con algo que no entre? Los que menos alargan el recorrido primero.
// Lo usa la tarjeta del día («Mover al Día 2»).
export function moveTargets(d, id, { max = 3, maxTry = 20 } = {}) {
  const j = jour(d);
  if (!j || !BY_ID[id]) return [];
  const ks = journeys().filter(x => x.city === j.city && x.k !== d && x.k < S.trip.days).map(x => x.k);
  ks.sort((a, b) => addKm(id, a) - addKm(id, b) || a - b);
  const out = [];
  for (const k of ks.slice(0, maxTry)) { if (out.length >= max) break; if (fitsOn(d, id, k)) out.push({ k, addKm: addKm(id, k) }); }
  return out;
}

// ¿Puede recibir ese día esta visita? (lo mismo que el armado: el máximo del tipo, con holgura, y el tiempo del día; un imprescindible no mira los máximos)
// must: Set de imprescindibles · capOf: { día: { tipo: máximo } } · slack: con holgura · budget: minutos del día según el ritmo (dayBudgetOf).
// Lo usan el repaso de horarios (repairDays) y, desde la v58.53, el ajuste por caminata (lib/exceso.js).
export function roomOn(e, k, { must, capOf, slack, budget }) {
  const it = BY_ID[e.id], im = must.has(e.id), J = journeys();
  if (separaSubida(e.id, k)) return false;   // v58.61: no se parte el grupo de una subida (ni el repaso de horarios ni el ajuste por caminata)
  const cp = capOf && capOf[k] ? capOf[k][it.cat] : null;
  if (!im && cp != null) {
    const n = entriesOf(k).filter(a => BY_ID[a.id].cat === it.cat).length;
    if (n + 1 > cp + slackExtra(cp, slack)) return false;
  }
  const time = entriesOf(k).reduce((x, a) => x + tOf(a), 0);
  return time + tOf(e) <= budget * (J[k].shared ? 0.5 : 1) * (im ? MUST_SLACK : 1) + 1e-9;
}

// Arregla lo que el armado dejó fuera de horario.
//   days:   los días que arma el asistente (solo ahí se repara y solo a esos días se pasa algo)
//   made:   las entradas nuevas que creó (por referencia): lo demás —lo que ya tenías— no se toca
//   must:   ids de imprescindibles (se pueden pasar de día, nunca se sacan ni se cambian)
//   spare:  { tipo: [{ id, outside? }] } lugares parecidos que no entraron al armado (por importancia), para cambiar uno que no entra
//   capOf:  { día: { tipo: máximo } } y slack: lo que pediste por día (con holgura, un día puede sumar uno o dos más); pace: el ritmo (tiempo del día)
//   afterOf: día → «no antes de las…» de ese día (lo que se pasa lo toma del día nuevo)
//   maxEval y maxMs: topes de cálculos y de tiempo (si se corta, stopped = true y lo que no se pudo arreglar queda avisado)
// Devuelve { moved, swapped, removed, left, notes, evals, stopped }; left = lo que sigue sin entrar en su horario (con kind y text).
export function repairDays(o = {}) {
  const J = journeys();
  const days = [...new Set(o.days || J.map(j => j.k))].filter(k => J[k]).sort((a, b) => a - b), inDays = new Set(days);
  const must = new Set(o.must || []), made = new Set((o.made || []).filter(e => S.assign.includes(e)));
  const topes = o.topes || {};   // v58.72: los días cuya hora de terminar es la recomendada (para decir cuál es, no «la que elegiste»)
  const budget = dayBudgetOf(o.pace), slack = o.slack !== false, maxEval = o.maxEval ?? 400, maxMs = o.maxMs ?? 2500, t0 = Date.now();
  const log = { moved: [], swapped: [], removed: [], left: [], notes: [], evals: 0, stopped: false };
  let cache = new Map();   // cómo está cada día mientras no cambie nada
  const spend = () => { if (log.evals >= maxEval || Date.now() - t0 > maxMs) { log.stopped = true; return false; } log.evals++; return true; };
  const lookOf = k => { if (!cache.has(k)) { if (!spend()) return null; cache.set(k, look(k)); } return cache.get(k); };
  const changed = () => { cache = new Map(); };
  const rankMemo = new Map();
  const rank = id => {   // importancia en su ciudad: cuanto más abajo en la lista, menos importante
    const it = BY_ID[id]; if (!it) return 1e9;
    if (!rankMemo.has(it.city)) rankMemo.set(it.city, cityRank(it.city));   // v58.69: el puesto de siempre (esconder los lugares repetidos no corre a los demás)
    const r = rankMemo.get(it.city).get(id); return r == null ? 1e6 : r;
  };
  const repairable = (e, d) => made.has(e) && S.assign.includes(e) && !locked(e, d);
  const sameCity = (id, d) => BY_ID[id] && jour(d) && BY_ID[id].city === jour(d).city;

  const roomFor = (e, k) => roomOn(e, k, { must, capOf: o.capOf, slack, budget });

  // 1) pasar a otro día de la misma ciudad
  // (motivo, v58.65: 'traslado' o 'limite' cuando se pasa para que el día termine antes de su traslado o a la hora elegida; lo usan los avisos)
  function relocate(e, d, para, motivo) {
    const it = BY_ID[e.id], ks = days.filter(k => k !== d && J[k].city === J[d].city && !dayHas(k, c => c.cat === 'excursion') && !S.assign.some(a => a.day === k && a.id === e.id)
      && (e.outside || !closedOnDay(it, k)) && roomFor(e, k));
    ks.sort((a, b) => addKm(e.id, a) - addKm(e.id, b) || a - b);
    for (const k of ks) {
      const b = lookOf(k); if (!b) return false;
      const undo = moveEntry(e, k, o.afterOf);
      if (!spend()) { undo(); return false; }
      const r = look(k);
      if (accepts(e, b.h, r.ev, r.h)) { changed(); log.moved.push({ id: e.id, name: it.name, from: d, to: k, para, ...(motivo ? { motivo } : {}) }); return true; }
      undo();
    }
    return false;
  }
  // 2) cambiarla por otro lugar parecido (mismo tipo) que sí entra. better(antes, después): qué tiene que mejorar
  function swap(e, d, para, better = (b, r) => r.h.n < b.h.n, motivo) {
    if (must.has(e.id) || !o.spare) return false;
    const it = BY_ID[e.id], list = o.spare[it.cat];
    if (!list || !list.length) return false;
    const b = lookOf(d); if (!b) return false;
    const used = new Set(S.assign.map(a => a.id)), old = { id: e.id, had: Object.prototype.hasOwnProperty.call(e, 'outside'), outside: e.outside };
    for (const s of list.filter(x => BY_ID[x.id] && !used.has(x.id) && sameCity(x.id, d) && !separaSubida(x.id, d)).slice(0, 8)) {   // (v58.61: el reemplazo no parte el grupo de una subida)
      if (!spend()) return false;
      e.id = s.id; if (s.outside) e.outside = true; else delete e.outside;
      const r = look(d);
      if (!fails(s.id, r.ev) && better(b, r) && r.h.n <= b.h.n && r.h.tarde <= b.h.tarde && r.h.over <= b.h.over && r.h.late <= b.h.late) {
        changed(); log.swapped.push({ out: old.id, outName: it.name, in: s.id, inName: BY_ID[s.id].name, day: d, para, ...(motivo ? { motivo } : {}) }); return true;
      }
      e.id = old.id; if (old.had) e.outside = old.outside; else delete e.outside;
    }
    return false;
  }
  // 3) sacarla (solo lo opcional)
  function drop(e, d, para, motivo) {
    if (must.has(e.id)) return false;
    S.assign.splice(S.assign.indexOf(e), 1);
    changed(); log.removed.push({ id: e.id, name: BY_ID[e.id].name, day: d, para, ...(motivo ? { motivo } : {}) });
    return true;
  }

  // Qué visitas del día habría que mover para que entre todo: las que, al sacarlas, dejan menos visitas fuera de horario.
  // Primero lo opcional y lo menos importante; entre iguales, lo que va más tarde en el recorrido.
  // Se mira con look(d): en un día de cambio de ciudad incluye la segunda (si no, sacar cualquier cosa de la primera parecería arreglar lo de la otra).
  function culprits(d, ev, n0) {
    const pos = Object.fromEntries(ev.order.map((id, i) => [id, i]));
    const cands = entriesOf(d).filter(e => repairable(e, d)), out = [];
    for (const e of cands) {
      if (!spend()) break;
      const i = S.assign.indexOf(e); S.assign.splice(i, 1);
      let n; try { n = look(d).h.n; } finally { S.assign.splice(i, 0, e); }
      if (n < n0) out.push({ e, gain: n0 - n });
    }
    return out.sort((a, b) => (must.has(a.e.id) - must.has(b.e.id)) || (b.gain - a.gain) || (rank(b.e.id) - rank(a.e.id)) || ((pos[b.e.id] ?? -1) - (pos[a.e.id] ?? -1)));
  }
  function fixDay(d) {
    const tried = new Set();
    for (let step = 0; step < 14; step++) {
      const cur = lookOf(d); if (!cur) return;
      if (!cur.h.n) return;
      const list = culprits(d, cur.ev, cur.h.n).filter(c => !tried.has(c.e));
      if (!list.length) return;
      // primero lo que no pierde nada (pasar de día), después cambiar por otro parecido, y recién al final sacar lo opcional
      const ok = list.some(c => relocate(c.e, d)) || list.some(c => swap(c.e, d)) || list.some(c => drop(c.e, d));
      if (!ok) { list.forEach(c => tried.add(c.e)); if (log.stopped) return; }
    }
  }

  // 4) llegar a tiempo (v58.34). Cada entrada u horario fijado por separado, y todo o nada: si al final no se llega, se deshace lo que se probó
  // (sacar visitas para llegar tarde igual no sirve). Se toca lo agregado de ese día y, si es un cambio de ciudad, de la jornada anterior.
  const lateMin = (d, id) => tardesOf(evalUpTo(d)).find(p => p.rootId === id)?.min || 0;
  function onTime(d, target) {
    if (!lateMin(d, target)) return;
    const from = [d - 1, d].filter(k => inDays.has(k) && J[k].date === J[d].date);
    const before = { entries: S.assign.map(e => [e, { ...e }]), moved: log.moved.length, swapped: log.swapped.length, removed: log.removed.length };
    // se mira desde la primera jornada que se puede tocar: nada de lo que se haga puede dejar otra visita fuera de horario ni atrasar otra reserva
    const measure = () => { const h = look(from[0]).h, min = lateMin(d, target); return { min, n: h.n, others: h.tarde - min }; };
    const m0 = measure(), safe = m => m.n <= m0.n && m.others <= m0.others, para = BY_ID[target].name, tried = new Set();
    for (let step = 0; step < 8 && lateMin(d, target); step++) {
      const now = lateMin(d, target), list = [];
      for (const e of from.flatMap(k => entriesOf(k).filter(x => repairable(x, k)))) {
        if (e.id === target || tried.has(e)) continue;
        if (!spend()) break;
        const i = S.assign.indexOf(e); S.assign.splice(i, 1);
        let m; try { m = measure(); } finally { S.assign.splice(i, 0, e); }
        if (m.min < now && safe(m)) list.push({ e, min: m.min });
      }
      list.sort((a, b) => (must.has(a.e.id) - must.has(b.e.id)) || ((a.min > 0) - (b.min > 0)) || (rank(b.e.id) - rank(a.e.id)) || (a.min - b.min));
      if (!list.length) break;
      const arrives = () => !lateMin(d, target);
      // primero las que solas alcanzan; recién si ninguna se puede tocar, las que solo recortan minutos
      // si se acabaron los cálculos no se saca nada: no se llegó a probar otro día
      const act = l => l.some(c => relocate(c.e, c.e.day, para)) || l.some(c => swap(c.e, c.e.day, para, arrives)) || (!log.stopped && l.some(c => drop(c.e, c.e.day, para)));
      const ok = act(list.filter(c => !c.min)) || act(list.filter(c => c.min));
      if (!ok) { list.forEach(c => tried.add(c.e)); if (log.stopped) break; }
    }
    changed();
    const m = measure();
    if (!m.min && safe(m)) return;
    S.assign = before.entries.map(([e, copy]) => { for (const k of Object.keys(e)) if (!(k in copy)) delete e[k]; return Object.assign(e, copy); });
    log.moved.length = before.moved; log.swapped.length = before.swapped; log.removed.length = before.removed;
    changed();
  }
  // 5) terminar dentro del límite del día (v58.65; OK de Franco para el motor del 30/12/2026, primero para el traslado y después también
  // para la «Hora máxima»). Un día puede tener dos límites: el del traslado (el día de salida de una ciudad: la hora del traslado menos el
  // margen de su medio, lib/transfers.js) y el «Hasta las…» que eligió la persona en el asistente («Hora máxima»). La búsqueda del asistente
  // (lib/autoplan.js) recibe el más temprano de los dos, mira que cada lugar quepa por separado antes de esa hora y que los minutos del día
  // alcancen más o menos, pero no recorre el día entero: medido en la v58.64, el día de salida terminaba después del límite del traslado en
  // 7 de 117 armados (hasta 18 minutos) y después de la «Hora máxima» en 1 de 60 días (11 minutos); en los 8, por la vuelta al alojamiento.
  // Acá se mira con la simulación de siempre (la que dibuja el día y da los avisos «terminás a las…, después de las…» y «Elegiste terminar a
  // las…») y, mientras el día se pase, se toca lo que agregó el asistente: primero lo que con un solo cambio alcanza, y de eso lo opcional y
  // lo menos importante. Igual que en lo demás: pasar a otro día, cambiar por otro parecido (solo si con ese el día entra) y recién al final
  // sacar lo opcional.
  // Lo de siempre no se toca: una entrada, una hora fijada, una excursión, lo que ya tenías. Un imprescindible se puede pasar de día (sigue en
  // el viaje), pero nunca se saca ni se cambia; entre los que solos alcanzan, va último.
  // El día nunca queda sin visitas: si le queda una sola, esa no se saca ni se pasa (solo se la puede cambiar por otra parecida más corta).
  // Todo o nada, como con las reservas: si al final el día se sigue pasando (lo causa una entrada, un imprescindible, algo que ya tenías o la
  // única visita del día), se deshace lo que se probó y el día queda como estaba, con su aviso en pantalla. Un día que entra no se toca.
  // (Como se empieza por lo menos importante, con un exceso muy grande —medido: 150 min o más— puede quedar una sola visita larga que no se
  // puede sacar, aunque otra combinación hubiera entrado: también ahí se deshace todo y el día queda con su aviso, como antes de la v58.65.)
  // Y no se toca de más: cuando hicieron falta varios cambios (ninguno alcanzaba solo y se empezó por lo menos importante), al final vuelve a
  // su lugar lo que, con los demás cambios hechos, ya no hacía falta (mientras alcancen los cálculos: si se corta el tope, queda como está).
  const pasaDe = sim => Math.max(sim.overTransfer || 0, sim.overLimit || 0);   // minutos después del límite (el más temprano de los dos manda)
  const pasaEl = d => { const ev = evalUpTo(d); return ev.order.length ? pasaDe(ev.sim) : 0; };
  function dentroDelLimite(d) {
    const ev0 = evalUpTo(d);
    if (!ev0.order.length || !pasaDe(ev0.sim)) return;
    // para el aviso: por qué se tocó el día. Con los dos límites, el que más se pasa es el más temprano: ese es el que manda
    const motivo = (ev0.sim.overLimit || 0) > (ev0.sim.overTransfer || 0) ? 'limite' : 'traslado';
    const before = { entries: S.assign.map(e => [e, { ...e }]), moved: log.moved.length, swapped: log.swapped.length, removed: log.removed.length };
    // nada de lo que se haga puede dejar otra visita fuera de horario, atrasar una reserva, alargar el día pasadas las 22 h ni correr el
    // límite de la jornada que le sigue ese mismo día (resto)
    const measure = () => { const r = look(d), s = r.ev.sim, on = r.ev.order.length; return { min: on ? pasaDe(s) : 0, n: r.h.n, tarde: r.h.tarde, late: r.h.late, resto: r.h.over - (on ? (s.overTransfer || 0) + (s.overLimit || 0) : 0) }; };
    const m0 = measure(), safe = m => m.n <= m0.n && m.tarde <= m0.tarde && m.late <= m0.late && m.resto <= m0.resto + 1e-6, tried = new Set();
    const setTo = (e, copy) => { for (const k of Object.keys(e)) if (!(k in copy)) delete e[k]; Object.assign(e, copy); };
    const solo = () => entriesOf(d).length <= 1;   // la única visita del día: ni se pasa ni se saca
    const hecho = [];   // lo que se pasó o se sacó en este día (para devolver, al final, lo que no hizo falta)
    const pasa = c => relocate(c.e, d, null, motivo) && !!hecho.push({ e: c.e, list: log.moved, item: log.moved[log.moved.length - 1] });
    const sacadas = new Set();   // lo que este paso sacó de este día: no vuelve cambiándolo por otra visita (quedaría repetido si después se lo devuelve)
    const saca = c => { const i = S.assign.indexOf(c.e), id = c.e.id; if (!drop(c.e, d, null, motivo)) return false; sacadas.add(id); hecho.push({ e: c.e, i, list: log.removed, item: log.removed[log.removed.length - 1] }); return true; };
    for (let step = 0; step < 8 && pasaEl(d); step++) {
      const now = pasaEl(d), list = [];
      for (const e of entriesOf(d).filter(x => repairable(x, d))) {
        if (tried.has(e)) continue;
        if (!spend()) break;
        const i = S.assign.indexOf(e); S.assign.splice(i, 1);
        let m; try { m = measure(); } finally { S.assign.splice(i, 0, e); }
        if (m.min < now && safe(m)) list.push({ e, min: m.min });
      }
      list.sort((a, b) => (must.has(a.e.id) - must.has(b.e.id)) || ((a.min > 0) - (b.min > 0)) || (rank(b.e.id) - rank(a.e.id)) || (a.min - b.min));
      if (!list.length) break;
      const entra = c => () => !pasaEl(d) && !sacadas.has(c.e.id);   // (mientras se prueba el cambio, c.e.id ya es el lugar nuevo)
      // primero las que solas alcanzan; recién si ninguna se puede tocar, las que solo recortan minutos
      // si se acabaron los cálculos no se saca nada: no se llegó a probar otro día
      const act = l => (!solo() && l.some(pasa)) || l.some(c => swap(c.e, d, null, entra(c), motivo)) || (!log.stopped && !solo() && l.some(saca));
      const ok = act(list.filter(c => !c.min)) || act(list.filter(c => c.min));
      if (!ok) { list.forEach(c => tried.add(c.e)); if (log.stopped) break; }
    }
    changed();
    const m = measure();
    if (!m.min && safe(m)) {
      // el día entra. Con un solo cambio no hay nada que devolver (sin él se pasaba); con varios, vuelve lo que ya no hace falta, lo más importante primero
      if (hecho.length > 1) {
        const copyOf = new Map(before.entries);
        for (const h of [...hecho].sort((x, y) => rank(copyOf.get(x.e).id) - rank(copyOf.get(y.e).id))) {
          if (!spend()) break;
          const now = { ...h.e }, gone = !S.assign.includes(h.e);
          setTo(h.e, copyOf.get(h.e)); if (gone) S.assign.splice(Math.min(h.i, S.assign.length), 0, h.e);
          changed();
          const r = measure();
          if (!r.min && safe(r)) { h.list.splice(h.list.indexOf(h.item), 1); continue; }   // con esa visita de vuelta el día entra igual: se queda
          if (gone) S.assign.splice(S.assign.indexOf(h.e), 1);
          setTo(h.e, now); changed();
        }
      }
      return;
    }
    S.assign = before.entries.map(([e, copy]) => { setTo(e, copy); return e; });
    log.moved.length = before.moved; log.swapped.length = before.swapped; log.removed.length = before.removed;
    changed();
  }
  for (const d of days) { fixDay(d); if (log.stopped) break; }
  // primero todo lo anterior y recién después las horas: así, si se acaba el tope de cálculos, no queda sin hacer nada de lo que ya se arreglaba
  for (const d of days) { if (log.stopped) break; for (const p of tardesOf(evalUpTo(d))) onTime(d, p.rootId); }
  // y al final, con los horarios y las reservas ya resueltos, que cada día termine dentro de su límite (v58.65)
  for (const d of days) { if (log.stopped) break; dentroDelLimite(d); }

  // lo que sigue sin entrar en su horario (se calcula de nuevo, sin tope: es lo que se avisa)
  for (const d of days) {
    const ev = evalUpTo(d);
    for (const p of [...problemsOf(ev.sim), ...tardesOf(ev)]) log.left.push({ id: p.rootId, name: (BY_ID[p.rootId] || p.step.it).name, day: d, kind: p.kind, fixed: p.fixed, text: problemText(p, d) });
  }
  const dl = k => 'Día ' + jNum(k);
  const q = n => `«${n}»`;
  const lst = (arr, f) => arr.length <= 3 ? arr.map(f).join(', ').replace(/, ([^,]*)$/, ' y $1') : arr.slice(0, 3).map(f).join(', ') + ` y ${arr.length - 3} más`;
  // lo que se tocó para llegar a una hora fija se cuenta aparte, con su motivo
  const moved = log.moved.filter(m => !m.para && !m.motivo), removed = log.removed.filter(r => !r.para && !r.motivo);
  if (moved.length === 1 || moved.length === 2) for (const m of moved) log.notes.push(`Pasé ${q(m.name)} del ${dl(m.from)} al ${dl(m.to)}: no entraba en su horario.`);
  else if (moved.length) log.notes.push(`Pasé ${moved.length} visitas a otro día porque no entraban en su horario: ${lst(moved, m => `${q(m.name)} (${dl(m.from)} → ${dl(m.to)})`)}.`);
  for (const m of log.moved.filter(x => x.para)) log.notes.push(`Pasé ${q(m.name)} del ${dl(m.from)} al ${dl(m.to)} para llegar a tiempo a ${q(m.para)}.`);
  for (const w of log.swapped.filter(x => !x.motivo)) log.notes.push(w.para ? `Cambié ${q(w.outName)} por ${q(w.inName)} el ${dl(w.day)} para llegar a tiempo a ${q(w.para)}.`
    : `Cambié ${q(w.outName)} por ${q(w.inName)} el ${dl(w.day)}: la primera no entraba en su horario.`);
  if (removed.length === 1) log.notes.push(`Saqué ${q(removed[0].name)} del ${dl(removed[0].day)}: no entraba en su horario y no había otro día ni otro lugar parecido.`);
  else if (removed.length) log.notes.push(`Saqué ${removed.length} visitas que no entraban en su horario y no tenían otro día ni otro lugar parecido: ${lst(removed, r => `${q(r.name)} (${dl(r.day)})`)}.`);
  for (const r of log.removed.filter(x => x.para)) log.notes.push(`Saqué ${q(r.name)} del ${dl(r.day)} para llegar a tiempo a ${q(r.para)}: no había otro día ni otro lugar parecido.`);
  // v58.65: lo que se tocó para que el día termine dentro de su límite, con su motivo (el traslado o la hora que eligió la persona)
  // v58.72: si la hora de terminar es la recomendada (topes: { día: minutos }), no se dice «la hora que elegiste»: se dice cuál es
  const para = (motivo, d) => (motivo === 'traslado' ? 'termine antes de tu traslado' : topes[d] != null ? `termine antes de las ${fmt(topes[d])}` : 'termine a la hora que elegiste');
  const conMotivo = x => x.motivo === 'traslado' || x.motivo === 'limite';
  for (const m of log.moved.filter(conMotivo)) log.notes.push(`Pasé ${q(m.name)} del ${dl(m.from)} al ${dl(m.to)} para que el ${dl(m.from)} ${para(m.motivo, m.from)}.`);
  for (const w of log.swapped.filter(conMotivo)) log.notes.push(`Cambié ${q(w.outName)} por ${q(w.inName)} el ${dl(w.day)} para que ${para(w.motivo, w.day)}.`);
  for (const x of log.removed.filter(conMotivo)) log.notes.push(`Saqué ${q(x.name)} del ${dl(x.day)} para que ${para(x.motivo, x.day)}: no había otro día ni otro lugar parecido.`);
  const fuera = log.left.filter(x => x.kind !== 'tarde');
  if (fuera.length) log.notes.push(`${fuera.length === 1 ? 'Una visita no entra' : fuera.length + ' visitas no entran'} del todo en su horario: ${lst(fuera, x => `${q(x.name)} (${dl(x.day)})`)}. Tocá el día para ver cómo arreglarlo.`);
  for (const x of log.left.filter(y => y.kind === 'tarde')) log.notes.push(`${dl(x.day)}: ${x.text}`);
  return log;
}
