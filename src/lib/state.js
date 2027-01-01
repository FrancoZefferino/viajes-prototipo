// Estado de la app. Se guarda en el navegador (localStorage).
import { iso } from './utils.js';
import { defaultPrefs, cleanPrefs } from './prefs.js';
import { cleanHours } from './wizmodel.js';
import { CODIGOS } from '../data/monedas.js';

const KEY = 'viajes-v4';

function defaultStart() { const d = new Date(); d.setDate(d.getDate() + 30); return iso(d); }
const plusDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
// El viaje: tramos por ciudad (ver lib/trip.js). city = la ciudad que muestra el mapa; start y days se recalculan solos.
export const freshTrip = (city = 'paris', start = defaultStart(), days = 4) =>
  ({ city, legs: [{ id: 'L1', city, start, end: plusDays(start, days - 1), hotel: null }], start, days });
// Viajes guardados antes (una sola ciudad: city, start, days, hotel) → un tramo
function migrateTrip(t, base) {
  if (!t) return base;
  if (Array.isArray(t.legs) && t.legs.length) return { ...base, ...t };
  const city = t.city || 'paris', start = t.start || base.start, days = Math.max(1, t.days || 4);
  const f = freshTrip(city, start, days);
  f.legs[0].hotel = t.hotel || null;
  return f;
}

// v58.54 · Estaciones en el mapa: arrancan a la vista con todos los medios. De lo guardado solo vale un «false» de verdad; lo demás queda prendido.
const TR_BASE = Object.freeze({ on: true, metro: true, tranvia: true, tren: true, cable: true, barco: true });
export function cleanTr(t) {
  const o = t && typeof t === 'object' && !Array.isArray(t) ? t : {}, r = {};
  for (const k of Object.keys(TR_BASE)) r[k] = o[k] !== false;
  return r;
}
export function freshState() {
  return {
    onboarded: false,          // ¿ya tiene un viaje de verdad? (hasta entonces se ve el de ejemplo)
    prefsDone: false,          // ¿ya confirmó «Personalizá tu experiencia»? Se le pide la primera vez que toca el armado automático
    prefs: defaultPrefs(),     // preferencias generales
    cityPrefs: {},             // preferencias cambiadas solo para una ciudad: { paris: {...} }
    // Los restaurantes y las caminatas (walkShort / walkLong) arrancan apagados: solo aparecen en el mapa si las activás o las marcás en un día
    filters: { monumento: true, museo: true, parque: true, tienda: true, restaurante: false, walkShort: false, walkLong: false, excursion: true },
    trip: freshTrip('paris'),   // legs[].hotel: { lat, lng, label }
    onlyTrip: false,     // Mapa: «Solo mi viaje» (true) esconde los lugares que no están en ningún día
    tr: { ...TR_BASE },  // Mapa: estaciones de transporte público (v58.54). on: se ven o no; el resto, cada medio (cable = funicular y teleférico)
    assign: [],          // [{ uid, id, day, time?, outside?, pause? }] — un lugar puede estar en más de un día; pause = { m, n? }: la pausa de después (lib/pausas.js)
    customWalks: [],     // [{ id, from, to }] — caminatas creadas por el usuario
    limits: {},          // «Hasta las…» por jornada: { 'legId:off': minutos } (clave estable aunque se muevan fechas o tramos)
    starts: {},          // «Desde las…» por jornada, solo cuando es antes de las 09:30: { 'legId:off': minutos } (los arranques más tarde viajan como «después de» en cada visita)
    legPrefs: {},        // tramos que el usuario prefiere a pie o en transporte
    transfers: {},       // traslados entre ciudades: { 'idTramoA>idTramoB': { type, depT, arrDate, arrT, ref, note } | { skip: true } } (ver lib/transfers.js)
    live: { sim: null, marks: {}, ended: {}, order: {}, eta: {}, last: {} },   // Modo Viaje (lib/live.js): reloj simulado, visitas hechas o salteadas, días finalizados
    cuts: {},            // días cortados con una pausa en el medio: { 'idTramo:númeroDeDía': { s, a, b, e } } (minutos: empieza, pausa, retoma, termina)
    tickets: [],
    favs: [],            // ids de lugares favoritos (el armado automático los elige antes que el resto; no son obligatorios como lo imprescindible)
    myPlaces: [],        // lugares propios: [{ id, city, name, cat, lat, lng, visit, price, desc }]
    notes: {},           // notas propias por lugar: { idDelLugar: 'texto' }
    autoPrefs: { excursions: [], must: [], exclude: [], strict: false, freeFirst: false, outsideFree: false, dayCap: null },   // exclude: lugares que no se quieren en el itinerario automático · freeFirst: priorizar lo gratuito · dayCap: { amount, cur } gasto máximo por día
    budget: { amount: null, cur: 'USD', people: 1, items: [] },   // Presupuesto (lib/budget.js): lo disponible, personas y gastos cargados a mano
    restOff: true,       // (v13) los restaurantes arrancan ocultos en el mapa
  };
}

