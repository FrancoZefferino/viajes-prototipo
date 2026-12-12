import { PLACES as P_PARIS } from './places.js';
import { WALKS as W_PARIS } from './walks.js';
import { PLACES as P_ROMA, WALKS as W_ROMA } from './roma.js';
import { PLACES as P_LONDRES, WALKS as W_LONDRES } from './londres.js';
import * as MADRID from './madrid.js';
import * as BARCELONA from './barcelona.js';
import * as VENECIA from './venecia.js';
import * as BERLIN from './berlin.js';
import * as PRAGA from './praga.js';
import * as VIENA from './viena.js';
import * as LISBOA from './lisboa.js';
import * as MUNICH from './munich.js';
import { genPlaces } from './make.js';
// Lugares que bajó el importador (scripts/importador) de Wikidata y OpenStreetMap: se suman, al final de cada categoría, a los escritos a mano.
import { GEN as G_PARIS } from './gen/paris.js';
import { GEN as G_ROMA } from './gen/roma.js';
import { GEN as G_MADRID } from './gen/madrid.js';
import { GEN as G_BARCELONA } from './gen/barcelona.js';
import { GEN as G_VENECIA } from './gen/venecia.js';
import { GEN as G_BERLIN } from './gen/berlin.js';
import { GEN as G_PRAGA } from './gen/praga.js';
import { GEN as G_VIENA } from './gen/viena.js';
import { GEN as G_LISBOA } from './gen/lisboa.js';
import { GEN as G_MUNICH } from './gen/munich.js';
import { GEN as G_MILAN } from './gen/milan.js';
import { GEN as G_NIZA } from './gen/niza.js';
import { GEN as G_SALZBURGO } from './gen/salzburgo.js';
import { GEN as G_LONDRES } from './gen/londres.js';
import { GEN as G_AMSTERDAM } from './gen/amsterdam.js';
import { GEN as G_FLORENCIA } from './gen/florencia.js';
import { GEN as G_BUDAPEST } from './gen/budapest.js';
import { GEN as G_ESTAMBUL } from './gen/estambul.js';
import { GEN as G_EDIMBURGO } from './gen/edimburgo.js';
import { GEN as G_ATENAS } from './gen/atenas.js';
import { GEN as G_SEVILLA } from './gen/sevilla.js';
import { GEN as G_OPORTO } from './gen/oporto.js';
import { GEN as G_COPENHAGUE } from './gen/copenhague.js';
import { GEN as G_ESTOCOLMO } from './gen/estocolmo.js';
import { GEN as G_CRACOVIA } from './gen/cracovia.js';
import { GEN as G_DUBROVNIK } from './gen/dubrovnik.js';
import { GEN as G_DUBLIN } from './gen/dublin.js';
import { GEN as G_BRUJAS } from './gen/brujas.js';
import { GEN as G_NAPOLES } from './gen/napoles.js';
import { GEN as G_GRANADA } from './gen/granada.js';
import { GEN as G_BRUSELAS } from './gen/bruselas.js';
import { GEN as G_LUCERNA } from './gen/lucerna.js';
import { GEN as G_VALENCIA } from './gen/valencia.js';
import { GEN as G_TALLIN } from './gen/tallin.js';
import { GEN as G_SPLIT } from './gen/split.js';
import { GEN as G_ESTRASBURGO } from './gen/estrasburgo.js';
import { GEN as G_BOLONIA } from './gen/bolonia.js';
import { GEN as G_VERONA } from './gen/verona.js';
import { GEN as G_BERGEN } from './gen/bergen.js';
import { GEN as G_REIKIAVIK } from './gen/reikiavik.js';
import { GEN as G_LAVALETA } from './gen/lavaleta.js';
import { GEN as G_LYON } from './gen/lyon.js';
import { GEN as G_ZURICH } from './gen/zurich.js';
import { GEN as G_SANSEBASTIAN } from './gen/sansebastian.js';
import { GEN as G_BURDEOS } from './gen/burdeos.js';
import { GEN as G_PALERMO } from './gen/palermo.js';
import { GEN as G_GANTE } from './gen/gante.js';
import { GEN as G_LIUBLIANA } from './gen/liubliana.js';
import { GEN as G_VARSOVIA } from './gen/varsovia.js';
import { GEN as G_HAMBURGO } from './gen/hamburgo.js';
import { GEN as G_OSLO } from './gen/oslo.js';
import { GEN as G_HELSINKI } from './gen/helsinki.js';
import { GEN as G_MALAGA } from './gen/malaga.js';
import { GEN as G_SIENA } from './gen/siena.js';
import { GEN as G_RIGA } from './gen/riga.js';
import { GEN as G_GDANSK } from './gen/gdansk.js';
import { GEN as G_BUCAREST } from './gen/bucarest.js';
import { GEN as G_INNSBRUCK } from './gen/innsbruck.js';
import { GEN as G_MARSELLA } from './gen/marsella.js';
import { GEN as G_VILNA } from './gen/vilna.js';
import { GEN as G_SARAJEVO } from './gen/sarajevo.js';
import { GEN as G_COLONIA } from './gen/colonia.js';
import { GEN as G_KOTOR } from './gen/kotor.js';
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

