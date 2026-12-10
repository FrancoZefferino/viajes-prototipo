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
    cuts: {},            // días cortados con una pausa en el medio: { 'idTramo:númeroDeDía': { s, a, b, e } } (minutos: empieza, pausa, retoma, termina)
    tickets: [],
    autoPrefs: { excursions: [], must: [], strict: false },
    restOff: true,       // (v13) los restaurantes arrancan ocultos en el mapa
  };
}

function load() {
  const base = freshState();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const o = JSON.parse(raw);
      const cityPrefs = {};
      for (const [k, v] of Object.entries(o.cityPrefs || {})) cityPrefs[k] = cleanPrefs(v);
      return { ...base, ...o, prefs: cleanPrefs(o.prefs), cityPrefs,
        trip: migrateTrip(o.trip, base.trip), filters: { ...base.filters, ...(o.filters || {}) },
        autoPrefs: { ...base.autoPrefs, ...(o.autoPrefs || {}) },
        // una sola vez: los restaurantes pasan a estar ocultos (como las caminatas)
        ...(o.restOff ? {} : { restOff: true, filters: { ...base.filters, ...(o.filters || {}), restaurante: false } }) };
    }
  } catch (e) { /* sin almacenamiento disponible */ }
  return base;
}

export const S = load();

export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignorar */ } }

export function resetState() {
  const f = freshState();
  for (const k of Object.keys(S)) delete S[k];
  Object.assign(S, f);
  save();
}

// Estado de la interfaz (no se guarda)
// view: 'all' (todos los días) o el número de día que se está mirando
// view también puede ser 'none': el mapa solo, sin recorridos
// sel: lugar marcado desde la lista o el mapa (más grande y oscuro en el mapa hasta que se desmarque)
// hover: lugar sobre el que está el cursor en la lista
// tab: sección abierta (home, map, trip, tickets, profile) · exTab: lugares o paseos a pie dentro de Mapa · sheet: lista de Explorar abierta sobre el mapa (celular) · backTab: a qué sección volver después de elegir algo en el mapa
// filtersOpen: menú de filtros desplegado; collapsed: panel de la izquierda oculto
// askTime: { id, d } cuando se está eligiendo la hora de un lugar; prefsCtx: qué formulario de preferencias está abierto
export const UI = { tab: 'home', exTab: 'places', sheet: false, backTab: null, q: '', view: 'all', ticketDay: 0, pickHotel: false, walkFrom: null, hotelEditing: false, sel: null, hover: null, filtersOpen: false, collapsed: false, askTime: null, prefsCtx: null, cityFilter: null, arrive: null };
