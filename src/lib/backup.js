// =====================================================================
// COPIA DE SEGURIDAD: de un archivo a un viaje propio
// Es distinto de un enlace compartido: acá el viaje es tuyo, así que se restaura TODO lo que la app guarda (horarios, visitas fuera de
// las fechas, progreso del Modo Viaje…). Lo que no sirva (datos rotos, ciudades que ya no existen) no se pierde en silencio:
// queda contado en `dropped` para avisarte.
// =====================================================================
import { BY_ID } from '../data/index.js';
import { freshState, cleanFx, cleanLimits } from './state.js';
import { cleanTripCore } from './share.js';
import { cleanName, cleanNote } from './explore.js';

const B_ST_IDS = ['estimado', 'reservado', 'pagado'], B_CUR_IDS = ['USD', 'EUR', 'GBP', 'CZK'], TK_CURS = ['€', '£', 'US$', 'Kč'];
const MAX_TICKETS = 5000, MAX_NOTES = 5000, MAX_FAVS = 5000, MAX_LIVE = 5000;
const okTime = s => typeof s === 'string' && /^\d{1,2}:\d{2}$/.test(s) && +s.split(':')[0] < 24 && +s.split(':')[1] < 60;
const okIso = s => { if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false; const d = new Date(s + 'T12:00:00'); return !isNaN(d) && d.toISOString().slice(0, 10) === s; };
const KEY = /^[\w:.|-]{1,120}$/;
const plain = o => (o && typeof o === 'object' && !Array.isArray(o) ? Object.entries(o) : []);

// El progreso del Modo Viaje: marcas, días terminados, recorridos recalculados. La simulación nunca se restaura.
export function cleanLive(raw) {
  const out = { sim: null, marks: {}, ended: {}, order: {}, eta: {}, last: {} };
  if (!raw || typeof raw !== 'object') return { out, dropped: 0 };
  let n = 0, dropped = 0;
  const room = () => n++ < MAX_LIVE || (dropped++, false);
  for (const [k, v] of plain(raw.marks)) if (KEY.test(k) && (v === 'done' || v === 'skip') && room()) out.marks[k] = v; else dropped++;
  for (const [k, v] of plain(raw.ended)) if (KEY.test(k) && v === true && room()) out.ended[k] = true; else dropped++;
  for (const [k, v] of plain(raw.last)) if (KEY.test(k) && typeof v === 'string' && v.length < 80 && room()) out.last[k] = v; else dropped++;
  for (const [k, v] of plain(raw.order)) if (KEY.test(k) && Array.isArray(v) && v.length <= 200 && v.every(x => typeof x === 'string' && x.length < 80) && room()) out.order[k] = v; else dropped++;
  // eta: { 'tramo:día': { idLugar: [llegada, inicio, fin, motivo], _t: hora del recálculo } } (lo que arma liveRecalc: números, y un texto con el motivo si no entra)
  for (const [k, v] of plain(raw.eta)) {
    if (!KEY.test(k) || !v || typeof v !== 'object' || Array.isArray(v)) { dropped++; continue; }
    const e = {};
    for (const [r, a] of Object.entries(v)) {
      if (r === '_t') { if (typeof a === 'number' && isFinite(a) && a >= 0 && a <= 1440) e._t = a; else dropped++; continue; }
      if (r.length < 80 && Array.isArray(a) && a.length <= 8 && a.every(x => x == null || typeof x === 'boolean' || (typeof x === 'number' && isFinite(x)) || (typeof x === 'string' && x.length <= 120))) e[r] = a;
      else dropped++;
    }
    if (room()) out.eta[k] = e;
  }
  return { out, dropped };
}

