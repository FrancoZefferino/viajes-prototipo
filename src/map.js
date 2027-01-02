// =====================================================================
// MAPA — MapLibre GL + OpenFreeMap (mapa real de OpenStreetMap, gratis, sin clave)
// Vistas: 'all' (todos los días, cada uno con su color; el hotel solo como
// referencia), un número de día (ese día + líneas punteadas hotel ↔ recorrido)
// o 'none' (solo los lugares, sin ningún recorrido).
// Lista ↔ mapa: pasar el cursor por un lugar de la lista (UI.hover) lo agranda y oscurece en el mapa;
// al hacer clic queda marcado (UI.sel) hasta que se desmarque. La ventana con fotos solo se abre desde el mapa.
// =====================================================================
import maplibregl from 'maplibre-gl';   // en el armado es el MapLibre global que carga vendor/maplibre-gl.js (puede faltar: ver initMap)
import 'maplibre-gl/dist/maplibre-gl.css';
import { ITEMS, BY_ID, GREY, dayColor, filterOn, cityTransport } from './data/index.js';
import { estacionesGeo, lineasDe, lugarDe, notaDeLineas, NOMBRE_TR, colorDeMedio, esClaro } from './lib/estaciones.js';
import { getCity, CITIES } from './data/cities.js';
import { ic } from './lib/icons.js';
import { ICONS, iconKey } from './data/icons.js';
import { getRoute } from './lib/routing.js';
import { trazaCoords } from './lib/traza.js';
import { rutaCreible } from './lib/rodeo.js';
import { S, UI } from './lib/state.js';
import { curHotel, hotelOf, onlyTripOn } from './lib/trip.js';
import { fmt, km, distKm } from './lib/utils.js';
import { passX } from './lib/explore.js';
import { rutaDeTramo, rutasDelDia } from './lib/lineas.js';
import { tituloDeTramo } from './lib/lineasvista.js';
import { profileFor } from './lib/prefs.js';

const STYLE = 'https://tiles.openfreemap.org/styles/liberty';
const EMPTY = { type: 'FeatureCollection', features: [] };
let map, ready = false, last = null, handlers = {}, markers = [], badges = [], hotelMarker = null, endMarker = null, gid = 0;
const markerEls = new Map();   // id → { el, base }  (base: ¿se ve sin necesidad de pasar el cursor?)
/* global __LUGARES__ */
const LUGARES = typeof __LUGARES__ !== 'undefined' ? __LUGARES__ : {};   // v58.15: id de ciudad → cantidad de lugares (se calcula al armar la app)
const Z_PINES = 10;   // sin viaje: más cerca que esto se ven los pines de la ciudad abierta; más lejos, los globos de las ciudades
const rootId = id => (BY_ID[id] && BY_ID[id].parent) || id;
const cityCenter = () => getCity(S.trip.city).center;

// Botón «Mi ubicación» (junto a los de zoom)
class LocateControl {
  onAdd() {
    this.c = document.createElement('div'); this.c.className = 'maplibregl-ctrl maplibregl-ctrl-group';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'loc-ctl'; b.title = 'Mi ubicación'; b.setAttribute('aria-label', 'Mi ubicación');
    b.innerHTML = ic('locate-fixed', 18); b.onclick = () => handlers.onLocate && handlers.onLocate();
    this.c.appendChild(b); return this.c;
  }
  onRemove() { if (this.c) this.c.remove(); }
}
// v58.17 (A1): el crédito del mapa es de la app, no del estilo. El control de atribución de MapLibre arma su HTML con lo que dice el estilo (viene de afuera) y el MapLibre
// 5.6.0 tenía una falla en el limpiador de ese HTML (GHSA-jrc7-96c5-q579, corregida en la 5.24.1; desde la v58.33 va la 5.24.2). Se mantiene igual: además, en el celular queda plegado detrás de una «i». Esto es texto fijo, siempre visible,
// con los tres créditos que pide OpenFreeMap (OpenFreeMap, © OpenMapTiles y datos de OpenStreetMap). Se arma solo con textContent y atributos: nunca con HTML.
const CREDITOS = [['OpenFreeMap', 'https://openfreemap.org'], ['© OpenMapTiles', 'https://www.openmaptiles.org/'], ['Datos de OpenStreetMap', 'https://www.openstreetmap.org/copyright']];
class CreditControl {
  onAdd() {
    const c = this.c = document.createElement('div'); c.className = 'maplibregl-ctrl map-credit';
    c.setAttribute('role', 'group'); c.setAttribute('aria-label', 'Créditos del mapa');
    CREDITOS.forEach(([texto, href], i) => {
      if (i) c.appendChild(document.createTextNode(' '));
      const a = document.createElement('a'); a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = texto; c.appendChild(a);
    });
    return c;
  }
  onRemove() { if (this.c) this.c.remove(); }
}
// Aviso sobre el mapa cuando no se puede mostrar el fondo (sin librería, sin estilo guardado…). El resto de la app sigue andando.
let mapEl = null, mapNote = null, mapWhy = '';
export const mapProblem = () => mapWhy;
function showNote(why, text) {
  mapWhy = why;
  if (!mapEl) return;
  if (!mapNote) { mapNote = document.createElement('div'); mapNote.id = 'mapnote'; mapNote.setAttribute('role', 'status'); mapEl.appendChild(mapNote); }
  mapNote.textContent = text; mapNote.hidden = false;
}
function hideNote() { mapWhy = ''; if (mapNote) mapNote.hidden = true; }
const NOTE = {
  lib: 'No se pudo cargar el mapa. Tus lugares, el itinerario y las entradas siguen funcionando; se reintenta al volver la conexión.',
  style: 'Sin conexión: el fondo del mapa de esta zona todavía no está guardado. Tus lugares y recorridos se ven igual.',
};
function bootLayers() {
  if (ready || !map) return;
  filtrosBase = null; estKey = null;   // estilo recién llegado: sus filtros son los de fábrica y la fuente de estaciones está vacía
  softenStyle(); addLayers(); ready = true; hideNote();
  if (last) renderMap(last);
}
// ¿se está señalando un punto del mapa? (el alojamiento o un lugar propio). Elegir el destino de un paseo (walkFrom) no cuenta: ahí lo que se toca es un pin
const senalando = () => !!(UI.pickHotel || UI.pickPlace);
export function initMap(el, h) {
  handlers = h; mapEl = el;
  if (typeof maplibregl === 'undefined' || !maplibregl || !maplibregl.Map) {
    // la librería del mapa no llegó: la app arranca igual (Inicio, itinerario, presupuesto y entradas no dependen del mapa)
    showNote('lib', NOTE.lib);
    window.addEventListener('online', () => {
      if (mapWhy !== 'lib' || document.getElementById('maplibre-retry')) return;
      const sc = document.createElement('script'); sc.id = 'maplibre-retry'; sc.src = 'vendor/maplibre-gl.js?v=5.24.2';
      sc.onload = () => { if (window.maplibregl && window.maplibregl.Map) { hideNote(); startMap(el, h, window.maplibregl); if (last) renderMap(last); } };
      sc.onerror = () => sc.remove();
      document.head.appendChild(sc);
    });
    return;
  }
  startMap(el, h, maplibregl);
}
let ML = null;
function startMap(el, h, lib) {
  ML = lib;
  try {
    map = new lib.Map({ container: el, style: STYLE, center: cityCenter(), zoom: getCity(S.trip.city).zoom, attributionControl: false });
    map.addControl(new CreditControl(), 'bottom-right');   // el primero en abrirse queda abajo del todo, donde estaba la atribución de MapLibre
    map.addControl(new lib.NavigationControl({ showCompass: false }), 'bottom-right');
    map.addControl(new LocateControl(), 'bottom-right');
  } catch (e) { map = null; showNote('lib', NOTE.lib); return; }
  map.on('load', bootLayers);
  // v58.33: el teléfono puede quitarle la memoria gráfica al mapa (segundo plano, poca memoria) y MapLibre descarta el estilo hasta que vuelve.
  // Al volver restaura lo que había (con las líneas de ANTES, que se dibujan de nuevo). Si no tenía nada que restaurar (se perdió antes de que
  // llegara el estilo, o dos veces seguidas) se pide otra vez; pedirlo cuando sí restaura borraría las capas de la app.
  const alVolver = () => { if (!ready) { bootLayers(); return; } cursorPaseos(true); drawLines(); estKey = null; drawStations(); };
  map.on('webglcontextlost', () => { if (ready) cursorPaseos(false); });
  map.on('webglcontextrestored', () => {
    map.off('style.load', alVolver);
    if (!map.style) { ready = false; try { map.setStyle(STYLE); } catch (e) { /* lo reintenta la vuelta de internet */ } }
    map.once('style.load', alVolver);
  });
  map.on('move', acomodarGlobos); map.on('resize', acomodarGlobos);   // en el mismo cuadro que el mapa (si no, los globos van un cuadro atrás al moverlo)
  // si el estilo no llega (sin conexión y nunca guardado), se avisa; cuando vuelve internet se reintenta solo
  map.on('error', ev => { if (!ready && ev && ev.error && !map.isStyleLoaded()) showNote('style', NOTE.style); });
  window.addEventListener('online', () => {
    if (ready || !map) return;
    try { map.setStyle(STYLE); map.once('style.load', bootLayers); } catch (e) { /* se reintenta la próxima vez */ }
  });
  map.on('click', e => {
    // v58.73: mientras se señala un punto, el toque es para eso, caiga donde caiga (también sobre el ícono del alojamiento, un pin, un cartelito o un paseo dibujado)
    if (senalando()) { cerrarEstacion(); handlers.onMapClick && handlers.onMapClick(e.lngLat); return; }
    const t = e.originalEvent && e.originalEvent.target;
    if (t && t.closest && t.closest('.mk, .hotel-mk, .tr-mk, .wk-mk')) { cerrarEstacion(); return; }   // tocar un pin cierra la ventanita de una estación
    if (t && t.closest && t.closest('.tr-pop')) return;   // un toque dentro de la ventanita de una estación no es un toque en el mapa
    const est = estacionEn(e.point);
    cerrarEstacion();
    if (est) { abrirEstacion(est); return; }
    if (ready && map.style) {
      const f = map.queryRenderedFeatures(e.point, { layers: ['walk-hit'] });
      if (f.length) { handlers.openItem(f[0].properties.id); return; }
    }
    handlers.onMapClick && handlers.onMapClick(e.lngLat);
  });
}

