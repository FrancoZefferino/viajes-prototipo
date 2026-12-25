// =====================================================================
// COMPARTIR EL ITINERARIO Y COPIA DE SEGURIDAD
// · Texto y PDF: salen de un «modelo» del itinerario que arma main.js (días, paradas, horas, traslados).
// · Enlace de solo lectura: el itinerario viaja DENTRO del enlace (después del #), comprimido. No pasa por ningún servidor:
//   el navegador no manda lo que va después del # cuando pide la página.
// · Copia de seguridad: un archivo .json con tus viajes.
// Todo lo que llega de afuera (un enlace, un archivo) se limpia acá antes de usarse: fechas, ciudades, lugares y tamaños.
// =====================================================================
import { CITIES } from '../data/cities.js';
import { BY_ID } from '../data/index.js';
import { KINDS } from './transfers.js';
import { buildJourneys } from './trip.js';
import { cleanName, cleanNote } from './explore.js';
import { cleanPause, pauseLabel } from './pausas.js';
import { fmt } from './utils.js';

export const HASH = 'viaje';
export const PAYLOAD_V = 1;
const MAX_URL = 40000, MAX_JSON = 400000;

/* ---------------- limpieza de lo que llega de afuera ---------------- */
const ISO = /^\d{4}-\d{2}-\d{2}$/, ID = /^[A-Za-z0-9._-]{1,64}$/, TIME = /^\d{1,2}:\d{2}$/;
const isIso = s => { if (typeof s !== 'string' || !ISO.test(s)) return false; const d = new Date(s + 'T12:00:00'); return !isNaN(d) && d.toISOString().slice(0, 10) === s; };
const isTime = s => typeof s === 'string' && TIME.test(s) && +s.split(':')[0] < 24 && +s.split(':')[1] < 60;
const num = (x, lo, hi) => (typeof x === 'number' && isFinite(x) && x >= lo && x <= hi ? x : null);
const days = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
const cityOk = id => CITIES.some(c => c.id === id && c.ready);
const OWN_CATS = ['monumento', 'museo', 'parque', 'restaurante', 'tienda'];
const KIND_IDS = KINDS.map(k => k[0]);
const LIM = { link: { legs: 12, legDays: 60, assign: 600, mine: 100, walks: 60, transfers: 20, cuts: 80 }, backup: { legs: 60, legDays: 60, assign: 6000, mine: 1000, walks: 600, transfers: 200, cuts: 2000 } };
export const OUT_OF_TRIP = 9999;   // día que usa la app para «fuera de las fechas del viaje» (ver editLegs)
const UID = /^[A-Za-z0-9_-]{1,40}$/;