// Lo que se eligió en el armado automático, saneado (el tope de gasto tiene que ser un importe válido en dólares o euros)
// «Hasta las…» guardado: solo claves 'tramo:día' y horas válidas (entre las 6:00 y las 24:00)
export function cleanLimits(l) {
  const out = {};
  if (!l || typeof l !== 'object' || Array.isArray(l)) return out;
  for (const [k, v] of Object.entries(l)) if (!k.startsWith('__') && /^[\w-]{1,40}:\d{1,4}$/.test(k) && Number.isInteger(v) && v >= 360 && v <= 1440) out[k] = v;
  return out;
}
// «Desde las…» guardado: solo claves 'tramo:día' y arranques entre las 07:00 y las 09:29 (a las 09:30 o después el día arranca como siempre)
export function cleanStarts(l) {
  const out = {};
  if (!l || typeof l !== 'object' || Array.isArray(l)) return out;
  for (const [k, v] of Object.entries(l)) if (!k.startsWith('__') && /^[\w-]{1,40}:\d{1,4}$/.test(k) && Number.isInteger(v) && v >= 420 && v < 570) out[k] = v;
  return out;
}
function cleanAuto(a, base) {
  const o = { ...base, ...(a && typeof a === 'object' ? a : {}) };
  const c = o.dayCap;
  o.freeFirst = o.freeFirst === true;
  o.outsideFree = o.freeFirst && o.outsideFree === true;   // visitas exteriores: solo con «Priorizar lo gratuito»
  o.exclude = Array.isArray(o.exclude) ? [...new Set(o.exclude.filter(x => typeof x === 'string' && x.length > 0 && x.length <= 80))].slice(0, 500) : [];   // solo ids (textos), sin repetir y con tope
  o.dayCap = c && typeof c === 'object' && typeof c.amount === 'number' && isFinite(c.amount) && c.amount > 0 && (c.cur === 'USD' || c.cur === 'EUR') ? { amount: Math.round(c.amount * 100) / 100, cur: c.cur } : null;
  // v58.49: los horarios que recuerda «Planificación inteligente» (general y propios de cada día). Un viaje de antes no los tiene: no se inventa el campo
  const h = cleanHours(o.hours);
  if (h) o.hours = h; else delete o.hours;
  if (typeof o.walks !== 'boolean') delete o.walks;   // v58.72: «Paseos a pie» prendido o apagado a mano; sin el campo, según los intereses
  return o;
}
// El presupuesto guardado, saneado (importes finitos y positivos, estados y categorías conocidos)
export const BUDGET_MAX = 5000;   // tope para CARGAR gastos nuevos (la pantalla avisa al llegar). Lo que ya está guardado o viene de una copia nunca se recorta: se puede editar y borrar
const B_CATS = ['alojamiento', 'entradas', 'transporte', 'gastronomia', 'otros'], B_STAT = ['estimado', 'reservado', 'pagado'], B_CURS = CODIGOS;   // las 14 monedas de data/monedas.js
// La cotización del día en que se pagó algo: {d, r:{USD,GBP,CZK, + las demás monedas si la app las tenía}} o nada.
// Dólar, libra y corona son obligatorias (así se guardaba hasta la v58.6); de las otras se conserva cada una que sea un número válido y se descarta la rota o desconocida.
export function cleanFx(f) {
  if (!f || typeof f !== 'object' || !f.r || typeof f.r !== 'object') return null;
  const r = {}; for (const k of ['USD', 'GBP', 'CZK']) { if (typeof f.r[k] !== 'number' || !isFinite(f.r[k]) || f.r[k] <= 0) return null; r[k] = f.r[k]; }
  for (const k of CODIGOS) if (k !== 'EUR' && !(k in r) && typeof f.r[k] === 'number' && isFinite(f.r[k]) && f.r[k] > 0) r[k] = f.r[k];
  return { d: typeof f.d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f.d) ? f.d : null, r };
}
function cleanBudget(b) {
  const base = freshState().budget;
  if (!b || typeof b !== 'object') return base;
  const num = x => (typeof x === 'number' && isFinite(x) && x > 0 ? Math.round(x * 100) / 100 : null);
  return {
    amount: num(b.amount), cur: B_CURS.includes(b.cur) ? b.cur : 'USD',
    people: Number.isInteger(b.people) && b.people >= 1 && b.people <= 20 ? b.people : 1,
    items: (Array.isArray(b.items) ? b.items : []).filter(i => i && typeof i === 'object' && num(i.amount)).map(i => {
      const r = { id: String(i.id || 'b' + Math.random().toString(36).slice(2, 8)), cat: B_CATS.includes(i.cat) ? i.cat : 'otros',
        title: String(i.title || '').slice(0, 60), amount: num(i.amount), cur: B_CURS.includes(i.cur) ? i.cur : 'USD',
        status: B_STAT.includes(i.status) ? i.status : 'estimado', day: Number.isInteger(i.day) && i.day >= 0 ? i.day : null };
      if (typeof i.ref === 'string' && /^[\w-]{1,40}:\d{1,3}$/.test(i.ref)) r.ref = i.ref;
      if (typeof i.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(i.date)) r.date = i.date;
      if (cleanFx(i.fx)) r.fx = cleanFx(i.fx);
      return r; })
  };
}