// Mapa más limpio: se esconden los escudos de las rutas (N 104, A 1…); los colores se suavizan desde el CSS (.maplibregl-canvas)
function softenStyle() {
  try {
    for (const l of (map.getStyle().layers || [])) if (/shield/i.test(l.id)) map.setLayoutProperty(l.id, 'visibility', 'none');
  } catch (e) { /* si el estilo cambia de nombres, no pasa nada: queda como estaba */ }
}
export const resizeMap = () => map && map.resize();
// Punto azul con tu ubicación (GPS). pos: { lat, lng } o null para sacarlo
let meMarker = null;
export function setMe(pos) {
  if (!map) return;
  if (!pos) { if (meMarker) { meMarker.remove(); meMarker = null; } return; }
  if (!meMarker) {
    const el = document.createElement('div'); el.className = 'me-mk'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Tu ubicación'); el.innerHTML = '<i></i>';
    meMarker = new ML.Marker({ element: el }).setLngLat([pos.lng, pos.lat]).addTo(map);
  } else meMarker.setLngLat([pos.lng, pos.lat]);
}
export function flyMe(pos) { if (map && pos) map.flyTo({ center: [pos.lng, pos.lat], zoom: Math.max(map.getZoom(), 14.5), duration: 700 }); }
export function goToCity() {
  if (!map) return;
  const c = getCity(S.trip.city);
  map.flyTo({ center: c.center, zoom: c.zoom, duration: 800 });
}

export function focusItem(it) {
  if (!map) return;
  if (it.path) {
    const b = new ML.LngLatBounds();
    it.path.forEach(([lat, lng]) => b.extend([lng, lat]));
    map.fitBounds(b, { padding: 90, maxZoom: 16, duration: 600 });
  } else map.flyTo({ center: [it.lng, it.lat], zoom: Math.max(map.getZoom(), 15), duration: 600 });
}

// Muestra "más o menos dónde está" un lugar: si ya se ve bien en el mapa no se mueve nada
export function showItem(it) {
  if (!map) return;
  if (it.path) { focusItem(it); return; }
  const p = map.project([it.lng, it.lat]), c = map.getContainer();
  const inside = p.x > 90 && p.x < c.clientWidth - 90 && p.y > 150 && p.y < c.clientHeight - 90;
  if (inside && map.getZoom() >= 12.5) return;
  map.easeTo({ center: [it.lng, it.lat], zoom: Math.max(map.getZoom(), 14.5), duration: 600 });
}

// Pone la clase de "cursor encima" (.hov) o "marcado" (.sel) y muestra los lugares ocultos mientras estén así
let applied = { hover: null, sel: null };
export function highlight() {
  applyHighlight();
  const changed = [applied.hover, applied.sel, UI.hover, UI.sel].filter(Boolean);
  const selChanged = applied.sel !== UI.sel;
  applied = { hover: UI.hover, sel: UI.sel };
  if (selChanged || changed.some(id => BY_ID[id] && BY_ID[id].path)) drawLines();
}
// Con una caminata marcada (clic), lo demás queda casi transparente para ver bien su recorrido
const walkSelected = () => !!(UI.sel && BY_ID[UI.sel] && BY_ID[UI.sel].path);
function applyHighlight() {
  const ws = walkSelected();
  for (const [id, m] of markerEls) {
    const hov = UI.hover === id, sel = UI.sel === id;
    m.el.style.display = m.base || hov || sel ? '' : 'none';
    m.el.classList.toggle('hov', hov && !sel);
    m.el.classList.toggle('sel', sel);
    m.el.classList.toggle('dimmed', ws && !sel && !hov);
    m.el.style.zIndex = sel ? 10 : hov ? 8 : m.z;
  }
  badges.forEach(b => b.getElement().classList.toggle('dimmed', ws));
  if (endMarker) endMarker.getElement().classList.toggle('dimmed', ws);
}