// Un viaje (con la forma del estado de la app) → solo lo que se puede usar sin riesgo. null = no sirve.
// Devuelve { name, legs, assign, customWalks, myPlaces, transfers, cuts, dropped, dups }  (dups: lugares que venían repetidos el mismo día y quedaron en una sola visita)
// · modo enlace (por defecto): lo mínimo para mostrar un itinerario ajeno. Límites ajustados.
// · modo copia (backup: true): todo lo que la app guarda de un viaje propio. Nada se recorta sin avisar: lo que no sirva queda contado en dropped.
export function cleanTripCore(o, { keepHotel = true, backup = false } = {}) {
  if (!o || typeof o !== 'object') return null;
  const L = backup ? LIM.backup : LIM.link, dropped = {};
  const drop = (k, n = 1) => { dropped[k] = (dropped[k] || 0) + n; };
  const trip = o.trip && typeof o.trip === 'object' ? o.trip : {};
  const legs = [], seen = new Set();
  const rawLegs = Array.isArray(trip.legs) ? trip.legs : [];
  if (rawLegs.length > L.legs) drop('legs', rawLegs.length - L.legs);
  for (const l of rawLegs.slice(0, L.legs)) {
    if (!l || !cityOk(l.city) || !isIso(l.start) || !isIso(l.end) || l.end < l.start || days(l.start, l.end) + 1 > L.legDays) { drop('legs'); continue; }
    let id = typeof l.id === 'string' && ID.test(l.id) && !seen.has(l.id) ? l.id : 'L' + (legs.length + 1) + 'x' + Math.random().toString(36).slice(2, 5);
    seen.add(id);
    const h = l.hotel, hotel = keepHotel && h && typeof h === 'object' && num(h.lat, -90, 90) != null && num(h.lng, -180, 180) != null
      ? { lat: h.lat, lng: h.lng, label: cleanName(h.label) || 'Alojamiento' } : null;
    legs.push({ id, city: l.city, start: l.start, end: l.end, hotel });
  }
  if (!legs.length) return null;
  legs.sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end));
  const J = buildJourneys(legs), legIds = new Set(legs.map(l => l.id));
  // lugares propios: no pueden pisar un lugar que ya trae la app
  const myPlaces = [], mineIds = new Set();
  const rawMine = Array.isArray(o.myPlaces) ? o.myPlaces : [];
  if (rawMine.length > L.mine) drop('mine', rawMine.length - L.mine);
  for (const p of rawMine.slice(0, L.mine)) {
    if (!p || typeof p.id !== 'string' || !/^u[a-z0-9]{2,24}$/.test(p.id) || (BY_ID[p.id] && !BY_ID[p.id].mine) || mineIds.has(p.id)) { drop('mine'); continue; }
    const name = cleanName(p.name);
    if (!name || !cityOk(p.city) || num(p.lat, -90, 90) == null || num(p.lng, -180, 180) == null) { drop('mine'); continue; }
    mineIds.add(p.id);
    myPlaces.push({ id: p.id, city: p.city, name, cat: OWN_CATS.includes(p.cat) ? p.cat : 'monumento', lat: p.lat, lng: p.lng,
      visit: num(p.visit, 5, 600) || 60, price: backup ? num(p.price, 0, 100000) : null, note: backup ? cleanNote(p.note).slice(0, 300).trim() : '' });   // en un enlace nunca viaja precio ni nota
  }
  const builtin = id => typeof id === 'string' && BY_ID[id] && !BY_ID[id].mine && !BY_ID[id].custom && !BY_ID[id].virtual;
  const customWalks = [], cwIds = new Set();
  const rawWalks = Array.isArray(o.customWalks) ? o.customWalks : [];
  if (rawWalks.length > L.walks) drop('walks', rawWalks.length - L.walks);
  for (const c of rawWalks.slice(0, L.walks)) {
    if (!c || typeof c.id !== 'string' || !ID.test(c.id) || BY_ID[c.id] && !BY_ID[c.id].custom || cwIds.has(c.id) || !builtin(c.from) || !builtin(c.to) || BY_ID[c.from].city !== BY_ID[c.to].city) { drop('walks'); continue; }
    cwIds.add(c.id); customWalks.push({ id: c.id, from: c.from, to: c.to });
  }
  const cityOfItem = id => mineIds.has(id) ? myPlaces.find(p => p.id === id).city : cwIds.has(id) ? BY_ID[customWalks.find(c => c.id === id).from].city : builtin(id) ? BY_ID[id].city : null;
  const assign = [], uids = new Set();
  const rawAssign = Array.isArray(o.assign) ? o.assign : [];
  if (rawAssign.length > L.assign) drop('assign', rawAssign.length - L.assign);
  for (const a of rawAssign.slice(0, L.assign)) {
    if (!a || typeof a.id !== 'string' || !Number.isInteger(a.day) || a.day < 0) { drop('assign'); continue; }
    const inTrip = a.day < J.length;
    if (!inTrip && !(backup && a.day === OUT_OF_TRIP)) { drop('assign'); continue; }   // en un enlace solo viajan las visitas que caen en un día del viaje
    const c = cityOfItem(a.id);
    if (!c || (inTrip && c !== J[a.day].city)) { drop('assign'); continue; }
    const r = { id: a.id, day: a.day };
    if (isTime(a.time)) r.time = a.time;
    if (a.outside === true) r.outside = true;
    const pz = cleanPause(a.pause);   // v58.52: la pausa de después de este lugar (una que no vale se descarta; no cuenta como dato perdido)
    if (pz) r.pause = pz;
    if (backup) {
      if (isTime(a.after)) r.after = a.after;
      if (a.auto === true) r.auto = true;
      if (typeof a.uid === 'string' && UID.test(a.uid) && !uids.has(a.uid)) { r.uid = a.uid; uids.add(a.uid); }
    }
    assign.push(r);
  }
  // El mismo lugar dos veces el mismo día (la pantalla no lo permite: solo llega con una copia vieja o un enlace armado a mano) es UNA visita.
  // Queda la que el plan ya estaba usando (la última con hora fija; si ninguna la tiene, la última) y lo que se saca se informa en dups.
  // No cuenta como dato perdido (dropped): la copia de seguridad no se bloquea por esto. Las entradas (otro apartado) no se tocan.
  const dups = [];
  {
    const groups = new Map();
    assign.forEach((a, i) => { const k = a.id + '|' + a.day; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(i); });
    const out = new Set();
    for (const idx of groups.values()) {
      if (idx.length < 2) continue;
      const keep = [...idx].reverse().find(i => assign[i].time) ?? idx[idx.length - 1];
      const lost = idx.filter(i => i !== keep);
      const conPausa = [...idx].reverse().find(i => assign[i].pause);   // la pausa que el día ya usaba: la última del grupo (lo mismo que hace el armado)
      if (conPausa != null) assign[keep].pause = assign[conPausa].pause;
      lost.forEach(i => out.add(i));
      dups.push({ id: assign[keep].id, day: assign[keep].day, kept: { time: assign[keep].time || null }, lost: lost.map(i => ({ time: assign[i].time || null })) });
    }
    if (out.size) { const rest = assign.filter((a, i) => !out.has(i)); assign.length = 0; assign.push(...rest); }
  }
  const transfers = {};
  const rawTr = Object.entries(o.transfers && typeof o.transfers === 'object' ? o.transfers : {});
  if (rawTr.length > L.transfers) drop('transfers', rawTr.length - L.transfers);
  for (const [k, t] of rawTr.slice(0, L.transfers)) {
    const [a, b] = k.split('>');
    if (!legIds.has(a) || !legIds.has(b) || !t || typeof t !== 'object') { drop('transfers'); continue; }
    if (t.skip === true) { transfers[k] = { skip: true }; continue; }
    if (KIND_IDS.includes(t.type) && isTime(t.depT) && isTime(t.arrT) && (t.arrDate == null || isIso(t.arrDate))) transfers[k] = { type: t.type, depT: t.depT, arrT: t.arrT, ...(t.arrDate ? { arrDate: t.arrDate } : {}), ref: '', note: '' };
    else drop('transfers');
  }
  const cuts = {};
  const rawCuts = Object.entries(o.cuts && typeof o.cuts === 'object' ? o.cuts : {});
  if (rawCuts.length > L.cuts) drop('cuts', rawCuts.length - L.cuts);
  for (const [k, c] of rawCuts.slice(0, L.cuts)) {
    const [lid, n] = k.split(':');
    if (!legIds.has(lid) || !/^\d{1,3}$/.test(n || '') || !c || ![c.s, c.a, c.b, c.e].every(x => Number.isInteger(x) && x >= 0 && x <= 1800) || !(c.s < c.a && c.a < c.b && c.b < c.e)) { drop('cuts'); continue; }
    cuts[k] = { s: c.s, a: c.a, b: c.b, e: c.e };
  }
  return { name: cleanName(o.name || ''), legs, assign, customWalks, myPlaces, transfers, cuts, dropped, dups };
}