// Precio de una entrada: null = no se sabe · 0 = gratis (confirmado) · mayor que 0 = importe. Las guardadas antes de la v42 con 0 significaban «sin importe cargado»: pasan a «no se sabe»
export function upgradeTickets(tickets) {
  return (Array.isArray(tickets) ? tickets : []).filter(t => t && typeof t === 'object').map(t => (t.pv === 2 ? t : { ...t, price: typeof t.price === 'number' && isFinite(t.price) && t.price > 0 ? t.price : null, pv: 2 }));
}
// Modo Viaje guardado: una simulación hecha con la v40/v41 guardaba una foto del progreso real (se vuelve a ese progreso); y una simulación
// abandonada hace más de 12 horas se descarta
function migrateLive(l) {
  if (!l || typeof l !== 'object' || Array.isArray(l)) return l;
  const sn = l.sim && l.sim.snap;
  if (sn) { const out = { ...l, sim: null }; for (const k of ['marks', 'ended', 'order', 'eta', 'last']) out[k] = (sn.live && sn.live[k]) || {}; return out; }
  if (l.sim && !(Date.now() - l.sim.at < 12 * 3600 * 1000)) return { ...l, sim: null };
  return l;
}
// Lo guardado (de este viaje o de otro) → estado completo, con lo que faltara de versiones anteriores
function normalize(o) {
  const base = freshState();
  const cityPrefs = {};
  for (const [k, v] of Object.entries(o.cityPrefs || {})) cityPrefs[k] = cleanPrefs(v);
  // lo guardado antes de la v58 no tenía este dato: quien ya tenía un viaje había contestado las preguntas iniciales
  return { ...base, ...o, prefs: cleanPrefs(o.prefs), cityPrefs, prefsDone: typeof o.prefsDone === 'boolean' ? o.prefsDone : !!o.onboarded,
    trip: migrateTrip(o.trip, base.trip), filters: { ...base.filters, ...(o.filters || {}) }, onlyTrip: o.onlyTrip === true, tr: cleanTr(o.tr),
    autoPrefs: cleanAuto(o.autoPrefs, base.autoPrefs), budget: cleanBudget(o.budget),
    tickets: upgradeTickets(o.tickets), limits: cleanLimits(o.limits), starts: cleanStarts(o.starts), live: migrateLive(o.live) || base.live,
    favs: Array.isArray(o.favs) ? o.favs.filter(x => typeof x === 'string') : [], myPlaces: Array.isArray(o.myPlaces) ? o.myPlaces : [], notes: o.notes && typeof o.notes === 'object' && !Array.isArray(o.notes) ? o.notes : {},
    // una sola vez: los restaurantes pasan a estar ocultos (como las caminatas)
    ...(o.restOff ? {} : { restOff: true, filters: { ...base.filters, ...(o.filters || {}), restaurante: false } }) };
}