// Flechitas de sentido (›), dibujadas en un canvas. 'chev-w': blanca, va dentro de las líneas gruesas;
// 'chev-<color>': del color del día con borde blanco, va sobre las líneas finas (transporte, alojamiento).
function chevron(color) {
  const k = 4;   // se dibuja a 4× para que se vea nítida en pantallas de alta densidad
  const W = (color ? 11 : 8) * k, H = (color ? 12 : 8) * k, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.lineCap = 'round'; g.lineJoin = 'round';
  const hh = (color ? 3 : 2.7) * k, dx = (color ? 1.05 : 0.95) * k;   // media altura y profundidad de la › (abierta, como un ^ ancho)
  const path = () => { g.beginPath(); g.moveTo(W / 2 - dx, H / 2 - hh); g.lineTo(W / 2 + dx, H / 2); g.lineTo(W / 2 - dx, H / 2 + hh); g.stroke(); };
  if (color) { g.strokeStyle = '#fff'; g.lineWidth = 4.4 * k; path(); g.strokeStyle = color; g.lineWidth = 2 * k; path(); }
  else { g.strokeStyle = '#fff'; g.lineWidth = 1.9 * k; path(); }
  return g.getImageData(0, 0, W, H);
}

// Cada tramo se dibuja un poquito corrido hacia su derecha (como los carriles de una calle):
// si la ida y la vuelta pasan por el mismo lugar, quedan una al lado de la otra, cada una con sus flechas.
const Z = (a, b) => ['interpolate', ['linear'], ['zoom'], 12, a, 15, b];
const ARROW_ZOOM = 13;   // con el mapa más alejado no se dibujan flechas

// Única puerta para dibujar las líneas: sin estilo (memoria gráfica perdida o todavía armándose) no hace nada
function drawLines() {
  const src = ready && last && map.style && map.getSource('lines');
  if (src) src.setData(buildLines(last.plans));
}
// El cursor de «se puede tocar» sobre un paseo. Sus escuchas miran el estilo en cada movimiento: se sacan mientras no hay estilo
const manito = () => { map.getCanvas().style.cursor = 'pointer'; }, flecha = () => { map.getCanvas().style.cursor = ''; };
function cursorPaseos(on) {
  for (const capa of ['walk-hit', 'estaciones', 'estaciones-viaje']) {   // v58.54: también sobre una estación
    map.off('mouseenter', capa, manito); map.off('mouseleave', capa, flecha);   // nunca dos veces la misma escucha
    if (on) { map.on('mouseenter', capa, manito); map.on('mouseleave', capa, flecha); }
  }
  if (!on) flecha();
}