// Un viaje del archivo → { state, dropped } con el estado completo y limpio, o null si no sirve. newUid: cómo se arma un identificador nuevo.
export function restoreTrip(raw, newUid) {
  if (!raw || typeof raw !== 'object') return null;
  const core = cleanTripCore({ trip: raw.trip, assign: raw.assign, customWalks: raw.customWalks, myPlaces: raw.myPlaces, transfers: raw.transfers, cuts: raw.cuts }, { backup: true });
  if (!core) return null;
  const dropped = { ...core.dropped }, drop = (k, n = 1) => { if (n > 0) dropped[k] = (dropped[k] || 0) + n; };
  const st = freshState();
  for (const k of Object.keys(st)) if (k in raw && raw[k] != null && typeof raw[k] === typeof st[k] && Array.isArray(raw[k]) === Array.isArray(st[k])) st[k] = raw[k];
  st.onboarded = true;
  const rc = raw.trip && raw.trip.city;
  st.trip = { city: core.legs.some(l => l.city === rc) ? rc : core.legs[0].city, legs: core.legs, start: core.legs[0].start, days: 0 };
  const used = new Set(core.assign.map(a => a.uid).filter(Boolean));
  st.assign = core.assign.map(a => { const r = { ...a }; if (!r.uid) { let u; do { u = newUid(); } while (used.has(u)); used.add(u); r.uid = u; } return r; });
  st.customWalks = core.customWalks; st.myPlaces = core.myPlaces; st.cuts = core.cuts; st.transfers = core.transfers;
  for (const [k, t] of Object.entries(st.transfers)) {
    const r = (raw.transfers && raw.transfers[k]) || {};
    if (t.skip) continue;
    t.ref = cleanName(r.ref); t.note = cleanNote(r.note).slice(0, 200);
    if (typeof r.price === 'number' && isFinite(r.price) && r.price >= 0 && B_CUR_IDS.includes(r.cur)) { t.price = r.price; t.cur = r.cur; t.pstatus = B_ST_IDS.includes(r.pstatus) ? r.pstatus : 'estimado'; if (cleanFx(r.fx)) t.fx = cleanFx(r.fx); }
  }
  const mineIds = new Set(core.myPlaces.map(p => p.id));
  const rawTk = Array.isArray(raw.tickets) ? raw.tickets : [];
  const tk = rawTk.filter(t => t && typeof t === 'object' && typeof t.id === 'string' && /^[\w.-]{1,40}$/.test(t.id) && typeof t.placeId === 'string'
    && ((BY_ID[t.placeId] && !BY_ID[t.placeId].mine) || mineIds.has(t.placeId)) && okIso(t.date) && okTime(t.time));
  drop('tickets', rawTk.length - tk.length);
  st.tickets = tk.slice(0, MAX_TICKETS).map(t => ({
    id: t.id, placeId: t.placeId, date: t.date, time: t.time, provider: cleanName(t.provider), option: cleanName(t.option), qty: Number.isInteger(t.qty) && t.qty >= 1 && t.qty <= 99 ? t.qty : 1,
    price: typeof t.price === 'number' && isFinite(t.price) && t.price >= 0 ? t.price : null, pv: t.pv === 2 ? 2 : undefined, fx: cleanFx(t.fx) || undefined, cur: TK_CURS.includes(t.cur) ? t.cur : '€', holder: cleanName(t.holder), email: cleanName(t.email), code: cleanName(t.code),
    ...(t.used === true ? { used: true } : {}), files: [] }));
  drop('tickets', tk.length - st.tickets.length);
  const rawNotes = plain(raw.notes).filter(([k, v]) => typeof v === 'string' && k.length < 80);
  st.notes = Object.fromEntries(rawNotes.slice(0, MAX_NOTES).map(([k, v]) => [k, cleanNote(v)])); drop('notes', rawNotes.length - Object.keys(st.notes).length);
  const rawFavs = (Array.isArray(raw.favs) ? raw.favs : []).filter(x => typeof x === 'string' && x.length < 80);
  st.favs = rawFavs.slice(0, MAX_FAVS); drop('favs', rawFavs.length - st.favs.length);
  st.limits = cleanLimits(raw.limits);
  const lv = cleanLive(raw.live); st.live = lv.out; drop('live', lv.dropped);
  const total = Object.values(dropped).reduce((a, b) => a + b, 0);
  return { state: st, dropped, total };
}