/* Varios viajes (Perfil → Mis viajes).
   El viaje abierto vive en S y en KEY, como siempre (todo el resto de la app sigue igual).
   Los demás viajes se guardan cada uno aparte (SLOT) y se intercambian con el abierto al elegirlos.
   El registro (RKEY) dice cuál está abierto y cómo se llama cada uno; si no existe todavía, el viaje que ya tenías pasa a ser el primero. */
const RKEY = 'viajes-trips-v1';
const SLOT = id => 'viajes-trip-' + id;
const newTripId = () => 'T' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
let regDirty = false;
const SLOT_PREFIX = 'viajes-trip-';
const slotKeys = () => { const out = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(SLOT_PREFIX)) out.push(k); } } catch (e) { /* sin almacenamiento */ } return out; };
const readRaw = k => { try { const raw = localStorage.getItem(k); return raw ? JSON.parse(raw) : null; } catch (e) { return null; } };
const tsOf = o => (o && typeof o.ts === 'number' ? o.ts : 0);
function loadReg() {
  try { const r = JSON.parse(localStorage.getItem(RKEY)); if (r && r.active && Array.isArray(r.list) && r.list.length) return r; } catch (e) { /* sin registro */ }
  // Sin registro (primera vez, o se perdió): se arma con lo que haya guardado. Nunca se pierde un viaje por esto: los guardados aparte se vuelven a listar.
  const k = readRaw(KEY), id = (k && k.tid) || newTripId(), list = [{ id, name: '' }];
  for (const sk of slotKeys()) { const sid = sk.slice(SLOT_PREFIX.length); if (sid && sid !== id) list.push({ id: sid, name: '' }); }
  const r = { active: id, list };
  try { localStorage.setItem(RKEY, JSON.stringify(r)); } catch (e) { regDirty = true; }
  return r;
}
const REG = loadReg();
function adopt(id) { if (!REG.list.some(t => t.id === id)) REG.list.push({ id, name: '' }); REG.active = id; regDirty = true; }