// v58.54 · Caminatas 4, parte A · Estaciones de transporte público (metro, tranvía, tren, funicular, teleférico y barco) de la ciudad que se ve.
// Los datos vienen con la ciudad (cityTransport) y salen de OpenStreetMap; qué se dibuja lo decide src/lib/estaciones.js con S.tr (botón «Estaciones» y
// filtros). Es una capa del mapa, no marcadores: son cientos. Aparecen al acercar (Z_EST) y, si no entran todas, primero las del metro y el tren.
// Donde Belanco dibuja las suyas, las estaciones y paradas del mapa de fondo se tapan (si no, se verían dos veces y con otro dibujo); los aeropuertos quedan.
const Z_EST = 13;
const Z_EST_VIAJE = 11;   // v58.55: las estaciones que usa el viaje se ven desde más lejos
const DIBUJO_TR = {   // cada dibujo, en una caja de 24 × 24 (trazo blanco sobre el círculo del color del medio)
  metro: ['M6.5 17.5v-11l5.5 7 5.5-7v11'],
  tranvia: ['M6 3h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M4 11h16', 'M12 3v8', 'm8 19-2 3', 'm18 22-2-3', 'M8 15h.01', 'M16 15h.01'],
  tren: ['M8 3.1V7a4 4 0 0 0 8 0V3.1', 'm9 15-1-1', 'm15 15 1-1', 'M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z', 'm8 19-2 3', 'm16 19 2 3'],
  cable: ['m2 8 20-5', 'M12 12V5.5', 'M7 12h10a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-4a3 3 0 0 1 3-3z', 'M4 17h16', 'M9 12v5', 'M15 12v5'],
  barco: ['M12 2v2', 'M12 9.189V13', 'M19 12V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6', 'M19.38 19A11.6 11.6 0 0 0 21 13l-8.188-3.639a2 2 0 0 0-1.624 0L3 13.001a11.6 11.6 0 0 0 2.81 7.76',
    'M2 20c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1'],
};
function dibujoEstacion(medio) {
  const k = 4, T = 24 * k, c = document.createElement('canvas');   // a 4×, como las flechas
  c.width = c.height = T;
  const g = c.getContext('2d');
  g.beginPath(); g.arc(T / 2, T / 2, 10.6 * k, 0, Math.PI * 2); g.fillStyle = colorDeMedio(medio); g.fill();
  g.lineWidth = 1.5 * k; g.strokeStyle = '#fff'; g.stroke();
  const e = 0.56 * k;
  g.translate(T / 2 - 12 * e, T / 2 - 12 * e); g.scale(e, e);
  g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const d of DIBUJO_TR[medio === 'funi' || medio === 'tele' ? 'cable' : medio] || []) g.stroke(new Path2D(d));
  return c;
}
// El mismo dibujo, para la página (las filas de los filtros): una imagen en un enlace «data:»
const dibujosUrl = {};
export function stationIcon(medio) {
  try { return dibujosUrl[medio] || (dibujosUrl[medio] = dibujoEstacion(medio).toDataURL()); } catch (e) { return ''; }
}
// Las capas del mapa de fondo que dibujan estaciones y paradas, y las clases que se les tapan (así vienen en OpenMapTiles).
// Las paradas de ómnibus («bus») no se tapan: Belanco todavía no las dibuja, y sin las del fondo no quedaría ninguna a la vista.
const BASE_TR = ['poi_transit', 'poi_r1', 'poi_r7', 'poi_r20'];
const SIN_TR = ['!', ['match', ['get', 'class'], ['railway', 'ferry_terminal', 'aerialway'], true, false]];
let filtrosBase = null;   // capa → su filtro de fábrica (se lee una vez por estilo)
function taparBase(tapar) {
  try {
    if (!filtrosBase) { filtrosBase = {}; for (const id of BASE_TR) if (map.getLayer(id)) filtrosBase[id] = map.getFilter(id) || null; }
    for (const id of Object.keys(filtrosBase)) { const f = filtrosBase[id]; map.setFilter(id, tapar ? (f ? ['all', f, SIN_TR] : SIN_TR) : f); }
  } catch (e) { /* si el estilo cambia de nombres o de forma, el mapa de fondo queda como estaba */ }
}
let estCiudad = null, estKey = null, popEst = null;
const CAPAS_EST = ['estaciones', 'estaciones-viaje'];   // las de la ciudad y, encima, las que usa el viaje (v58.55)
// v58.55 · parte B: las estaciones que usan los tramos en transporte de lo que se ve (un día, o todos; con «Ninguno», ninguna). Números de estación.
function estacionesDelViaje() {
  const out = [];
  if (!last || UI.view === 'none') return out;
  const single = typeof UI.view === 'number', perfil = profileFor(S);
  for (const p of last.plans || []) {
    if ((single && p.d !== UI.view) || !p.sim) continue;
    for (const i of rutasDelDia(p.sim, S.trip.city, perfil).usadas) if (!out.includes(i)) out.push(i);
  }
  return out;
}
function drawStations() {
  const src = ready && map.style && map.getSource('estaciones');
  if (!src) return;
  const id = S.trip.city, tr = cityTransport(id), usadas = tr ? estacionesDelViaje() : [], key = (tr ? id : '') + '|' + JSON.stringify(S.tr) + '|' + usadas.join(',');
  if (key === estKey) return;
  estKey = key; estCiudad = tr ? id : null;
  cerrarEstacion();
  src.setData(tr ? estacionesGeo(tr, S.tr, usadas) : EMPTY);
  taparBase(!!tr);
}
export function cerrarEstacion() { if (popEst) { try { popEst.remove(); } catch (e) { /* ya no está */ } popEst = null; } }
// La estación que hay donde se tocó (con un margen para el dedo), o null. Mientras se señala un lugar en el mapa, ninguna: el toque es para eso.
function estacionEn(pt) {
  if (!ready || !map.style || !map.getLayer('estaciones') || senalando() || UI.walkFrom) return null;
  const m = 9, fs = map.queryRenderedFeatures([[pt.x - m, pt.y - m], [pt.x + m, pt.y + m]], { layers: CAPAS_EST.filter(c => map.getLayer(c)) });
  let mejor = null, d = Infinity;
  for (const f of fs) { const q = map.project(f.geometry.coordinates), x = Math.hypot(q.x - pt.x, q.y - pt.y); if (x < d) { d = x; mejor = f; } }
  return mejor;
}
// La ventanita de una estación: nombre, medio y líneas. Todo es texto que viene de afuera (OpenStreetMap): se pone con textContent, nunca como HTML.
function abrirEstacion(f) {
  const tr = cityTransport(estCiudad), p = f.properties, donde = tr && lugarDe(tr, p.i);
  if (!donde || !ML || !ML.Popup) return;
  const medio = NOMBRE_TR[p.m] || '', el = document.createElement('div'), n = document.createElement('b');
  el.className = 'trp'; n.className = 'trp-n'; n.textContent = p.n || medio; el.appendChild(n);
  const m = document.createElement('div'), punto = document.createElement('i');
  m.className = 'trp-m'; punto.style.background = colorDeMedio(p.m); m.append(punto, document.createTextNode(medio)); el.appendChild(m);
  const ls = lineasDe(tr, p.i);
  if (ls.length) {
    const w = document.createElement('div'); w.className = 'trp-l'; w.setAttribute('aria-label', 'Líneas');
    for (const l of ls.slice(0, 16)) {
      const c = document.createElement('span'); c.className = 'trl'; c.textContent = l.ref;
      if (l.color) { c.style.background = l.color; c.style.borderColor = l.color; c.style.color = esClaro(l.color) ? '#111' : '#fff'; }
      w.appendChild(c);
    }
    if (ls.length > 16) { const mas = document.createElement('span'); mas.className = 'trl mas'; mas.textContent = `+${ls.length - 16}`; w.appendChild(mas); }
    el.appendChild(w);
  }
  // de dónde salen las líneas y que la lista puede no estar completa (lo no confirmado no se muestra como confirmado)
  if (p.u) { const v = document.createElement('div'); v.className = 'trp-viaje'; v.textContent = 'La usa una línea sugerida para tu viaje'; el.appendChild(v); }   // v58.55
  const nota = document.createElement('div'); nota.className = 'trp-nota'; nota.textContent = notaDeLineas(p.m, ls.length); el.appendChild(nota);
  popEst = new ML.Popup({ closeButton: false, closeOnClick: false, className: 'tr-pop', offset: 13, maxWidth: '250px' }).setLngLat([donde.lng, donde.lat]).setDOMContent(el).addTo(map);
}
// Para las pruebas: qué estaciones tiene AHORA el mapa (leídas de la fuente) y cómo quedaron los filtros del mapa de fondo; null si el mapa no está
export function drawnStations() {
  const src = map && map.style && map.getSource('estaciones');
  if (!src) return null;
  const fs = src.serialize().data.features || [], porGrupo = {}, base = {};
  for (const f of fs) porGrupo[f.properties.g] = (porGrupo[f.properties.g] || 0) + 1;
  for (const id of BASE_TR) if (map.getLayer(id)) base[id] = map.getFilter(id) || null;
  const cv = map.getLayer('estaciones-viaje');
  return { ciudad: estCiudad, total: fs.length, porGrupo, minzoom: map.getLayer('estaciones').minzoom, base,
    usadas: fs.filter(f => f.properties.u === 1).map(f => f.properties.n), capaViaje: cv ? { minzoom: cv.minzoom, filtro: map.getFilter('estaciones-viaje') || null } : null };
}
// Para las pruebas: lleva el mapa a una estación (por su nombre) y dice en qué punto de la página quedó, para tocarla de verdad
export function goToStation(nombre) {
  const src = map && map.style && map.getSource('estaciones');
  const f = src && (src.serialize().data.features || []).find(x => x.properties.n === nombre);
  if (!f) return null;
  map.jumpTo({ center: f.geometry.coordinates, zoom: 16 });
  const q = map.project(f.geometry.coordinates), r = map.getContainer().getBoundingClientRect();
  return { x: r.left + q.x, y: r.top + q.y };
}
function addLayers() {
  map.addSource('lines', { type: 'geojson', data: EMPTY });
  map.on('styleimagemissing', e => {
    if (map.hasImage(e.id)) return;
    if (e.id.startsWith('tr-')) { const c = dibujoEstacion(e.id.slice(3)); map.addImage(e.id, c.getContext('2d').getImageData(0, 0, c.width, c.height), { pixelRatio: 4 }); return; }
    if (!e.id.startsWith('chev-')) return;
    map.addImage(e.id, chevron(e.id === 'chev-w' ? null : '#' + e.id.slice(5)), { pixelRatio: 4 });
  });
  // v58.54: estaciones de transporte público. Van debajo de los recorridos del viaje. El nombre, solo si el estilo trae tipografías (de cerca)
  map.addSource('estaciones', { type: 'geojson', data: EMPTY });
  const letras = !!(map.getStyle() || {}).glyphs;
  map.addLayer({ id: 'estaciones', type: 'symbol', source: 'estaciones', minzoom: Z_EST, filter: ['!=', ['get', 'u'], 1],   // v58.55: las del viaje van en su capa, más arriba
    layout: { 'icon-image': ['concat', 'tr-', ['get', 'm']], 'icon-size': ['interpolate', ['linear'], ['zoom'], 13, 0.68, 16, 1], 'symbol-sort-key': ['get', 'p'], 'icon-padding': 1,
      ...(letras ? { 'text-field': ['step', ['zoom'], '', 15, ['get', 'n']], 'text-font': ['Noto Sans Regular'], 'text-size': 11.5, 'text-anchor': 'top', 'text-offset': [0, 1.05], 'text-max-width': 8, 'text-optional': true } : {}) },
    paint: letras ? { 'text-color': '#3a4250', 'text-halo-color': '#fff', 'text-halo-width': 1.4 } : {} });
  const round = { 'line-join': 'round', 'line-cap': 'round' };
  const color = ['get', 'color'];
  // faded: otro día (viendo un día); dim: no es un tramo del lugar marcado
  const op = v => ['case', ['==', ['get', 'faded'], true], 0.22, ['==', ['get', 'dim'], true], 0.25, v];
  const kind = k => ['==', ['get', 'kind'], k];
  const hl = (n, big) => ['case', ['any', ['==', ['get', 'hl'], true], ['==', ['get', 'focus'], true]], big, n];
  const OFF = { walk: Z(1.8, 3.2), path: Z(3.3, 4.8), transit: Z(1.6, 2.2), hotel: Z(2, 2.6) };
  // paseos sin día: gris punteado
  map.addLayer({ id: 'walk-idle', type: 'line', source: 'lines', filter: kind('idle'), layout: round,
    paint: { 'line-color': ['case', ['==', ['get', 'hl'], true], '#6b6a66', GREY], 'line-width': ['case', ['==', ['get', 'hl'], true], 6, 4], 'line-opacity': op(0.85), 'line-dasharray': [1, 1.6] } });
  // tramos en transporte: guiones
  map.addLayer({ id: 'leg-transit', type: 'line', source: 'lines', filter: kind('transit'), layout: { 'line-join': 'round', 'line-cap': 'butt' },
    paint: { 'line-color': color, 'line-width': 3, 'line-opacity': op(0.85), 'line-dasharray': [3, 2], 'line-offset': OFF.transit } });
  // tramos a pie: puntitos, como las indicaciones a pie de cualquier mapa (v58.1). El paseo a pie recomendado es, en cambio, la línea gruesa con borde blanco de abajo
  map.addLayer({ id: 'leg-walk', type: 'line', source: 'lines', filter: kind('walk'), layout: round,
    paint: { 'line-color': color, 'line-width': Z(hl(3.6, 5), hl(5.4, 7)), 'line-opacity': op(0.95), 'line-dasharray': [0.1, 1.9], 'line-offset': OFF.walk } });
  // paseos asignados: línea gruesa con borde blanco
  map.addLayer({ id: 'walk-path-casing', type: 'line', source: 'lines', filter: kind('path'), layout: round,
    paint: { 'line-color': '#fff', 'line-width': Z(hl(9.5, 13), hl(11.5, 14.5)), 'line-opacity': op(0.9), 'line-offset': OFF.path } });
  map.addLayer({ id: 'walk-path', type: 'line', source: 'lines', filter: kind('path'), layout: round,
    paint: { 'line-color': color, 'line-width': Z(hl(6.5, 9.5), hl(8.5, 10.5)), 'line-opacity': op(0.95), 'line-offset': OFF.path } });
  // hotel ↔ recorrido (solo viendo un día): puntos
  map.addLayer({ id: 'leg-hotel', type: 'line', source: 'lines', filter: kind('hotel'), layout: round,
    paint: { 'line-color': color, 'line-width': 4, 'line-opacity': op(0.9), 'line-dasharray': [0.1, 2], 'line-offset': OFF.hotel } });
  // caminata sin día marcada con un clic: línea continua oscura con borde blanco (y flechas, abajo)
  map.addLayer({ id: 'walk-idlesel-casing', type: 'line', source: 'lines', filter: kind('idlesel'), layout: round,
    paint: { 'line-color': '#fff', 'line-width': Z(10, 13), 'line-opacity': 0.95 } });
  map.addLayer({ id: 'walk-idlesel', type: 'line', source: 'lines', filter: kind('idlesel'), layout: round,
    paint: { 'line-color': '#4a4843', 'line-width': Z(6.5, 9), 'line-opacity': 1 } });
  // flechas de sentido: blancas dentro de las líneas gruesas, del color del día sobre las finas
  const arrows = (id, kinds, image, spacing, off) => map.addLayer({ id, type: 'symbol', source: 'lines', minzoom: ARROW_ZOOM,
    filter: ['in', ['get', 'kind'], ['literal', kinds]],
    layout: { 'symbol-placement': 'line', 'symbol-spacing': spacing, 'icon-image': image, 'icon-rotation-alignment': 'map',
      'icon-allow-overlap': true, 'icon-ignore-placement': true, 'icon-padding': 0,
      'icon-offset': ['interpolate', ['linear'], ['zoom'], 12, ['literal', [0, off[0]]], 15, ['literal', [0, off[1]]]] },
    paint: { 'icon-opacity': op(1) } });
  arrows('arrows-walk', ['walk'], ['concat', 'chev-', ['slice', color, 1]], 44, [1.8, 3.2]);
  arrows('arrows-path', ['path'], 'chev-w', 32, [3.3, 4.8]);
  arrows('arrows-idle', ['idlesel'], 'chev-w', 32, [0, 0]);
  arrows('arrows-thin', ['transit', 'hotel'], ['concat', 'chev-', ['slice', color, 1]], 46, [1.8, 2.4]);
  // zona invisible más ancha para poder hacer clic en los paseos
  map.addLayer({ id: 'walk-hit', type: 'line', source: 'lines', filter: ['in', ['get', 'kind'], ['literal', ['idle', 'idlesel', 'path']]], layout: round,
    paint: { 'line-color': '#000', 'line-width': 18, 'line-opacity': 0 } });
  // v58.55 · parte B: las estaciones que usa el viaje, por encima de los recorridos: se ven desde más lejos, más grandes y con un aro, aunque «Estaciones» esté apagado
  const delViaje = ['==', ['get', 'u'], 1];
  map.addLayer({ id: 'estaciones-viaje-aro', type: 'circle', source: 'estaciones', minzoom: Z_EST_VIAJE, filter: delViaje,
    paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], Z_EST_VIAJE, 8, 16, 14], 'circle-color': '#fff', 'circle-stroke-color': '#1B4670', 'circle-stroke-width': 2.5 } });
  map.addLayer({ id: 'estaciones-viaje', type: 'symbol', source: 'estaciones', minzoom: Z_EST_VIAJE, filter: delViaje,
    layout: { 'icon-image': ['concat', 'tr-', ['get', 'm']], 'icon-size': ['interpolate', ['linear'], ['zoom'], Z_EST_VIAJE, 0.7, 16, 1.1], 'icon-allow-overlap': true, 'icon-ignore-placement': true,
      ...(letras ? { 'text-field': ['step', ['zoom'], '', 13, ['get', 'n']], 'text-font': ['Noto Sans Regular'], 'text-size': 12, 'text-anchor': 'top', 'text-offset': [0, 1.25], 'text-max-width': 8, 'text-optional': true } : {}) },
    paint: letras ? { 'text-color': '#1B4670', 'text-halo-color': '#fff', 'text-halo-width': 1.6 } : {} });
  cursorPaseos(true);
}

