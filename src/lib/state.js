// Estado de la app. Se guarda en el navegador (localStorage).
import { iso } from './utils.js';
import { defaultPrefs, cleanPrefs } from './prefs.js';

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

export function freshState() {
  return {
    onboarded: false,          // ¿ya contestó las preguntas iniciales?
    prefs: defaultPrefs(),     // preferencias generales
    cityPrefs: {},             // preferencias cambiadas solo para una ciudad: { paris: {...} }
    // Los restaurantes y las caminatas (walkShort / walkLong) arrancan apagados: solo aparecen en el mapa si las activás o las marcás en un día
    filters: { monumento: true, museo: true, parque: true, tienda: true, restaurante: false, walkShort: false, walkLong: false, excursion: true },
    trip: freshTrip('paris'),   // legs[].hotel: { lat, lng, label }
    assign: [],          // [{ uid, id, day, time?, outside? }] — un lugar puede estar en más de un día
    customWalks: [],     // [{ id, from, to }] — caminatas creadas por el usuario
    legPrefs: {},        // tramos que el usuario prefiere a pie o en transporte
    transfers: {},       // traslados entre ciudades: { 'idTramoA>idTramoB': { type, depT, arrDate, arrT, ref, note } | { skip: true } } (ver lib/transfers.js)
    live: { sim: null, marks: {}, ended: {}, order: {}, eta: {}, last: {} },   // Modo Viaje (lib/live.js): reloj simulado, visitas hechas o salteadas, días finalizados
    cuts: {},            // días cortados con una pausa en el medio: { 'idTramo:númeroDeDía': { s, a, b, e } } (minutos: empieza, pausa, retoma, termina)
    tickets: [],
    favs: [],            // ids de lugares favoritos (el armado automático los prefiere un poco)
    myPlaces: [],        // lugares propios: [{ id, city, name, cat, lat, lng, visit, price, desc }]
    notes: {},           // notas propias por lugar: { idDelLugar: 'texto' }
    autoPrefs: { excursions: [], must: [], strict: false, freeFirst: false, dayCap: null },   // freeFirst: priorizar lo gratuito · dayCap: { amount, cur } gasto máximo por día
    budget: { amount: null, cur: 'USD', people: 1, items: [] },   // Presupuesto (lib/budget.js): lo disponible, personas y gastos cargados a mano
    restOff: true,       // (v13) los restaurantes arrancan ocultos en el mapa
  };
}

// Lo que se eligió en el armado automático, saneado (el tope de gasto tiene que ser un importe válido en dólares o euros)
function cleanAuto(a, base) {
  const o = { ...base, ...(a && typeof a === 'object' ? a : {}) };
  const c = o.dayCap;
  o.freeFirst = o.freeFirst === true;
  o.dayCap = c && typeof c === 'object' && typeof c.amount === 'number' && isFinite(c.amount) && c.amount > 0 && (c.cur === 'USD' || c.cur === 'EUR') ? { amount: Math.round(c.amount * 100) / 100, cur: c.cur } : null;
  return o;
}
// El presupuesto guardado, saneado (importes finitos y positivos, estados y categorías conocidos)
export const BUDGET_MAX = 5000;   // tope técnico: la pantalla no deja cargar más (así nunca se pierde un gasto al volver a abrir)
const B_CATS = ['alojamiento', 'entradas', 'transporte', 'gastronomia', 'otros'], B_STAT = ['estimado', 'reservado', 'pagado'], B_CURS = ['USD', 'EUR', 'GBP', 'CZK'];
function cleanBudget(b) {
  const base = freshState().budget;
  if (!b || typeof b !== 'object') return base;
  const num = x => (typeof x === 'number' && isFinite(x) && x > 0 ? Math.round(x * 100) / 100 : null);
  return {
    amount: num(b.amount), cur: B_CURS.includes(b.cur) ? b.cur : 'USD',
    people: Number.isInteger(b.people) && b.people >= 1 && b.people <= 20 ? b.people : 1,
    items: (Array.isArray(b.items) ? b.items : []).filter(i => i && typeof i === 'object' && num(i.amount)).slice(0, BUDGET_MAX).map(i => ({
      id: String(i.id || 'b' + Math.random().toString(36).slice(2, 8)), cat: B_CATS.includes(i.cat) ? i.cat : 'otros',
      title: String(i.title || '').slice(0, 60), amount: num(i.amount), cur: B_CURS.includes(i.cur) ? i.cur : 'USD',
      status: B_STAT.includes(i.status) ? i.status : 'estimado', day: Number.isInteger(i.day) && i.day >= 0 ? i.day : null }))
  };
}

