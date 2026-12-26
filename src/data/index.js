import { genPlaces } from './make.js';
import { getRoute } from '../lib/routing.js';
import { distKm } from '../lib/utils.js';
import { ic } from '../lib/icons.js';

export const CATS = {
  monumento:   { label: 'Monumento histórico', plural: 'Monumentos',           color: '#8d5524', icon: ic('landmark') },
  museo:       { label: 'Museo',               plural: 'Museos',               color: '#2B4C7E', icon: ic('image') },
  parque:      { label: 'Parque o jardín',     plural: 'Parques',              color: '#2f9e44', icon: ic('trees') },
  tienda:      { label: 'Tienda',              plural: 'Tiendas',              color: '#d6336c', icon: ic('shopping-bag') },
  restaurante: { label: 'Restaurante o café',  plural: 'Restaurantes y cafés', color: '#e8590c', icon: ic('utensils') },
  paseo:       { label: 'Paseo a pie',         plural: 'Paseos a pie',           color: '#0c8599', icon: ic('footprints') },
  excursion:   { label: 'Excursión de día completo', plural: 'Excursiones',    color: '#1971c2', icon: ic('train-front') },
};

// Caminatas cortas: menos de 2 km. Largas: 2 km o más.
export const SHORT_WALK_KM = 2;
export const isShortWalk = it => it.km < SHORT_WALK_KM;

// Botones de filtro del mapa. Las caminatas NO se muestran hasta que se activan (o se marcan en un día).
export const FILTERS = [
  { key: 'monumento',   label: CATS.monumento.plural,   color: CATS.monumento.color,   icon: CATS.monumento.icon },
  { key: 'museo',       label: CATS.museo.plural,       color: CATS.museo.color,       icon: CATS.museo.icon },
  { key: 'parque',      label: CATS.parque.plural,      color: CATS.parque.color,      icon: CATS.parque.icon },
  { key: 'tienda',      label: CATS.tienda.plural,      color: CATS.tienda.color,      icon: CATS.tienda.icon },
  { key: 'restaurante', label: CATS.restaurante.plural, color: CATS.restaurante.color, icon: CATS.restaurante.icon },
  { key: 'walkShort',   label: 'Paseos a pie cortos', hint: '< 2 km',  color: CATS.paseo.color, icon: CATS.paseo.icon },
  { key: 'walkLong',    label: 'Paseos a pie largos', hint: '≥ 2 km',  color: CATS.paseo.color, icon: CATS.paseo.icon },
  { key: 'excursion',   label: CATS.excursion.plural,   color: CATS.excursion.color,   icon: CATS.excursion.icon },
];
// ¿Este lugar está activado en los filtros del mapa?
export const filterOn = (it, filters) => it.mine || (it.cat === 'paseo' ? !!filters[isShortWalk(it) ? 'walkShort' : 'walkLong'] : !!filters[it.cat]);   // un lugar propio se ve siempre

// Las caminatas recomendadas se tratan como un lugar más: empiezan en el primer punto y terminan en el último
const asItem = w => {
  const a = w.path[0], b = w.path[w.path.length - 1];
  return { ...w, cat: 'paseo', lat: a[0], lng: a[1], end: { lat: b[0], lng: b[1] },
    open: '00:00', close: '23:59', closed: [], ticket: false, price: 0 };
};