function pinSvg(colors, key, size) {
  const id = 'pg' + (gid++);
  const split = colors.length > 1;
  const fill = split ? `url(#${id})` : colors[0];
  const defs = split ? `<defs><linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0"><stop offset="50%" stop-color="${colors[0]}"/><stop offset="50%" stop-color="${colors[1]}"/></linearGradient></defs>` : '';
  return `<svg viewBox="0 0 36 46" width="${size}" height="${Math.round(size * 46 / 36)}">${defs}
    <path d="M18 1.5C9 1.5 1.8 8.6 1.8 17.4 1.8 29.5 18 44.5 18 44.5S34.2 29.5 34.2 17.4C34.2 8.6 27 1.5 18 1.5z" fill="${fill}" stroke="#fff" stroke-width="2.2"/>
    <g transform="translate(8.4 7.6) scale(.8)" fill="#fff">${ICONS[key] || ICONS.monumento}</g></svg>`;
}

// v58.15 · Globos de ciudades. Solo sin viaje (se está explorando): al alejar el mapa se esconden los pines y aparece un globo por ciudad,
// con su nombre y cantidad de lugares; tocarlo lleva a esa ciudad. Si dos se pisan queda el de más lugares y el otro aparece al acercar.
// Con un viaje el mapa queda como siempre. La ciudad abierta muestra sus pines de cerca (zoom ≥ Z_PINES) y su globo de lejos.
// Son hasta 250 (una por ciudad del catálogo) pero se ven pocos a la vez, así que NO son marcadores de MapLibre (cada uno se recalcularía en cada
// movimiento del mapa, aunque estuviera escondido, y todos se crearían al arrancar). Acá hay una lista de datos y solo existe el elemento de los
// globos que se ven, en una capa propia dentro del contenedor del mapa (como los marcadores: arrastrar desde un globo también mueve el mapa).
const explorando = () => !S.onboarded;
let datos = null;                  // un renglón por ciudad con lugares (sin elementos): se arma la primera vez que hace falta
let capaGlobos = null;             // <div class="cgs"> dentro del mapa: solo tiene los globos que se ven ahora
const vivos = new Map();           // id de ciudad → elemento del globo que se ve ahora
function datosGlobos() {
  if (datos) return datos;
  datos = [];
  for (const c of CITIES) {
    const n = LUGARES[c.id];
    if (!c.ready || !n || !c.center) continue;
    const rot = `${n} lugares`;
    datos.push({ id: c.id, nombre: c.name, n, rot, lng: c.center[0], lat: c.center[1],
      w: Math.round(26 + 7.4 * Math.max(c.name.length, rot.length * .86)), h: 53 });   // medida aproximada, para acomodarlos sin tener que dibujarlos
  }
  datos.sort((a, b) => b.n - a.n || a.id.localeCompare(b.id));   // más lugares primero: si dos se pisan, queda el más grande
  return datos;
}
function capa() {
  if (capaGlobos) return capaGlobos;
  capaGlobos = document.createElement('div'); capaGlobos.className = 'cgs';
  capaGlobos.addEventListener('click', e => {
    const bt = e.target.closest && e.target.closest('.cg'); if (!bt) return;
    e.stopPropagation();   // que el toque no llegue también al mapa
    handlers.onCityBubble && handlers.onCityBubble(bt.dataset.city);
  });
  map.getCanvasContainer().appendChild(capaGlobos);
  return capaGlobos;
}
function globoEl(g) {
  const el = document.createElement('button'), b = document.createElement('b'), sp = document.createElement('span');
  el.type = 'button'; el.className = 'cg'; el.dataset.city = g.id;
  el.setAttribute('aria-label', `${g.nombre}: ${g.rot}`);
  b.textContent = g.nombre; sp.textContent = g.rot;
  el.append(b, sp);
  return el;
}
function soltar(el) {   // un globo que se va con el foco puesto (se usa con teclado: Tab y Enter abren la ciudad y su globo se esconde): el foco pasa al mapa en vez de perderse
  if (document.activeElement === el && map) map.getCanvas().focus({ preventScroll: true });
  el.remove();
}
function quitarGlobos() { for (const el of vivos.values()) soltar(el); vivos.clear(); }
function acomodarGlobos() {
  if (!map || !mapEl) return;
  const on = explorando();
  if (!on) { mapEl.classList.remove('zout'); quitarGlobos(); return; }   // con un viaje: ni globos ni nada de ellos en la página
  const lista = datosGlobos(), z = map.getZoom(), W = mapEl.clientWidth, H = mapEl.clientHeight, ocupados = [], quedan = new Set();
  for (const g of lista) {
    if (g.id === S.trip.city && z >= Z_PINES) continue;   // la ciudad abierta, de cerca, se ve con sus pines
    const p = map.project([g.lng, g.lat]), r = { l: p.x - g.w / 2, r: p.x + g.w / 2, t: p.y - g.h, b: p.y };
    if (r.r < 0 || r.l > W || r.b < 0 || r.t > H || ocupados.some(q => r.l < q.r + 4 && q.l < r.r + 4 && r.t < q.b + 4 && q.t < r.b + 4)) continue;
    ocupados.push(r); quedan.add(g.id);
    let el = vivos.get(g.id);
    if (!el) { el = globoEl(g); vivos.set(g.id, el); capa().appendChild(el); }
    el.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y - 7)}px) translate(-50%, -100%)`;   // la colita (7 px) apunta al centro de la ciudad
  }
  for (const [id, el] of vivos) if (!quedan.has(id)) { soltar(el); vivos.delete(id); }
  mapEl.classList.toggle('zout', lista.length > 0 && z < Z_PINES);   // lejos: los pines se esconden (CSS), pero solo si hay globos que los reemplacen
}

export function renderMap(args) {
  last = args;
  if (!map) return;
  acomodarGlobos();
  drawMarkers();
  drawBadges(args.plans);
  applied = { hover: UI.hover, sel: UI.sel };
  drawLines();
  drawStations();
  if (args.fit) fitView(args.plans);
}

// Para las pruebas: qué líneas tiene AHORA el mapa (leídas de la fuente, no de lo que se quiso dibujar); null si el mapa no está
// geo (v58.67): en vez del id, { id, kind, coords } de cada línea (para ver por dónde va un tramo)
export function drawnLines(geo = false) {
  const src = map && map.style && map.getSource('lines');
  if (!src) return null;
  const fs = src.serialize().data.features || [];
  return geo ? fs.map(f => ({ id: f.properties.id, kind: f.properties.kind, coords: f.geometry.coordinates })) : fs.map(f => f.properties.id);
}

function daysByItem() {
  const m = {};
  for (const a of S.assign) if (a.day < S.trip.days) (m[a.id] ||= new Set()).add(a.day);
  return m;
}

// Número de orden de cada parada en su día (1, 2, 3…). Una caminata partida en tramos cuenta una sola vez.
function stopNumbers(plans) {
  const out = {};
  if (!plans || UI.view === 'none') return out;
  const single = typeof UI.view === 'number';
  for (const p of plans) {
    if (single && p.d !== UI.view) continue;
    const seen = new Set();
    let n = 0;
    p.sim.steps.forEach(s => {
      const r = rootId(s.id);
      if (seen.has(r)) return;
      seen.add(r); n++;
      (out[r] ||= []).push({ d: p.d, n });
    });
  }
  return out;
}

function drawMarkers() {
  markers.forEach(m => m.remove());
  markers = [];
  markerEls.clear();
  const single = typeof UI.view === 'number';
  const dm = daysByItem();
  const nums = stopNumbers(last && last.plans), FS = new Set(S.favs), only = onlyTripOn();
  for (const it of ITEMS) {
    const days = dm[it.id] ? [...dm[it.id]].sort((a, b) => a - b) : [];
    // los lugares sin día solo se ven si su filtro está activo (las caminatas arrancan apagadas);
    // los que no se ven igual se crean, para mostrarlos mientras el cursor está sobre su fila o están marcados
    const base = days.length > 0 || (!only && filterOn(it, S.filters) && passX(it, UI.xf, FS));
    let colors, cls = '', size = it.path ? 26 : 34, z = 2;
    if (!days.length) { colors = [GREY]; cls = 'idle'; size = it.path ? 22 : 28; z = 1; }
    else if (single && days.includes(UI.view)) { colors = [dayColor(UI.view)]; z = 4; size = it.path ? 28 : 38; }
    else if (single) { colors = days.slice(0, 2).map(dayColor); cls = 'faded'; size = 26; }
    else colors = days.slice(0, 2).map(dayColor);
    const el = document.createElement('div');
    el.className = 'mk ' + cls;
    el.style.zIndex = z;
    el.title = it.name;
    el.innerHTML = pinSvg(colors, iconKey(it), size);
    const nn = nums[it.id];
    if (nn && cls !== 'faded') {
      const b = document.createElement('span');
      b.className = 'mk-num';
      b.style.setProperty('--c', dayColor(nn[0].d));
      b.textContent = nn.slice(0, 2).map(x => x.n).join('·');
      b.title = nn.map(x => `Día ${x.d + 1}: parada ${x.n}`).join(' · ');
      el.appendChild(b);
    }
    el.addEventListener('click', e => {
      if (senalando()) return;   // v58.73: el toque sigue hasta el mapa, que marca el punto
      e.stopPropagation(); cerrarEstacion(); handlers.openItem(it.id);   // la ventana con fotos solo se abre desde acá (y cierra la ventanita de una estación)
    });
    markerEls.set(it.id, { el, base, z });
    markers.push(new ML.Marker({ element: el, anchor: 'bottom' }).setLngLat([it.lng, it.lat]).addTo(map));
  }
  applyHighlight();
  // alojamiento: ícono de cama. Queda fijo (v58.73): hasta la v58.72 se arrastraba, y al mover el mapa con el dedo encima el alojamiento se corría
  // y se guardaba sin querer. Se cambia solo a propósito, desde su tarjeta («Cambiar», en «Ciudades, fechas y alojamiento») o desde «Planificación inteligente».
  const hotel = curHotel();   // el alojamiento de la ciudad que se está mirando
  if (hotel) {
    if (!hotelMarker) {
      const el = document.createElement('div');
      el.className = 'hotel-mk';
      el.title = 'Tu alojamiento';
      el.innerHTML = `<div class="hb"><svg viewBox="0 0 24 24" width="21" height="21" fill="#fff">${ICONS.hotel}</svg></div><div class="ht"></div>`;
      hotelMarker = new ML.Marker({ element: el, anchor: 'bottom' }).setLngLat([hotel.lng, hotel.lat]).addTo(map);
    } else hotelMarker.setLngLat([hotel.lng, hotel.lat]);
    hotelMarker.getElement().style.zIndex = 6;
  } else if (hotelMarker) { hotelMarker.remove(); hotelMarker = null; }
  drawEnd();
}

// Viendo un día sin alojamiento marcado: una banderita donde termina el recorrido (el comienzo es la parada 1)
function drawEnd() {
  if (endMarker) { endMarker.remove(); endMarker = null; }
  if (typeof UI.view !== 'number' || hotelOf(UI.view) || !last) return;
  const p = last.plans.find(x => x.d === UI.view);
  if (!p || p.sim.steps.length < 2) return;
  const s = p.sim.steps[p.sim.steps.length - 1], at = s.it.end || s.it;
  const el = document.createElement('div');
  el.className = 'end-mk'; el.setAttribute('role', 'img');
  el.title = 'Fin del recorrido del día';
  el.style.setProperty('--c', dayColor(p.d));
  el.innerHTML = `<svg viewBox="0 0 20 24" width="20" height="24"><path d="M4 23V2" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/><path d="M4 23V2" stroke="#2b2b2b" stroke-width="2" stroke-linecap="round"/><path d="M5 2.5h11.5l-3 4 3 4H5z" fill="var(--c)" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  endMarker = new ML.Marker({ element: el, anchor: 'bottom-left', offset: [8, -2] }).setLngLat([at.lng, at.lat]).addTo(map);
}

