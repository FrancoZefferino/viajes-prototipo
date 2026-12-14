// =====================================================================
// COPIA DE SEGURIDAD: de un archivo a un viaje propio
// Es distinto de un enlace compartido: acá el viaje es tuyo, así que se restaura TODO lo que la app guarda (horarios, visitas fuera de
// las fechas, progreso del Modo Viaje…). Lo que no sirva (datos rotos, ciudades que ya no existen) no se pierde en silencio:
// queda contado en `dropped` para avisarte.
// =====================================================================
import { BY_ID } from '../data/index.js';
import { freshState, cleanFx, cleanLimits, cleanStarts } from './state.js';
import { cleanTripCore, parseBackup, utf8Bytes, MAX_BACKUP, MAX_TRIPS, BACKUP_KIND } from './share.js';
import { cleanName, cleanNote } from './explore.js';
import { CODIGOS, TOKENS } from '../data/monedas.js';

const B_ST_IDS = ['estimado', 'reservado', 'pagado'], B_CUR_IDS = CODIGOS, TK_CURS = TOKENS;   // las 14 monedas de data/monedas.js (en una entrada: el símbolo de siempre o el código)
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

// Los adjuntos de una entrada (solo su ficha: el archivo vive aparte). Sin `have` (copia liviana) no se restaura ninguno.
// Con `have(id)` (copia completa) se conservan las fichas válidas cuyo archivo está en la copia; el resto se cuenta como perdido.
const MAX_FILES_PER_TICKET = 50, FILE_MAX = 15 * 1048576;
const fileName = s => String(s || '').replace(/<[^>]*>/g, '').replace(/[<>"`\\\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 120);
export function cleanFileMetas(raw, have) {
  const list = Array.isArray(raw) ? raw : [];
  if (typeof have !== 'function') return { files: [], dropped: 0 };
  const files = []; let dropped = 0; const seen = new Set();
  for (const f of list) {
    const ok = f && typeof f === 'object' && typeof f.id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(f.id) && !seen.has(f.id) && (f.k === 'pdf' || f.k === 'img')
      && Number.isFinite(f.size) && f.size >= 0 && f.size <= FILE_MAX && files.length < MAX_FILES_PER_TICKET && have(f.id);
    if (!ok) { dropped++; continue; }
    seen.add(f.id);
    files.push({ id: f.id, name: fileName(f.name) || (f.k === 'pdf' ? 'entrada.pdf' : 'foto'), type: typeof f.type === 'string' && /^[\w.+-]{1,40}\/[\w.+-]{1,60}$/.test(f.type) ? f.type : (f.k === 'pdf' ? 'application/pdf' : 'image/jpeg'), size: Math.round(f.size), k: f.k });
  }
  return { files, dropped };
}

// Un viaje del archivo → { state, dropped } con el estado completo y limpio, o null si no sirve. newUid: cómo se arma un identificador nuevo.
// opts.have: ver cleanFileMetas (copia completa con adjuntos).
export function restoreTrip(raw, newUid, opts = {}) {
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
  let lostFiles = 0;
  st.tickets = tk.slice(0, MAX_TICKETS).map(t => { const cf = cleanFileMetas(t.files, opts.have); lostFiles += cf.dropped; return ({
    id: t.id, placeId: t.placeId, date: t.date, time: t.time, provider: cleanName(t.provider), option: cleanName(t.option), qty: Number.isInteger(t.qty) && t.qty >= 1 && t.qty <= 99 ? t.qty : 1,
    price: typeof t.price === 'number' && isFinite(t.price) && t.price >= 0 ? t.price : null, pv: t.pv === 2 ? 2 : undefined, fx: cleanFx(t.fx) || undefined, cur: TK_CURS.includes(t.cur) ? t.cur : '€', holder: cleanName(t.holder), email: cleanName(t.email), code: cleanName(t.code),
    ...(t.used === true ? { used: true } : {}), files: cf.files }); });
  drop('tickets', tk.length - st.tickets.length);
  if (opts.have) drop('files', lostFiles);
  const rawNotes = plain(raw.notes).filter(([k, v]) => typeof v === 'string' && k.length < 80);
  st.notes = Object.fromEntries(rawNotes.slice(0, MAX_NOTES).map(([k, v]) => [k, cleanNote(v)])); drop('notes', rawNotes.length - Object.keys(st.notes).length);
  const rawFavs = (Array.isArray(raw.favs) ? raw.favs : []).filter(x => typeof x === 'string' && x.length < 80);
  st.favs = rawFavs.slice(0, MAX_FAVS); drop('favs', rawFavs.length - st.favs.length);
  st.limits = cleanLimits(raw.limits);
  st.starts = cleanStarts(raw.starts);
  const lv = cleanLive(raw.live); st.live = lv.out; drop('live', lv.dropped);
  const total = Object.values(dropped).reduce((a, b) => a + b, 0);
  return { state: st, dropped, total, dups: core.dups || [] };
}

/* ---------------- guardar: dividir, comprobar y entregar solo lo que se puede volver a leer ---------------- */
// trips: [{ name, state }] → { ok: true, parts: [{ json, bytes, n, names }], trips, bytes } | { ok: false, reason: 'vacio' | 'viaje-grande', name? }
// Un solo archivo si entra (hasta 500 viajes y 40 MB reales); si no, varias partes, cada una entera y restaurable por separado.
// Nunca recorta ni pide borrar viajes. El tamaño se mide en bytes UTF-8 exactos del texto que se entrega.
export function planBackup(trips, { settings = {}, version = '', at, maxBytes = MAX_BACKUP, maxTrips = MAX_TRIPS, setId } = {}) {
  if (!trips || !trips.length) return { ok: false, reason: 'vacio' };
  const atIso = at || new Date().toISOString();
  const head = part => JSON.stringify({ kind: BACKUP_KIND, v: 1, app: 'Belanco', version, at: atIso, settings, ...(part ? { part } : {}), trips: [] }).slice(0, -2);   // …"trips":[
  const pieces = trips.map(t => { const j = JSON.stringify(t); return { j, b: utf8Bytes(j), name: t.name }; });
  const SEP = 2, TAIL = 3;   // ",\n" entre viajes y "\n]}" al final
  const make = (chunk, part) => ({ json: head(part) + '\n' + chunk.map(c => c.j).join(',\n') + '\n]}', n: chunk.length, names: chunk.map(c => c.name) });
  const single = utf8Bytes(head(null)) + 1 + pieces.reduce((a, c) => a + c.b, 0) + SEP * (pieces.length - 1) + TAIL;
  if (pieces.length <= maxTrips && single <= maxBytes) {
    const p = make(pieces, null); p.bytes = utf8Bytes(p.json);
    return { ok: true, parts: [p], trips: pieces.length, bytes: p.bytes };
  }
  const set = setId || 's' + Date.now().toString(36);
  const hb = utf8Bytes(head({ n: 99999, of: 99999, set })) + 1 + TAIL;   // con margen para el número de parte
  if (hb >= maxBytes) return { ok: false, reason: 'grande' };
  const chunks = []; let cur = [], size = hb;
  for (const c of pieces) {
    if (hb + c.b > maxBytes) return { ok: false, reason: 'viaje-grande', name: c.name };
    if (cur.length && (cur.length >= maxTrips || size + SEP + c.b > maxBytes)) { chunks.push(cur); cur = []; size = hb; }
    size += c.b + (cur.length ? SEP : 0); cur.push(c);
  }
  chunks.push(cur);
  const parts = chunks.map((ch, i) => { const p = make(ch, { n: i + 1, of: chunks.length, set }); p.bytes = utf8Bytes(p.json); return p; });
  return { ok: true, parts, trips: pieces.length, bytes: parts.reduce((a, p) => a + p.bytes, 0) };
}
// Lo que la restauración de esta misma versión haría con las partes: { ok, unreadable, lost: { tipo: cantidad }, total }
// ok solo si cada parte se acepta, tiene todos sus viajes y no se pierde ni un dato.
export function verifyBackup(plan, newUid, opts = {}, have = null) {
  const out = { ok: true, unreadable: 0, lost: {}, total: 0, rejected: [] };
  plan.parts.forEach((p, i) => {
    const r = parseBackup(p.json, opts);
    if (typeof r === 'string') { out.ok = false; out.rejected.push({ part: i + 1, reason: r }); return; }
    if (r.trips.length !== p.n) { out.ok = false; out.rejected.push({ part: i + 1, reason: 'cantidad' }); }
    for (const t of r.trips) {
      const res = restoreTrip(t.state, newUid, have ? { have } : {});
      if (!res) { out.unreadable++; out.ok = false; continue; }
      for (const [k, n] of Object.entries(res.dropped)) if (n) { out.lost[k] = (out.lost[k] || 0) + n; out.total += n; out.ok = false; }
    }
  });
  return out;
}