// Lo que se comparte con un enlace: SOLO lo del itinerario. Lugares propios únicamente los que están en el recorrido (nombre y ubicación;
// nunca nota ni precio), paseos propios solo si se usan, sin alojamiento salvo que se pida. Lo privado ni siquiera entra al enlace.
export function publicCore(st, name, withHotel) {
  const K = st.trip.days, assign = (st.assign || []).filter(a => a.day < K), used = new Set(assign.map(a => a.id));
  return cleanTripCore({ name, trip: { legs: st.trip.legs }, assign,
    customWalks: (st.customWalks || []).filter(c => used.has(c.id)),
    myPlaces: (st.myPlaces || []).filter(p => used.has(p.id)).map(p => ({ id: p.id, city: p.city, name: p.name, cat: p.cat, lat: p.lat, lng: p.lng, visit: p.visit })),
    transfers: st.transfers, cuts: st.cuts }, { keepHotel: !!withHotel });
}

/* ---------------- el enlace ---------------- */
const b64u = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = t => { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/')), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
const canZip = () => typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';
async function pipe(stream, bytes, cap) {
  const w = stream.writable.getWriter(); w.write(bytes).catch(() => {}); w.close().catch(() => {});
  const r = stream.readable.getReader(), chunks = []; let n = 0;
  for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (cap && n > cap) { r.cancel().catch(() => {}); throw new Error('grande'); } chunks.push(value); }
  const out = new Uint8Array(n); let o = 0; for (const c of chunks) { out.set(c, o); o += c.length; }
  return out;
}
// El viaje que se comparte. core = lo que devuelve cleanTripCore; shown = los días tal como se ven (para mostrarlos sin recalcular)
export function toPayload(core, shown) {
  return { v: PAYLOAD_V, name: core.name, legs: core.legs, assign: core.assign, walks: core.customWalks, mine: core.myPlaces, transfers: core.transfers, cuts: core.cuts,
    // visita = [lugar, desde, hasta, 1 si va «por fuera»]; los días pueden traer sus traslados (tr) y el alojamiento (hotel, solo si se eligió compartirlo)
    // v58.52: si después de la visita hay una pausa, siguen sus minutos y su nombre: [lugar, desde, hasta, 0 o 1, minutos, nombre?]
    // (una versión anterior de la app lee los primeros datos y sigue andando: muestra el día sin las pausas)
    days: shown.map(d => ({ date: d.date, city: d.city, ...(d.transfers && d.transfers.length ? { tr: d.transfers } : {}), ...(d.hotel ? { hotel: d.hotel } : {}),
      stops: d.stops.map(stopOut) })) };
}
function stopOut(x) {
  const pz = cleanPause(x.pause);
  if (pz) return [x.id, x.fromM, x.toM, x.outside ? 1 : 0, pz.m, ...(pz.n ? [pz.n] : [])];
  return x.outside ? [x.id, x.fromM, x.toM, 1] : [x.id, x.fromM, x.toM];
}
// Texto corto de afuera: sin caracteres de control, espacios juntos y con tope
const txt = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '');
export async function encodeLink(payload) {
  const raw = new TextEncoder().encode(JSON.stringify(payload));
  let tag = 'p', bytes = raw;
  if (canZip()) { try { bytes = await pipe(new CompressionStream('deflate-raw'), raw); tag = 'z'; } catch (e) { bytes = raw; tag = 'p'; } }
  const base = location.origin + location.pathname.replace(/index\.html$/, '');
  return `${base}#${HASH}=${tag}.${b64u(bytes)}`;
}
// Lo que viene después del # → { core, days, v } o un texto con el motivo si no se pudo ('formato' | 'navegador' | 'grande' | 'ciudades')
// prepare(ciudades) (v58.8): se espera entre leer el enlace y validarlo; es donde la app baja las ciudades que el enlace usa. Si devuelve false o falla → 'ciudades'.
export async function decodeLink(hash, { prepare } = {}) {
  const m = new RegExp('^#?' + HASH + '=([zp])\\.([A-Za-z0-9_-]+)$').exec(String(hash || ''));
  if (!m || hash.length > MAX_URL) return 'formato';
  let raw;
  try {
    const bytes = unb64u(m[2]);
    if (m[1] === 'z') { if (!canZip()) return 'navegador'; raw = await pipe(new DecompressionStream('deflate-raw'), bytes, MAX_JSON); }
    else raw = bytes;
    if (raw.length > MAX_JSON) return 'grande';
  } catch (e) { return e && e.message === 'grande' ? 'grande' : 'formato'; }
  let o;
  try { o = JSON.parse(new TextDecoder().decode(raw)); } catch (e) { return 'formato'; }
  if (!o || typeof o !== 'object' || o.v !== PAYLOAD_V) return 'formato';
  if (typeof prepare === 'function') {
    const dePrimeras = x => (Array.isArray(x) ? x.slice(0, 60) : []);
    const ciudades = [...new Set([...dePrimeras(o.legs), ...dePrimeras(o.mine)].map(x => x && x.city).filter(c => typeof c === 'string'))];
    try { if ((await prepare(ciudades)) === false) return 'ciudades'; } catch (e) { return 'ciudades'; }
  }
  const core = cleanTripCore({ name: o.name, trip: { legs: o.legs }, assign: o.assign, customWalks: o.walks, myPlaces: o.mine, transfers: o.transfers, cuts: o.cuts });
  if (!core) return 'formato';
  // los días que se muestran: solo fechas y ciudades del viaje, y lugares que existen
  const mine = new Map(core.myPlaces.map(p => [p.id, p]));
  const shown = [];
  for (const d of (Array.isArray(o.days) ? o.days : []).slice(0, 400)) {
    if (!d || !isIso(d.date) || !core.legs.some(l => l.city === d.city && d.date >= l.start && d.date <= l.end)) continue;
    const stops = [];
    for (const s of (Array.isArray(d.stops) ? d.stops : []).slice(0, 60)) {
      if (!Array.isArray(s) || typeof s[0] !== 'string') continue;
      const it = mine.get(s[0]) || (BY_ID[s[0]] && !BY_ID[s[0]].mine && !BY_ID[s[0]].custom ? BY_ID[s[0]] : null) || core.customWalks.find(c => c.id === s[0]);
      if (!it) continue;
      const name = it.name || (it.from && BY_ID[it.from] && BY_ID[it.to] ? `Paseo a pie: ${BY_ID[it.from].name} → ${BY_ID[it.to].name}` : '');
      if (!name) continue;
      const pz = cleanPause({ m: s[4], n: s[5] });
      stops.push({ id: s[0], name, fromM: num(s[1], 0, 2000), toM: num(s[2], 0, 2400), ...(s[3] === 1 ? { outside: true } : {}), ...(pz ? { pause: pz } : {}) });
    }
    const tr = (Array.isArray(d.tr) ? d.tr : []).map(x => txt(x, 200)).filter(Boolean).slice(0, 8), hotel = txt(d.hotel, 80);
    shown.push({ date: d.date, city: d.city, stops, ...(tr.length ? { tr } : {}), ...(hotel ? { hotel } : {}) });
  }
  return { core, shown };
}

