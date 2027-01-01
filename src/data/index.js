import { genPlaces } from './make.js';
import { getRoute } from '../lib/routing.js';
import { distKm } from '../lib/utils.js';
import { ic } from '../lib/icons.js';
import { leerRepetidos, ordenBase, prestaPuesto, listaVisible, entradaAparte } from '../lib/repetidos.js';
import { ZONAS } from '../lib/zonas.js';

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
const CITY_ALL = {};   // v58.69: todo lo publicado de cada ciudad cargada, tal cual viene en su archivo y en su orden (también los repetidos, que no se ofrecen)
const CITY_REP = {};   // v58.69: los repetidos de cada ciudad cargada que tiene alguno (ver lib/repetidos.js)
export const isLoaded = id => !!CITY_ITEMS[id];
export const loadedIds = () => Object.keys(CITY_ITEMS);
// raw = { mano: lugares escritos a mano, gen: filas que bajó el importador, walks: caminatas, tr?: transporte público (v58.54), rep?: lugares repetidos (v58.69) }.
// Dentro de cada categoría, primero van los escritos a mano (los de mayor importancia, a ojo) y después los importados, del más al menos famoso.
// true = se registró; false = ya estaba cargada.
export function registerCity(id, raw) {
  if (CITY_ITEMS[id]) return false;
  const places = [...(raw.mano || []), ...genPlaces(raw.gen || [])];
  CITY_ALL[id] = [...places, ...(raw.walks || []).map(asItem)].map(it => ({ ...it, city: id }));
  CITY_ITEMS[id] = [...CITY_ALL[id]];
  for (const it of CITY_ALL[id]) BY_ID[it.id] = it;
  juntarRepetidos(id, raw);
  const tr = raw.tr;   // un archivo de ciudad viejo (guardado en el teléfono) o una ciudad sin datos no lo traen: la ciudad queda como siempre
  if (tr && typeof tr === 'object' && Array.isArray(tr.o) && Array.isArray(tr.e) && Array.isArray(tr.l) && tr.e.length) CITY_TR[id] = tr;
  return true;
}
// v58.69 · Lugares repetidos (lib/repetidos.js). El que queda es una ficha nueva que sabe qué incluye, dura la visita completa (la parte más larga, o lo que se
// fijó) y, si se indicó, toma el horario y el precio de esa parte, con sus marcas de estimado. A un lugar escrito a mano no se le cambia nada de eso.
// Si no tenía fotos y su gemelo (el mismo lugar con otro nombre) sí, usa las del gemelo.
// Los repetidos salen de la lista de la ciudad pero siguen en BY_ID: un viaje guardado que los usa no pierde nada (ver verRepetidos).
function juntarRepetidos(id, raw) {
  const de = new Map(CITY_ALL[id].map(it => [it.id, it])), grupos = leerRepetidos(raw.rep, x => de.has(x));
  if (!grupos.length) return;
  const mano = new Set((raw.mano || []).map(it => it.id)), filas = new Map((raw.gen || []).map(f => ['wd-' + f[0], f]));
  for (const g of grupos) {
    const k = de.get(g.queda), f = filas.get(g.queda), d = g.datos && filas.get(g.datos);
    // la fila de siempre con el horario (6 a 8), el precio (10) y las marcas (12) de la parte indicada; el tiempo de visita sigue con su propia marca
    const conDatos = f && d ? genPlaces([[...f.slice(0, 6), d[6], d[7], d[8], f[9], d[10], f[11], ['h', 's', 'p', 'v', 'm'].filter(m => ('vm'.includes(m) ? f : d)[12].includes(m)).join('')]])[0] : k;
    const gemelo = g.ocultos.find(o => o.tipo === '=' && de.get(o.id).wiki);
    const nuevo = { ...k, ...conDatos, wiki: k.wiki || (gemelo ? de.get(gemelo.id).wiki : null), incluye: g.ocultos.map(o => ({ id: o.id, name: de.get(o.id).name, tipo: o.tipo, ...(o.tipo === '+' && entradaAparte(conDatos, de.get(o.id)) ? { aparte: true } : {}) })) };
    g.sola = k.visit;
    g.entera = mano.has(k.id) ? k.visit : g.min || Math.max(k.visit, ...g.ocultos.filter(o => o.tipo !== '-').map(o => de.get(o.id).visit));
    BY_ID[k.id] = nuevo;
    for (const o of g.ocultos) BY_ID[o.id] = { ...de.get(o.id), incluidoEn: { id: k.id, tipo: o.tipo } };
  }
  CITY_REP[id] = { base: ordenBase(CITY_ALL[id].map(it => it.id), grupos, x => de.get(x).cat, ZONAS.top), grupos, de };
  verCiudad(id, new Set(), new Set(), false);
}
// Rehace por dentro la lista de una ciudad (los demás archivos guardan la misma referencia). Los lugares propios quedan al final, como siempre.
function verCiudad(id, usados, dias, armado) {
  const r = CITY_REP[id], v = listaVisible(r.base, r.grupos, usados, dias, armado), lista = CITY_ITEMS[id];
  for (const g of r.grupos) BY_ID[g.queda].visit = v.enteras.has(g.queda) ? g.entera : g.sola;
  if (v.ids.join() === r.van) return;
  r.van = v.ids.join();
  lista.splice(0, lista.length, ...v.ids.map(x => BY_ID[x]), ...lista.filter(it => !r.de.has(it.id)));
  if (CITY_ID === id) ITEMS.splice(0, ITEMS.length, ...lista);
}
// Qué repetidos se ven en las ciudades cargadas: los que el viaje abierto usa (usados y dias: ids, ver usadosDe y enDiasDe en lib/repetidos.js).
// armado: mientras se arma un itinerario, con lo fijo y lo elegido.
export function verRepetidos(usados, dias = usados, armado = false) { for (const id of Object.keys(CITY_REP)) verCiudad(id, usados, dias, armado); }
// Todo lo publicado de una ciudad, tal cual está en su archivo (también los repetidos): para las pruebas de datos y los guiones que buscan un lugar por su número.
export const cityAll = id => CITY_ALL[id] || [];
// El puesto de cada lugar en su ciudad, del más al menos importante: el de siempre, contando los repetidos (esconder uno no corre a los demás). El que queda de un
// grupo tiene el mejor del grupo (sin contar un edificio que ya no existe: prestaPuesto); los lugares propios van al final.
export function cityRank(id) {
  const m = new Map(), r = CITY_REP[id], tipo = x => r.de.get(x).cat;
  for (const it of [...cityAll(id), ...(CITY_ITEMS[id] || [])]) if (!m.has(it.id)) m.set(it.id, m.size);
  for (const g of r ? r.grupos : []) m.set(g.queda, Math.min(...[g.queda, ...g.ocultos.filter(o => prestaPuesto(o, tipo)).map(o => o.id)].map(x => m.get(x))));
  return m;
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