// Qué viaje queda abierto al iniciar. Manda el registro (es lo último que se confirma al cambiar de viaje); del viaje abierto puede haber
// dos copias (la principal y la que se dejó aparte al cambiar): se usa la más reciente. Si hay un viaje guardado que el registro no
// conoce, no se descarta: se agrega.
function load() {
  try {
    const k = readRaw(KEY), slot = readRaw(SLOT(REG.active));
    const kOk = k && (!k.tid || k.tid === REG.active);
    let pick = null;
    if (kOk && slot) pick = tsOf(slot) > tsOf(k) ? slot : k;
    else pick = kOk ? k : slot;
    if (!pick && k && k.tid) { adopt(k.tid); pick = k; }
    if (pick) {
      const st = normalize(pick);
      if (pick !== k) { try { st.tid = REG.active; st.ts = Date.now(); if (put(KEY, JSON.stringify(st))) { try { localStorage.removeItem(SLOT(REG.active)); } catch (e) { /* nada */ } } } catch (e) { /* queda la copia aparte */ } }
      return st;
    }
  } catch (e) { /* sin almacenamiento disponible */ }
  return freshState();
}
function put(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }

export const S = load();

// Escribir en el dispositivo puede fallar (no hay lugar, modo privado…). Reglas de este bloque:
//  1. Todo lo que guarda dice si pudo o no.
//  2. Cada operación que toca varios lugares sigue siempre el mismo orden: primero se AGREGAN copias seguras, después se CONFIRMA con una
//     sola escritura chica (el registro de viajes) y recién entonces se limpia. Si se corta en cualquier punto, el viaje que se quería
//     conservar sigue guardado (nunca hace falta una escritura nueva para poder recuperarlo).
//  3. Al iniciar, load() reconcilia lo que haya quedado a medias.
let onFail = null, onState = null, unsaved = false;
export const onSaveFail = fn => { onFail = fn; };
export const onSaveState = fn => { onState = fn; };
export const isUnsaved = () => unsaved;
const setUnsaved = v => { if (v !== unsaved) { unsaved = v; try { if (onState) onState(v); } catch (e) { /* el aviso no puede romper nada */ } } };
const failed = () => { try { if (onFail) onFail(); } catch (e) { /* el aviso no puede romper nada */ } return false; };
function writeReg() { if (put(RKEY, JSON.stringify(REG))) { regDirty = false; return true; } regDirty = true; return false; }
// Confirma un nuevo registro: si no se pudo escribir, no cambia nada (ni en el disco ni en memoria)
function commitReg(next) {
  if (!put(RKEY, JSON.stringify(next))) return false;
  REG.active = next.active; REG.list = next.list; regDirty = false; return true;
}
function writeKey() { S.tid = REG.active; S.ts = Date.now(); return put(KEY, JSON.stringify(S)); }
function persist() { return writeKey() && (!regDirty || writeReg()); }
// Guarda el viaje abierto (y el registro, si cambió). true = quedó guardado. false = los cambios quedan solo en pantalla (la app lo marca)
export function save() {
  const ok = persist();
  setUnsaved(!ok);
  return ok ? true : failed();
}
// Cambia algo y lo guarda como una sola operación: si no se pudo guardar, el cambio se deshace (la pantalla no se contradice con lo guardado)
export function tx(fn) { const snap = begin(); fn(); return commit(snap); }
// Lo mismo en dos pasos, para cambios repartidos en varias líneas: snap = begin() → cambios → commit(snap)
export const begin = () => ({ json: JSON.stringify(S), was: unsaved });
export function commit(snap) {
  if (persist()) { setUnsaved(false); return true; }
  setS(JSON.parse(snap.json)); setUnsaved(snap.was);
  return failed();
}

// «Empezar de cero» con el viaje abierto (y también lo que queda cuando se borra el único viaje). false = no se pudo guardar: no se borra nada
export function resetState() {
  const f = { ...freshState(), tid: REG.active, ts: Date.now() };
  if (!put(KEY, JSON.stringify(f))) return failed();
  for (const k of Object.keys(S)) delete S[k];
  Object.assign(S, f);
  setUnsaved(false);
  const t = REG.list.find(x => x.id === REG.active);
  if (t && t.name) commitReg({ active: REG.active, list: REG.list.map(x => x.id === REG.active ? { ...x, name: '' } : x) });
  try { localStorage.removeItem(SLOT(REG.active)); } catch (e) { /* nada */ }
  return true;
}