// ITEMS: lugares de la ciudad que se está mirando (mapa, Explorar, Caminatas).
// BY_ID: TODOS los lugares de las ciudades CARGADAS (un viaje puede tener varias). Cada lugar sabe su ciudad (it.city).
// Se rellenan "en el lugar" (los demás archivos guardan la misma referencia).
// v58.8: las ciudades ya no vienen todas dentro del paquete: cada una se baja cuando un viaje la usa (src/data/cargar.js) y se registra acá.
export const ITEMS = [];
export const BY_ID = {};
export let CITY_ID = null;
const CITY_ITEMS = {};
const CITY_TR = {};   // v58.54: estaciones y líneas de transporte público de cada ciudad cargada (solo las que tienen datos)
export const isLoaded = id => !!CITY_ITEMS[id];
export const loadedIds = () => Object.keys(CITY_ITEMS);
// raw = { mano: lugares escritos a mano, gen: filas que bajó el importador, walks: caminatas, tr?: transporte público (v58.54) }. Dentro de cada categoría, primero van los escritos a mano
// (los de mayor importancia, a ojo) y después los importados, del más al menos famoso. true = se registró; false = ya estaba cargada.
export function registerCity(id, raw) {
  if (CITY_ITEMS[id]) return false;
  const places = [...(raw.mano || []), ...genPlaces(raw.gen || [])];
  CITY_ITEMS[id] = [...places, ...(raw.walks || []).map(asItem)].map(it => ({ ...it, city: id }));
  for (const it of CITY_ITEMS[id]) BY_ID[it.id] = it;
  const tr = raw.tr;   // un archivo de ciudad viejo (guardado en el teléfono) o una ciudad sin datos no lo traen: la ciudad queda como siempre
  if (tr && typeof tr === 'object' && Array.isArray(tr.o) && Array.isArray(tr.e) && Array.isArray(tr.l) && tr.e.length) CITY_TR[id] = tr;
  return true;
}
// v58.54 · Transporte público de una ciudad cargada: { e: estaciones, l: líneas } (ver src/lib/estaciones.js), o null si no tiene datos.
export const cityTransport = id => CITY_TR[id] || null;
export const cityItems = id => CITY_ITEMS[id] || [];
// Una ciudad que no está cargada cae en París si está cargada (como antes con un id desconocido); si no hay ninguna, no hay ciudad actual.
export function setCityData(id) {
  CITY_ID = CITY_ITEMS[id] ? id : (CITY_ITEMS.paris ? 'paris' : null);
  ITEMS.length = 0;
  if (CITY_ID) ITEMS.push(...CITY_ITEMS[CITY_ID]);
}

// 10 colores de días (se repiten cada 10 días). Gris = lugar sin día asignado.
export const DAY_COLORS = ['#e03131', '#1971c2', '#2f9e44', '#f08c00', '#9c36b5', '#0c8599', '#d6336c', '#8d5524', '#66a80f', '#212529'];
export const GREY = '#9aa0a6';
export const dayColor = d => DAY_COLORS[d % DAY_COLORS.length];
export const CLOSED_TXT = ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'];

// Caminatas creadas por el usuario ("Caminar desde acá hasta…")
export function registerCustomWalk(cw) {
  const A = BY_ID[cw.from], B = BY_ID[cw.to];
  if (!A || !B) return null;
  const it = {
    id: cw.id, cat: 'paseo', custom: true, from: cw.from, to: cw.to, city: A.city,
    name: `Paseo a pie: ${A.name} → ${B.name}`, wiki: null,
    lat: A.lat, lng: A.lng, end: { lat: B.lat, lng: B.lng },
    open: '00:00', close: '23:59', closed: [], ticket: false, price: 0,
    desc: `Paseo a pie por las calles desde ${A.name} hasta ${B.name}.`,
    tip: 'Paseo a pie armado por vos. La línea sigue las calles y la duración incluye algunas paradas para mirar y sacar fotos.',
    get km() { const r = getRoute([A, B]); return r ? r.km : distKm(A, B) * 1.3; },
    get visit() { return Math.round(this.km / 4 * 60) + 5; },
  };
  BY_ID[cw.id] = it;
  return it;
}
export function unregisterCustomWalk(id) { delete BY_ID[id]; }

// Lugares propios («Agregar un lugar»): se suman a los de su ciudad. Siempre abiertos. Se registran al abrir el viaje y se sacan al cambiar de viaje.
export function registerMyPlace(p) {
  if (!p || !CITY_ITEMS[p.city]) return null;
  const it = {
    id: p.id, cat: p.cat, mine: true, city: p.city, name: p.name, wiki: null, lat: p.lat, lng: p.lng,
    open: '00:00', close: '23:59', closed: [], visit: p.visit || 60, ticket: false, price: p.price == null ? null : p.price,
    desc: p.note ? String(p.note) : 'Un lugar que agregaste vos.', tip: '',   // texto plano: la ficha lo escapa al dibujarlo (escBr), una sola vez
  };
  const list = CITY_ITEMS[p.city], k = list.findIndex(x => x.id === p.id);
  if (k >= 0) list[k] = it; else list.push(it);
  BY_ID[p.id] = it;
  if (CITY_ID === p.city) { const j = ITEMS.findIndex(x => x.id === p.id); if (j >= 0) ITEMS[j] = it; else ITEMS.push(it); }
  return it;
}
export function unregisterMyPlace(id) {
  const it = BY_ID[id]; if (!it || !it.mine) return;
  const list = CITY_ITEMS[it.city]; if (list) { const k = list.findIndex(x => x.id === id); if (k >= 0) list.splice(k, 1); }
  const j = ITEMS.findIndex(x => x.id === id); if (j >= 0) ITEMS.splice(j, 1);
  delete BY_ID[id];
}