const ll = p => [p.lng, p.lat];
const feat = (coords, props) => ({ type: 'Feature', properties: props, geometry: { type: 'LineString', coordinates: coords } });
function legCoords(l) {
  if (l.mode === 'walk') { const r = rutaCreible(l.from, l.to, getRoute([l.from, l.to])); if (r) return r.coords; }   // v58.67: sin rodeos inventados (lib/rodeo.js)
  return [ll(l.from), ll(l.to)];
}
function walkCoords(it) {
  if (it.custom) { const r = getRoute([BY_ID[it.from], BY_ID[it.to]]); return r ? r.coords : [ll(it), ll(it.end)]; }
  const tz = trazaCoords(it, BY_ID);   // v58.21: un paseo generado trae su recorrido guardado: se dibuja ese (entero o el tramo que toque), sin pedir nada
  if (tz) return tz;
  const r = getRoute(it.path.map(([lat, lng]) => ({ lat, lng })));
  return r ? r.coords : it.path.map(([lat, lng]) => [lng, lat]);
}
// La línea que el mapa dibuja para un paseo (o un tramo): [[lng, lat], …]. La usan las pruebas y la hoja de paseos (App._walkLine).
export const walkLine = id => { const it = BY_ID[id]; return it && (it.path || it.custom) ? walkCoords(it) : null; };