// Lo guardado (de este viaje o de otro) → estado completo, con lo que faltara de versiones anteriores
function normalize(o) {
  const base = freshState();
  const cityPrefs = {};
  for (const [k, v] of Object.entries(o.cityPrefs || {})) cityPrefs[k] = cleanPrefs(v);
  return { ...base, ...o, prefs: cleanPrefs(o.prefs), cityPrefs,
    trip: migrateTrip(o.trip, base.trip), filters: { ...base.filters, ...(o.filters || {}) },
    autoPrefs: cleanAuto(o.autoPrefs, base.autoPrefs), budget: cleanBudget(o.budget),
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
function loadReg() {
  try { const r = JSON.parse(localStorage.getItem(RKEY)); if (r && r.active && Array.isArray(r.list) && r.list.length) return r; } catch (e) { /* sin registro */ }
  const id = newTripId(), r = { active: id, list: [{ id, name: '' }] };
  try { localStorage.setItem(RKEY, JSON.stringify(r)); } catch (e) { regDirty = true; }   // se guarda ya: así el viaje de siempre queda registrado
  return r;
}
const REG = loadReg();
// Si el viaje guardado dice ser otro que el del registro (se cortó justo al cambiar), manda el viaje guardado
function adopt(id) { if (!REG.list.some(t => t.id === id)) REG.list.push({ id, name: '' }); REG.active = id; regDirty = true; }

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const o = JSON.parse(raw);
      if (o.tid && o.tid !== REG.active) adopt(o.tid);
      return normalize(o);
    }
  } catch (e) { /* sin almacenamiento disponible */ }
  return freshState();
}

export const S = load();

// Escribir en el dispositivo puede fallar (no hay lugar, modo privado…). Todo lo que guarda dice si pudo o no, y nunca se borra
// una copia hasta que la nueva quedó bien guardada.
const put = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
let onFail = null;
export const onSaveFail = fn => { onFail = fn; };
const failed = () => { try { if (onFail) onFail(); } catch (e) { /* el aviso no puede romper nada */ } return false; };
function writeReg() { if (put(RKEY, JSON.stringify(REG))) { regDirty = false; return true; } regDirty = true; return false; }
const snapReg = () => ({ active: REG.active, list: REG.list.map(t => ({ ...t })) });
const backReg = s => { REG.active = s.active; REG.list = s.list; regDirty = true; };
// Guarda el viaje abierto (y el registro, si cambió). true = quedó guardado
export function save() {
  S.tid = REG.active;
  const ok = put(KEY, JSON.stringify(S)) && (!regDirty || writeReg());
  return ok ? true : failed();
}

export function resetState() {
  const f = freshState();
  for (const k of Object.keys(S)) delete S[k];
  Object.assign(S, f);
  const t = REG.list.find(x => x.id === REG.active);
  if (t && t.name) { t.name = ''; regDirty = true; }
  save();
}

/* ---- API de Mis viajes ---- */
function setS(next) { for (const k of Object.keys(S)) delete S[k]; Object.assign(S, next); }
function readSlot(id) { try { const raw = localStorage.getItem(SLOT(id)); return raw ? normalize(JSON.parse(raw)) : null; } catch (e) { return null; } }
function dropSlot(id) { try { localStorage.removeItem(SLOT(id)); } catch (e) { /* ignorar */ } }
// El viaje abierto queda guardado en su lugar (para poder volver a abrirlo)
function park() { return put(SLOT(REG.active), JSON.stringify({ ...S, tid: REG.active })); }
// Si algo falló a mitad de camino: vuelve el viaje y el registro a como estaban (y lo intenta también en el disco)
function rollback(prevS, prevReg) { setS(prevS); backReg(prevReg); const ok = put(KEY, JSON.stringify({ ...S, tid: REG.active })); put(RKEY, JSON.stringify(REG)); regDirty = false; return ok; }