// Orden en que se ofrecen las caminatas de París (cortas y largas intercaladas) para el armado automático.
// En las demás ciudades se respeta el orden en que están escritas.
const WALK_ORDER = ['w-sena', 'w-trocadero', 'w-montmartre', 'w-islas', 'w-pasajes', 'w-marais', 'w-puentes', 'w-latino', 'w-vendome', 'w-canal', 'w-champs', 'w-eje', 'w-coulee'];
const paris = [...W_PARIS].sort((a, b) => WALK_ORDER.indexOf(a.id) - WALK_ORDER.indexOf(b.id));

// Datos de cada ciudad: lugares (el orden de la lista = importancia) y caminatas recomendadas
// Dentro de cada categoría, primero van los escritos a mano (los de mayor importancia, a ojo) y después los importados, del más al menos famoso.
const con = (mano, gen) => [...mano, ...genPlaces(gen)];
const DATA = {
  paris: { places: con(P_PARIS, G_PARIS), walks: paris },
  roma: { places: con(P_ROMA, G_ROMA), walks: W_ROMA },
  londres: { places: con(P_LONDRES, G_LONDRES), walks: W_LONDRES },
  madrid: { places: con(MADRID.PLACES, G_MADRID), walks: MADRID.WALKS },
  barcelona: { places: con(BARCELONA.PLACES, G_BARCELONA), walks: BARCELONA.WALKS },
  venecia: { places: con(VENECIA.PLACES, G_VENECIA), walks: VENECIA.WALKS },
  berlin: { places: con(BERLIN.PLACES, G_BERLIN), walks: BERLIN.WALKS },
  praga: { places: con(PRAGA.PLACES, G_PRAGA), walks: PRAGA.WALKS },
  viena: { places: con(VIENA.PLACES, G_VIENA), walks: VIENA.WALKS },
  lisboa: { places: con(LISBOA.PLACES, G_LISBOA), walks: LISBOA.WALKS },
  munich: { places: con(MUNICH.PLACES, G_MUNICH), walks: MUNICH.WALKS },
  // Ciudades nuevas: solo con lo importado (sin caminatas ni excursiones escritas)
  milan: { places: genPlaces(G_MILAN), walks: [] },
  niza: { places: genPlaces(G_NIZA), walks: [] },
  salzburgo: { places: genPlaces(G_SALZBURGO), walks: [] },
  // v57.1: 49 ciudades más, también solo con lo importado
  amsterdam: { places: genPlaces(G_AMSTERDAM), walks: [] },
  florencia: { places: genPlaces(G_FLORENCIA), walks: [] },
  budapest: { places: genPlaces(G_BUDAPEST), walks: [] },
  estambul: { places: genPlaces(G_ESTAMBUL), walks: [] },
  edimburgo: { places: genPlaces(G_EDIMBURGO), walks: [] },
  atenas: { places: genPlaces(G_ATENAS), walks: [] },
  sevilla: { places: genPlaces(G_SEVILLA), walks: [] },
  oporto: { places: genPlaces(G_OPORTO), walks: [] },
  copenhague: { places: genPlaces(G_COPENHAGUE), walks: [] },
  estocolmo: { places: genPlaces(G_ESTOCOLMO), walks: [] },
  cracovia: { places: genPlaces(G_CRACOVIA), walks: [] },
  dubrovnik: { places: genPlaces(G_DUBROVNIK), walks: [] },
  dublin: { places: genPlaces(G_DUBLIN), walks: [] },
  brujas: { places: genPlaces(G_BRUJAS), walks: [] },
  napoles: { places: genPlaces(G_NAPOLES), walks: [] },
  granada: { places: genPlaces(G_GRANADA), walks: [] },
  bruselas: { places: genPlaces(G_BRUSELAS), walks: [] },
  lucerna: { places: genPlaces(G_LUCERNA), walks: [] },
  valencia: { places: genPlaces(G_VALENCIA), walks: [] },
  tallin: { places: genPlaces(G_TALLIN), walks: [] },
  split: { places: genPlaces(G_SPLIT), walks: [] },
  estrasburgo: { places: genPlaces(G_ESTRASBURGO), walks: [] },
  bolonia: { places: genPlaces(G_BOLONIA), walks: [] },
  verona: { places: genPlaces(G_VERONA), walks: [] },
  bergen: { places: genPlaces(G_BERGEN), walks: [] },
  reikiavik: { places: genPlaces(G_REIKIAVIK), walks: [] },
  lavaleta: { places: genPlaces(G_LAVALETA), walks: [] },
  lyon: { places: genPlaces(G_LYON), walks: [] },
  zurich: { places: genPlaces(G_ZURICH), walks: [] },
  sansebastian: { places: genPlaces(G_SANSEBASTIAN), walks: [] },
  burdeos: { places: genPlaces(G_BURDEOS), walks: [] },
  palermo: { places: genPlaces(G_PALERMO), walks: [] },
  gante: { places: genPlaces(G_GANTE), walks: [] },
  liubliana: { places: genPlaces(G_LIUBLIANA), walks: [] },
  varsovia: { places: genPlaces(G_VARSOVIA), walks: [] },
  hamburgo: { places: genPlaces(G_HAMBURGO), walks: [] },
  oslo: { places: genPlaces(G_OSLO), walks: [] },
  helsinki: { places: genPlaces(G_HELSINKI), walks: [] },
  malaga: { places: genPlaces(G_MALAGA), walks: [] },
  siena: { places: genPlaces(G_SIENA), walks: [] },
  riga: { places: genPlaces(G_RIGA), walks: [] },
  gdansk: { places: genPlaces(G_GDANSK), walks: [] },
  bucarest: { places: genPlaces(G_BUCAREST), walks: [] },
  innsbruck: { places: genPlaces(G_INNSBRUCK), walks: [] },
  marsella: { places: genPlaces(G_MARSELLA), walks: [] },
  vilna: { places: genPlaces(G_VILNA), walks: [] },
  sarajevo: { places: genPlaces(G_SARAJEVO), walks: [] },
  colonia: { places: genPlaces(G_COLONIA), walks: [] },
  kotor: { places: genPlaces(G_KOTOR), walks: [] },
};