// Punto del medio de una línea (por largo recorrido, no por cantidad de puntos)
function midPoint(coords) {
  if (!coords || !coords.length) return null;
  const at = i => ({ lng: coords[i][0], lat: coords[i][1] }), seg = [];
  let tot = 0;
  for (let i = 1; i < coords.length; i++) { const d = distKm(at(i - 1), at(i)); seg.push(d); tot += d; }
  let acc = 0;
  for (let i = 0; i < seg.length; i++) {
    if (acc + seg[i] >= tot / 2) { const f = seg[i] ? (tot / 2 - acc) / seg[i] : 0; return [coords[i][0] + (coords[i + 1][0] - coords[i][0]) * f, coords[i][1] + (coords[i + 1][1] - coords[i][1]) * f]; }
    acc += seg[i];
  }
  return coords[coords.length - 1];
}
// Ícono de tren/metro en el medio de cada tramo en transporte (la línea es una estimación hasta conectar la API oficial).
// Viendo un solo día, además: los minutos de cada tramo a pie de 10 minutos o más, y los kilómetros de cada paseo a pie recomendado.
const WALK_BADGE_MIN = 10;
function drawBadges(plans) {
  badges.forEach(m => m.remove());
  badges = [];
  if (UI.view === 'none') return;
  const single = typeof UI.view === 'number', perfil = profileFor(S);
  const add = (leg, color) => {
    if (!leg || leg.mode === 'walk') return;
    const el = document.createElement('div');
    el.className = leg.mode === 'taxi' ? 'tr-mk taxi' : leg.mode === 'auto' ? 'tr-mk auto' : 'tr-mk';
    el.style.setProperty('--c', color);
    el.title = tituloDeTramo(leg, rutaDeTramo(leg, S.trip.city, perfil), leg.label);   // v58.55: con la línea y las estaciones, si se encontró una
    // v58.56: un tramo en taxi lleva un auto, no el tren de los tramos en transporte. v58.57: uno en auto propio o alquilado, el auto de frente
    el.innerHTML = (leg.mode === 'taxi' ? ic('car', 14) : leg.mode === 'auto' ? ic('car-front', 14) : `<svg viewBox="0 0 24 24" width="14" height="14" fill="#fff">${ICONS.excursion}</svg>`) + `<span>${leg.min}′</span>`;
    const lng = (leg.from.lng + leg.to.lng) / 2, lat = (leg.from.lat + leg.to.lat) / 2;
    badges.push(new ML.Marker({ element: el, anchor: 'center' }).setLngLat([lng, lat]).addTo(map));
  };
  const chip = (cls, color, title, html, lngLat) => {
    if (!lngLat) return;
    const el = document.createElement('div');
    el.className = cls;
    el.style.setProperty('--c', color);
    el.title = title;
    el.innerHTML = html;
    badges.push(new ML.Marker({ element: el, anchor: 'center' }).setLngLat(lngLat).addTo(map));
  };
  const addWalk = (leg, color) => {
    if (!single || !leg || leg.mode !== 'walk' || leg.min < WALK_BADGE_MIN) return;
    chip('wk-mk', color, `A pie: ${leg.min} min · ${km(leg.km)}`, `${ic('footprints', 13)}<span>${leg.min}′</span>`, midPoint(legCoords(leg)));
  };
  for (const p of plans) {
    if (single && p.d !== UI.view) continue;
    const color = dayColor(p.d);
    p.sim.steps.forEach((s, i) => {
      if (!s.leg) return;
      if (i === 0 && hotelOf(p.d) && !single) return;   // en la vista de todos los días el hotel no se une con líneas
      if (i === p.sim.cutAt && i > 0) return;           // día cortado: entre las dos tandas no se dibuja el traslado
      add(s.leg, color);
      addWalk(s.leg, color);
    });
    if (single && p.sim.back) { add(p.sim.back, color); addWalk(p.sim.back, color); }
    // un cartelito por paseo a pie recomendado (los tramos de un mismo paseo comparten el cartelito)
    if (single) {
      const seen = new Set();
      for (const s of p.sim.steps) {
        if (s.it.cat !== 'paseo') continue;
        const root = BY_ID[rootId(s.id)] || s.it;
        if (seen.has(root.id)) continue;
        seen.add(root.id);
        chip('wk-mk tour', color, `Paseo a pie: ${root.name}`, `${ic('footprints', 13)}<span>Paseo ${km(root.km)}</span>`, midPoint(walkCoords(root)));
      }
    }
    // día cortado: una tijera en el medio de las dos tandas
    const ca = p.sim.cutAt;
    if (ca > 0 && p.sim.cut) {
      const A = p.sim.steps[ca - 1].it, B = p.sim.steps[ca].it, a = A.end || A;
      const el = document.createElement('div');
      el.className = 'cut-mk';
      el.style.setProperty('--c', color);
      el.title = `Pausa de ${fmt(p.sim.cut.a)} a ${fmt(p.sim.cut.b)}`;
      el.innerHTML = ic('coffee', 14);
      badges.push(new ML.Marker({ element: el, anchor: 'center' }).setLngLat([(a.lng + B.lng) / 2, (a.lat + B.lat) / 2]).addTo(map));
    }
  }
}