// Arma el enlace Y lo prueba: lo abre como lo abriría quien lo recibe y compara. Solo entrega un enlace que se ve completo.
// → { ok: true, url } | { ok: false, reason: 'recortado' (el límite del enlace deja cosas afuera) | 'largo' | 'incompleto' | 'navegador', dropped? }
export async function makeLink(core, shown) {
  if (!core) return { ok: false, reason: 'incompleto' };
  const dropped = Object.fromEntries(Object.entries(core.dropped || {}).filter(([, n]) => n));
  if (Object.keys(dropped).length) return { ok: false, reason: 'recortado', dropped };
  let url; try { url = await encodeLink(toPayload(core, shown)); } catch (e) { return { ok: false, reason: 'incompleto' }; }
  const frag = url.slice(url.indexOf('#'));
  if (frag.length > MAX_URL) return { ok: false, reason: 'largo' };
  const back = await decodeLink(frag);
  if (typeof back === 'string') return { ok: false, reason: back === 'grande' ? 'largo' : back === 'navegador' ? 'navegador' : 'incompleto' };
  const c = back.core, same = (a, b) => Object.keys(a || {}).length === Object.keys(b || {}).length;
  const nStops = l => l.reduce((a, d) => a + d.stops.length, 0);
  const ok = Object.keys(c.dropped || {}).filter(k => c.dropped[k]).length === 0 && c.legs.length === core.legs.length && c.assign.length === core.assign.length && c.myPlaces.length === core.myPlaces.length
    && c.customWalks.length === core.customWalks.length && same(c.transfers, core.transfers) && same(c.cuts, core.cuts) && back.shown.length === shown.length && nStops(back.shown) === nStops(shown);
  return ok ? { ok: true, url } : { ok: false, reason: 'incompleto' };
}