/* ---- API de Mis viajes ---- */
function setS(next) { for (const k of Object.keys(S)) delete S[k]; Object.assign(S, next); }
function readSlot(id) { try { const raw = localStorage.getItem(SLOT(id)); return raw ? normalize(JSON.parse(raw)) : null; } catch (e) { return null; } }
function dropSlot(id) { try { localStorage.removeItem(SLOT(id)); } catch (e) { /* ignorar */ } }
// El viaje abierto queda guardado en su lugar (para poder volver a abrirlo). Lleva la hora: si queda una copia principal vieja, gana esta
function park() { return put(SLOT(REG.active), JSON.stringify({ ...S, ...(S.live && S.live.sim ? { live: { ...S.live, sim: null } } : {}), tid: REG.active, ts: Date.now() })); }   // una simulación del Modo Viaje no sale del viaje que se está viendo
// Después de confirmar un cambio de viaje: el viaje que quedó abierto pasa a la copia principal; si no se pudo, su copia aparte queda como respaldo
function settle(id) { if (writeKey()) dropSlot(id); }

export const activeTripId = () => REG.active;
const hasSlot = id => { try { return localStorage.getItem(SLOT(id)) != null; } catch (e) { return false; } };
// El viaje que todavía no se armó (lo que hay al abrir la app por primera vez) no es un viaje de verdad
export const isRealTrip = st => !!(st && st.onboarded);
// Los viajes que se pueden mostrar (si de alguno no quedó nada guardado, no aparece)
export const tripEntries = () => REG.list.filter(t => t.id === REG.active || hasSlot(t.id)).map(t => ({ id: t.id, name: t.name || '', active: t.id === REG.active }));
export const tripState = id => id === REG.active ? S : readSlot(id);
// Todo lo que está guardado de verdad (no lo que hay en memoria), para decidir qué archivos siguen en uso. ok:false = hay algo que no se pudo leer: no se debe borrar nada
export function storedTrips() {
  const out = []; let ok = true;
  const k = readRaw(KEY); if (k) out.push(k); else { try { if (localStorage.getItem(KEY) != null) ok = false; } catch (e) { ok = false; } }
  for (const sk of slotKeys()) { const o = readRaw(sk); if (o) out.push(o); else ok = false; }
  for (const t of REG.list) if (t.id !== REG.active && !hasSlot(t.id)) ok = false;
  return { ok, trips: out };
}
// Abre otro viaje. El que estaba abierto no se pierde. false = no se pudo (no se cambia nada)
export function openTrip(id) {
  if (id === REG.active) return true;
  const o = readSlot(id); if (!o) return false;
  const prevActive = REG.active, blank = !isRealTrip(S);
  if (!blank && !park()) return failed();                                             // 1. copia segura del abierto
  const list = blank ? REG.list.filter(t => t.id !== prevActive) : REG.list;
  if (!commitReg({ active: id, list })) return failed();                              // 2. confirmación
  setS(o); settle(id);                                                                 // 3. limpieza
  return true;
}
// Empieza un viaje nuevo sin borrar el que estaba abierto. Devuelve el id, o false si no se pudo
export function addTrip(state, name = '') {
  if (!park()) return failed();                                                        // 1. copia segura del abierto…
  const nid = newTripId();
  if (!put(SLOT(nid), JSON.stringify({ ...normalize(state), tid: nid, ts: Date.now() }))) return failed();   // …y del nuevo
  if (!commitReg({ active: nid, list: [...REG.list, { id: nid, name }] })) { dropSlot(nid); return failed(); }   // 2. confirmación
  setS(state); settle(nid);                                                            // 3. limpieza
  return nid;
}
// Suma un viaje que viene de afuera (copia de seguridad) sin abrirlo ni tocar el que está abierto. Devuelve el id, o false si no hay lugar
export function importTrip(state, name = '') {
  const nid = newTripId();
  if (!put(SLOT(nid), JSON.stringify({ ...normalize(state), tid: nid, ts: Date.now() }))) return failed();
  if (!commitReg({ active: REG.active, list: [...REG.list, { id: nid, name: String(name || '').trim().slice(0, 60) }] })) { dropSlot(nid); return failed(); }
  return nid;
}
export function renameTrip(id, name) {
  if (!REG.list.some(x => x.id === id)) return false;
  const nm = String(name || '').trim().slice(0, 60);
  return commitReg({ active: REG.active, list: REG.list.map(x => x.id === id ? { ...x, name: nm } : x) }) || failed();
}
export function duplicateTrip(id, name = '') {
  const src = tripState(id); if (!src) return false;
  const nid = newTripId(), copy = { ...JSON.parse(JSON.stringify(src)), tid: nid, ts: Date.now() };
  if (copy.live && copy.live.sim) copy.live.sim = null;   // la copia nace sin simulación
  if (!put(SLOT(nid), JSON.stringify(copy))) return failed();
  const list = REG.list.map(t => ({ ...t })); list.splice(list.findIndex(t => t.id === id) + 1, 0, { id: nid, name });
  if (!commitReg({ active: REG.active, list })) { dropSlot(nid); return failed(); }
  return nid;
}
// Borra un viaje. 'last' = es el único (o no hay otro que se pueda abrir): no se borra, lo resuelve quien llama. false = no se pudo (no se borró nada)
// El viaje se da por borrado en el momento en que el registro lo deja de listar; todo lo demás es limpieza.
export function removeTrip(id) {
  const others = REG.list.filter(t => t.id !== id);
  if (id === REG.active) {
    const next = others.find(t => readSlot(t.id));
    if (!next) return 'last';
    const o = readSlot(next.id);
    if (!commitReg({ active: next.id, list: others })) return failed();
    setS(o); settle(next.id);
    return true;
  }
  if (!commitReg({ active: REG.active, list: others })) return failed();
  dropSlot(id);
  return true;
}