function buildLines(plans) {
  const F = [];
  const single = typeof UI.view === 'number', none = UI.view === 'none';
  const isHl = id => { const r = rootId(id); return UI.sel === r || UI.hover === r; };
  const assigned = new Set(S.assign.filter(a => a.day < S.trip.days).map(a => a.id));
  const only = onlyTripOn();
  // caminatas sin día: solo si activaste el filtro (cortas / largas) o están marcadas / con el cursor encima en la lista
  for (const it of ITEMS) if (it.path && !assigned.has(it.id) && ((!only && filterOn(it, S.filters)) || isHl(it.id))) F.push(feat(walkCoords(it), { kind: UI.sel === it.id ? 'idlesel' : 'idle', id: it.id, hl: isHl(it.id) }));
  // Con un lugar marcado del recorrido, sus tramos (cómo llegás y adónde seguís) se resaltan y el resto se atenúa
  const sel = UI.sel, focus = new Set();   // claves "día:paso" de los tramos que llegan a un paso; "día:back" = vuelta
  if (sel && !none) for (const p of plans) {
    if (single && p.d !== UI.view) continue;
    p.sim.steps.forEach((s, i) => {
      if (rootId(s.id) !== sel) return;
      focus.add(p.d + ':' + i);
      focus.add(i + 1 < p.sim.steps.length ? p.d + ':' + (i + 1) : p.d + ':back');
    });
  }
  const anyFocus = focus.size > 0;
  const fx = key => anyFocus ? (focus.has(key) ? { focus: true } : { dim: true }) : {};
  for (const p of plans) {
    const color = dayColor(p.d), faded = single && p.d !== UI.view;
    p.sim.steps.forEach((s, i) => {
      if (s.it.cat === 'paseo') {
        // en "solo mapa" no se dibuja ningún recorrido: la caminata solo aparece si la marcás o pasás el cursor por su fila
        if (!none || isHl(s.id)) F.push(feat(walkCoords(s.it), { kind: 'path', id: s.id, color, faded, hl: isHl(s.id), ...(faded || isHl(s.id) ? {} : fx(p.d + ':' + i)) }));
      }
      if (none || faded || !s.leg) return;
      if (i === p.sim.cutAt && i > 0) return;   // día cortado: dos trayectos separados, sin la línea del medio
      if (i === 0 && hotelOf(p.d)) { if (single) F.push(feat(legCoords(s.leg), { kind: 'hotel', color, ...fx(p.d + ':' + i) })); return; }
      F.push(feat(legCoords(s.leg), { kind: s.leg.mode === 'walk' ? 'walk' : 'transit', color, faded: false, ...fx(p.d + ':' + i) }));
    });
    if (!none && !faded && single && p.sim.back) F.push(feat(legCoords(p.sim.back), { kind: 'hotel', color, ...fx(p.d + ':back') }));
  }
  // caminata marcada: todo lo demás casi transparente
  if (walkSelected()) F.forEach(f => { const id = f.properties.id; if (!id || rootId(id) !== UI.sel) { f.properties.dim = true; delete f.properties.focus; } });
  return { type: 'FeatureCollection', features: F };
}

function fitView(plans) {
  const b = new ML.LngLatBounds();
  let n = 0;
  const add = p => { b.extend([p.lng, p.lat]); n++; };
  const single = typeof UI.view === 'number';
  plans.forEach(p => { if (single && p.d !== UI.view) return; p.sim.steps.forEach(s => { add(s.it); if (s.it.end) add(s.it.end); }); });
  const hotel = curHotel();
  if (hotel && n) add(hotel);
  if (!n) { map.flyTo({ center: hotel ? ll(hotel) : cityCenter(), zoom: getCity(S.trip.city).zoom, duration: 600 }); return; }
  const mob = window.matchMedia('(max-width: 900px)').matches;   // celular: arriba el encabezado y los filtros; abajo la barra de días y los botones
  map.fitBounds(b, { padding: { top: mob ? 130 : 130, bottom: mob ? 150 : 70, left: mob ? 40 : 70, right: mob ? 40 : 70 }, maxZoom: 15, duration: 700 });
}