/* ---------------- las paradas de un día, como se comparten ---------------- */
// De los pasos de un día ya calculado salen sus paradas para el texto, el PDF y el enlace.
//   pauseAt:  Map(paso → la pausa que va después, como la devuelve dayPauses: { m, n?, from, to }) · ticketOf(paso) → la hora de su entrada, o null
// Un tramo que continúa un paseo no es una parada nueva: estira la hora de fin de la anterior (así desde la v39). Salvo que la anterior tenga una pausa
// (v58.52): la pausa va entre los dos, así que el tramo que sigue es una parada más (el paseo, otra vez). Si no, la pausa quedaba «adentro» de la parada,
// la vista del enlace la mostraba a otra hora y la del paseo pisaba la del lugar (lo encontró la revisión independiente, 25/12/2026).
// Así, toda pausa empieza cuando termina su parada (toM): es lo que dibuja quien abre el enlace.
export function shareStops(steps, pauseAt = new Map(), ticketOf = () => null) {
  const stops = [];
  steps.forEach((s, i) => {
    const last = stops[stops.length - 1], sigue = !!(s.it.virtual && !s.it.first);
    if (sigue && !last) return;
    if (sigue && !last.pause) { last.toM = Math.round(s.end); last.to = fmt(s.end); }
    else {
      const root = BY_ID[s.it.parent] || s.it;
      stops.push({ id: root.id, name: root.name, fromM: Math.round(s.start), toM: Math.round(s.end), from: fmt(s.start), to: fmt(s.end), outside: !!s.outside, ticket: sigue ? null : ticketOf(s) });
    }
    const x = pauseAt.get(i);
    if (x) stops[stops.length - 1].pause = { m: x.m, ...(x.n ? { n: x.n } : {}), from: fmt(x.from), to: fmt(x.to), label: pauseLabel(x) };   // m y n viajan en el enlace; from, to y label van al texto y al PDF
  });
  return stops;
}