// El viaje que pasaría a abrirse si se borrara este (el primero de los otros que se pueda leer), o null si no hay otro. Solo lectura: para tener sus ciudades listas antes de borrar.
export const nextAfterRemove = id => { const n = REG.list.filter(t => t.id !== id).find(t => readSlot(t.id)); return n ? readSlot(n.id) : null; };

// Estado de la interfaz (no se guarda)
// view: 'all' (todos los días) o el número de día que se está mirando
// view también puede ser 'none': el mapa solo, sin recorridos
// sel: lugar marcado desde la lista o el mapa (más grande y oscuro en el mapa hasta que se desmarque)
// hover: lugar sobre el que está el cursor en la lista
// tab: sección abierta (home, map, trip, tickets, profile) · exTab: lugares o paseos a pie dentro de Mapa · sheet: lista de Explorar abierta sobre el mapa (celular) · backTab: a qué sección volver después de elegir algo en el mapa
// filtersOpen: menú de filtros desplegado; collapsed: panel de la izquierda oculto
// askTime: { id, d } cuando se está eligiendo la hora de un lugar; prefsCtx: qué formulario de preferencias está abierto
export const UI = { tab: 'home', exTab: 'places', sheet: false, backTab: null, setPage: null, profBack: null, q: '', view: 'all', ticketDay: 0, pickHotel: false, walkFrom: null, hotelEditing: false, sel: null, hover: null, filtersOpen: false, collapsed: false, askTime: null, prefsCtx: null, cityFilter: null, arrive: null, near: false, pin: false, mv: null, tkFilter: 'all', xf: { fav: false, free: false, dur: null, must: false, acc: false }, pickPlace: false, optOpen: false, walkOpen: null };   // optOpen (v58.16): «¿Cómo optimizamos tu recorrido?» de Mi viaje desplegada; no se guarda: al abrir la app arranca cerrada. walkOpen (v58.50): el día que tiene abierto el desglose de «A pie»; tampoco se guarda