// Las caminatas recomendadas se tratan como un lugar más: empiezan en el primer punto y terminan en el último
const asItem = w => {
  const a = w.path[0], b = w.path[w.path.length - 1];
  return { ...w, cat: 'paseo', lat: a[0], lng: a[1], end: { lat: b[0], lng: b[1] },
    open: '00:00', close: '23:59', closed: [], ticket: false, price: 0 };
};

// ITEMS: lugares de la ciudad que se está mirando (mapa, Explorar, Caminatas).
// BY_ID: TODOS los lugares de todas las ciudades (un viaje puede tener varias). Cada lugar sabe su ciudad (it.city).
// Se rellenan "en el lugar" (los demás archivos guardan la misma referencia).
export const ITEMS = [];
export const BY_ID = {};
export let CITY_ID = null;
const CITY_ITEMS = {};
for (const [id, d] of Object.entries(DATA)) {
  CITY_ITEMS[id] = [...d.places, ...d.walks.map(asItem)].map(it => ({ ...it, city: id }));
  for (const it of CITY_ITEMS[id]) BY_ID[it.id] = it;
}
export const cityItems = id => CITY_ITEMS[id] || [];
export function setCityData(id) {
  CITY_ID = DATA[id] ? id : 'paris';
  ITEMS.length = 0;
  ITEMS.push(...CITY_ITEMS[CITY_ID]);
}
setCityData('paris');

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
const escH = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function registerMyPlace(p) {
  if (!p || !CITY_ITEMS[p.city]) return null;
  const it = {
    id: p.id, cat: p.cat, mine: true, city: p.city, name: p.name, wiki: null, lat: p.lat, lng: p.lng,
    open: '00:00', close: '23:59', closed: [], visit: p.visit || 60, ticket: false, price: p.price == null ? null : p.price,
    desc: p.note ? escH(p.note).replace(/\n/g, '<br>') : 'Un lugar que agregaste vos.', tip: '',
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