/* ---------------- texto y PDF ---------------- */
const stopLine = s => `${s.from}${s.to && s.to !== s.from ? '–' + s.to : ''}  ${s.name}${s.outside ? ' (por fuera)' : ''}${s.ticket ? ` · entrada ${s.ticket}` : ''}`;
// v58.52: la pausa de después de una parada va en su propio renglón, entre los dos lugares: «12:00–12:30  Pausa · Tomar un café»
const pauseLine = p => `${p.from}–${p.to}  ${p.label}`;
// m = { title, sub, days: [{ label, dateTxt, city, hotel, free, cut, stops: [{ name, from, to, ticket, outside, pause: { from, to, label } }], transfers: [text] }] }
//   cut: la pausa por horario de ese día, ya redactada («Pausa de 12:00 a 16:00»), si tiene.
export function modelToText(m) {
  const L = [m.title, m.sub, ''];
  for (const d of m.days) {
    L.push(`${d.label} · ${d.city}${d.dateTxt ? ' · ' + d.dateTxt : ''}`);
    if (d.hotel) L.push(`Alojamiento: ${d.hotel}`);
    if (d.free) L.push('Día libre');
    if (d.cut) L.push(d.cut);
    d.stops.forEach(s => { L.push('• ' + stopLine(s)); if (s.pause) L.push('• ' + pauseLine(s.pause)); });
    (d.transfers || []).forEach(t => L.push('→ ' + t));
    L.push('');
  }
  L.push('Hecho con Belanco');
  return L.join('\n');
}
export function modelToBlocks(m) {
  const B = [{ t: 'h1', text: m.title }, { t: 'meta', text: m.sub }, { t: 'rule' }];
  for (const d of m.days) {
    B.push({ t: 'h2', text: `${d.label} · ${d.city}${d.dateTxt ? ' · ' + d.dateTxt : ''}` });
    if (d.hotel) B.push({ t: 'note', text: `Alojamiento: ${d.hotel}`, bullet: false });
    if (d.free) B.push({ t: 'note', text: 'Día libre', bullet: false });
    if (d.cut) B.push({ t: 'note', text: d.cut, bullet: false });
    d.stops.forEach(s => { B.push({ t: 'li', text: stopLine(s) }); if (s.pause) B.push({ t: 'li', text: pauseLine(s.pause) }); });
    (d.transfers || []).forEach(t => B.push({ t: 'li', text: t, color: '#1971C2' }));
  }
  B.push({ t: 'sp', h: 14 }, { t: 'meta', text: 'Los horarios y tiempos de traslado son estimados. Confirmá aperturas y reservas antes de salir.' });
  return B;
}
// Nombre de archivo seguro (solo letras, números, espacios, punto, guion y guion bajo)
export const fileSafe = s => String(s || 'viaje').normalize('NFC').replace(/[^\p{L}\p{N} ._-]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'viaje';

/* ---------------- copia de seguridad ---------------- */
export const BACKUP_KIND = 'easy-tripsy-copia';
// Los MISMOS límites valen al guardar y al restaurar: una copia que la app genera siempre se puede volver a leer.
export const MAX_BACKUP = 40 * 1048576;   // bytes REALES del archivo (UTF-8), no cantidad de letras
export const MAX_TRIPS = 500;
const enc = typeof TextEncoder === 'function' ? new TextEncoder() : null;
export const utf8Bytes = s => (enc ? enc.encode(s).length : unescape(encodeURIComponent(s)).length);
// ¿Entra un archivo de esta medida y con esta cantidad de viajes? null = entra; si no, el motivo ('grande' | 'muchos')
export function backupFits(bytes, nTrips, { maxBytes = MAX_BACKUP, maxTrips = MAX_TRIPS } = {}) {
  if (bytes > maxBytes) return 'grande';
  if (nTrips > maxTrips) return 'muchos';
  return null;
}
// trips: [{ name, state }] (el estado de cada viaje tal como está guardado). Las entradas van sin archivos adjuntos (esos quedan en el dispositivo).
// part: { n, of, set } cuando la copia se divide en varios archivos.
export function buildBackup(trips, settings, version, part) {
  return { kind: BACKUP_KIND, v: 1, app: 'Belanco', version, at: new Date().toISOString(), settings: settings || {}, ...(part ? { part } : {}), trips };
}
// El texto de un archivo → { trips: [{ name, state }], settings, part } o el motivo ('grande' | 'formato' | 'vacio')
export function parseBackup(text, { maxBytes = MAX_BACKUP, maxTrips = MAX_TRIPS } = {}) {
  if (typeof text !== 'string') return 'formato';
  if (text.length > maxBytes || (text.length * 3 > maxBytes && utf8Bytes(text) > maxBytes)) return 'grande';   // se mide el archivo de verdad (acentos y emojis ocupan más de una letra)
  let o; try { o = JSON.parse(text); } catch (e) { return 'formato'; }
  if (!o || typeof o !== 'object' || o.kind !== BACKUP_KIND || o.v !== 1 || !Array.isArray(o.trips)) return 'formato';
  if (o.trips.length > maxTrips) return 'grande';
  const trips = o.trips.filter(t => t && typeof t === 'object' && t.state && typeof t.state === 'object').map(t => ({ name: cleanName(t.name || ''), state: t.state }));
  if (!trips.length) return 'vacio';
  const pt = o.part && typeof o.part === 'object' ? o.part : null;
  const part = pt && Number.isInteger(pt.n) && Number.isInteger(pt.of) && pt.n >= 1 && pt.of >= pt.n && pt.of <= 10000 ? { n: pt.n, of: pt.of, set: typeof pt.set === 'string' && SET_ID.test(pt.set) ? pt.set : '' } : null;   // set: de qué copia es la parte (vacío en copias de versiones anteriores)
  return { trips, settings: o.settings && typeof o.settings === 'object' ? o.settings : {}, part };
}
const SET_ID = /^[A-Za-z0-9_-]{1,40}$/;
// Las partes elegidas al restaurar (cada una { n, of, set }) → las copias que quedaron incompletas: [{ set, of, got, missing }].
// Las partes de una misma copia comparten el identificador (set); en copias de versiones anteriores, que no lo tienen, se agrupan por cantidad de partes.
// Sin partes, o con todas las de cada copia, devuelve [].
export function missingParts(parts) {
  if (!Array.isArray(parts)) return [];
  const groups = new Map();
  for (const p of parts) {
    if (!p || typeof p !== 'object' || !Number.isInteger(p.n) || !Number.isInteger(p.of) || p.n < 1 || p.of < p.n) continue;
    const set = typeof p.set === 'string' ? p.set : '', key = set || '~' + p.of;
    let g = groups.get(key); if (!g) groups.set(key, g = { set, of: 0, ns: new Set() });
    g.of = Math.max(g.of, p.of); g.ns.add(p.n);
  }
  const out = [];
  for (const g of groups.values()) { const got = [...g.ns].filter(n => n <= g.of).length; if (got < g.of) out.push({ set: g.set, of: g.of, got, missing: g.of - got }); }
  return out;
}