export const activeTripId = () => REG.active;
const hasSlot = id => { try { return localStorage.getItem(SLOT(id)) != null; } catch (e) { return false; } };
// El viaje que todavía no se armó (lo que hay al abrir la app por primera vez) no es un viaje de verdad
export const isRealTrip = st => !!(st && st.onboarded);
// Los viajes que se pueden mostrar (si de alguno no quedó nada guardado, no aparece)
export const tripEntries = () => REG.list.filter(t => t.id === REG.active || hasSlot(t.id)).map(t => ({ id: t.id, name: t.name || '', active: t.id === REG.active }));
export const tripState = id => id === REG.active ? S : readSlot(id);
// Abre otro viaje. El que estaba abierto no se pierde. false = no se pudo (no se cambia nada)
export function openTrip(id) {
  if (id === REG.active) return true;
  const o = readSlot(id); if (!o) return false;
  const prevS = { ...S }, prevReg = snapReg(), blank = !isRealTrip(S);
  if (!blank && !park()) return failed();
  REG.active = id; if (blank) REG.list = REG.list.filter(t => t.id !== prevReg.active); regDirty = true;
  setS(o);
  if (!save()) { rollback(prevS, prevReg); return false; }
  dropSlot(id);
  return true;
}
// Empieza un viaje nuevo sin borrar el que estaba abierto. Devuelve el id, o false si no se pudo
export function addTrip(state, name = '') {
  const prevS = { ...S }, prevReg = snapReg();
  if (!park()) return failed();
  const id = newTripId();
  REG.list.push({ id, name }); REG.active = id; regDirty = true;
  setS(state);
  if (!save()) { if (rollback(prevS, prevReg)) dropSlot(prevReg.active); return false; }   // la copia aparte del abierto sobra solo si el abierto quedó bien en su lugar
  return id;
}
// Suma un viaje que viene de afuera (copia de seguridad) sin abrirlo ni tocar el que está abierto. Devuelve el id, o false si no hay lugar
export function importTrip(state, name = '') {
  const nid = newTripId(), prevReg = snapReg();
  if (!put(SLOT(nid), JSON.stringify({ ...normalize(state), tid: nid }))) return failed();
  REG.list.push({ id: nid, name: String(name || '').trim().slice(0, 60) }); regDirty = true;
  if (!writeReg()) { backReg(prevReg); regDirty = false; dropSlot(nid); return failed(); }
  return nid;
}
export function renameTrip(id, name) {
  const t = REG.list.find(x => x.id === id); if (!t) return false;
  const old = t.name; t.name = String(name || '').trim().slice(0, 60); regDirty = true;
  if (!writeReg()) { t.name = old; regDirty = false; return failed(); }
  return true;
}
export function duplicateTrip(id, name = '') {
  const src = tripState(id); if (!src) return false;
  const nid = newTripId(), copy = { ...JSON.parse(JSON.stringify(src)), tid: nid }, prevReg = snapReg();
  if (!put(SLOT(nid), JSON.stringify(copy))) return failed();
  REG.list.splice(REG.list.findIndex(t => t.id === id) + 1, 0, { id: nid, name }); regDirty = true;
  if (!writeReg()) { backReg(prevReg); regDirty = false; dropSlot(nid); return failed(); }
  return nid;
}
// Borra un viaje. 'last' = es el único (o no hay otro que se pueda abrir): no se borra, lo resuelve quien llama. false = no se pudo guardar el cambio
export function removeTrip(id) {
  const others = REG.list.filter(t => t.id !== id), prevS = { ...S }, prevReg = snapReg();
  if (id === REG.active) {
    const next = others.find(t => readSlot(t.id));
    if (!next) return 'last';
    const o = readSlot(next.id);
    REG.list = others; REG.active = next.id; regDirty = true;
    setS(o);
    if (!save()) { rollback(prevS, prevReg); return false; }
    dropSlot(next.id); dropSlot(id);
    return true;
  }
  REG.list = others; regDirty = true;
  if (!writeReg()) { backReg(prevReg); regDirty = false; return failed(); }
  dropSlot(id);
  return true;
}

// Estado de la interfaz (no se guarda)
// view: 'all' (todos los días) o el número de día que se está mirando
// view también puede ser 'none': el mapa solo, sin recorridos
// sel: lugar marcado desde la lista o el mapa (más grande y oscuro en el mapa hasta que se desmarque)
// hover: lugar sobre el que está el cursor en la lista
// tab: sección abierta (home, map, trip, tickets, profile) · exTab: lugares o paseos a pie dentro de Mapa · sheet: lista de Explorar abierta sobre el mapa (celular) · backTab: a qué sección volver después de elegir algo en el mapa
// filtersOpen: menú de filtros desplegado; collapsed: panel de la izquierda oculto
// askTime: { id, d } cuando se está eligiendo la hora de un lugar; prefsCtx: qué formulario de preferencias está abierto
export const UI = { tab: 'home', exTab: 'places', sheet: false, backTab: null, q: '', view: 'all', ticketDay: 0, pickHotel: false, walkFrom: null, hotelEditing: false, sel: null, hover: null, filtersOpen: false, collapsed: false, askTime: null, prefsCtx: null, cityFilter: null, arrive: null, near: false, pin: false, mv: null, tkFilter: 'all', xf: { fav: false, free: false, dur: null, must: false, acc: false }, pickPlace: false };
