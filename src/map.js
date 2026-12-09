// =====================================================================
// MAPA — MapLibre GL + OpenFreeMap (mapa real de OpenStreetMap, gratis, sin clave)
// Vistas: 'all' (todos los días, cada uno con su color; el hotel solo como
// referencia), un número de día (ese día + líneas punteadas hotel ↔ recorrido)
// o 'none' (solo los lugares, sin ningún recorrido).
// Lista ↔ mapa: pasar el cursor por un lugar de la lista (UI.hover) lo agranda y oscurece en el mapa;
// al hacer clic queda marcado (UI.sel) hasta que se desmarque. La ventana con fotos solo se abre desde el mapa.
// =====================================================================
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { ITEMS, BY_ID, GREY, dayColor, filterOn } from './data/index.js';
import { getCity } from './data/cities.js';
import { ICONS, iconKey } from './data/icons.js';
import { getRoute } from './lib/routing.js';
import { S, UI } from './lib/state.js';

const STYLE = 'https://tiles.openfreemap.org/styles/liberty';
const EMPTY = { type: 'FeatureCollection', features: [] };
let map, ready = false, last = null, handlers = {}, markers = [], badges = [], hotelMarker = null, gid = 0;
const markerEls = new Map();   // id → { el, base }  (base: ¿se ve sin necesidad de pasar el cursor?)
const rootId = id => (BY_ID[id] && BY_ID[id].parent) || id;
const cityCenter = () => getCity(S.trip.city).center;

export function initMap(el, h) {
  handlers = h;
  map = new maplibregl.Map({ container: el, style: STYLE, center: cityCenter(), zoom: getCity(S.trip.city).zoom });
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
  map.on('load', () => { addLayers(); ready = true; if (last) renderMap(last); });
  map.on('click', e => {
    const t = e.originalEvent && e.originalEvent.target;
    if (t && t.closest && t.closest('.mk, .hotel-mk, .tr-mk')) return;
    if (ready) {
      const f = map.queryRenderedFeatures(e.point, { layers: ['walk-hit'] });
      if (f.length) { handlers.openItem(f[0].properties.id); return; }
    }
    handlers.onMapClick && handlers.onMapClick(e.lngLat);
  });
}

export const resizeMap = () => map && map.resize();
export function goToCity() {
  if (!map) return;
  const c = getCity(S.trip.city);
  map.flyTo({ center: c.center, zoom: c.zoom, duration: 800 });
}

export function focusItem(it) {
  if (!map) return;
  if (it.path) {
    const b = new maplibregl.LngLatBounds();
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
  applied = { hover: UI.hover, sel: UI.sel };
  if (last && ready && changed.some(id => BY_ID[id] && BY_ID[id].path)) map.getSource('lines').setData(buildLines(last.plans));
}
function applyHighlight() {
  for (const [id, m] of markerEls) {
    const hov = UI.hover === id, sel = UI.sel === id;
    m.el.style.display = m.base || hov || sel ? '' : 'none';
    m.el.classList.toggle('hov', hov && !sel);
    m.el.classList.toggle('sel', sel);
    m.el.style.zIndex = sel ? 10 : hov ? 8 : m.z;
  }
}

function addLayers() {
  map.addSource('lines', { type: 'geojson', data: EMPTY });
  const round = { 'line-join': 'round', 'line-cap': 'round' };
  const color = ['get', 'color'];
  const op = v => ['case', ['==', ['get', 'faded'], true], 0.22, v];
  const kind = k => ['==', ['get', 'kind'], k];
  // paseos sin día: gris punteado
  const hl = (n, big) => ['case', ['==', ['get', 'hl'], true], big, n];
  map.addLayer({ id: 'walk-idle', type: 'line', source: 'lines', filter: kind('idle'), layout: round,
    paint: { 'line-color': ['case', ['==', ['get', 'hl'], true], '#6b6a66', GREY], 'line-width': hl(4, 6), 'line-opacity': 0.85, 'line-dasharray': [1, 1.6] } });
  // tramos en transporte: guiones
  map.addLayer({ id: 'leg-transit', type: 'line', source: 'lines', filter: kind('transit'), layout: { 'line-join': 'round', 'line-cap': 'butt' },
    paint: { 'line-color': color, 'line-width': 3, 'line-opacity': op(0.85), 'line-dasharray': [3, 2] } });
  // tramos a pie: línea continua
  map.addLayer({ id: 'leg-walk', type: 'line', source: 'lines', filter: kind('walk'), layout: round,
    paint: { 'line-color': color, 'line-width': 4.5, 'line-opacity': op(0.9) } });
  // paseos asignados: línea gruesa con borde blanco
  map.addLayer({ id: 'walk-path-casing', type: 'line', source: 'lines', filter: kind('path'), layout: round,
    paint: { 'line-color': '#fff', 'line-width': hl(10, 14), 'line-opacity': op(0.9) } });
  map.addLayer({ id: 'walk-path', type: 'line', source: 'lines', filter: kind('path'), layout: round,
    paint: { 'line-color': color, 'line-width': hl(6.5, 9.5), 'line-opacity': op(0.95) } });
  // hotel ↔ recorrido (solo viendo un día): puntos
  map.addLayer({ id: 'leg-hotel', type: 'line', source: 'lines', filter: kind('hotel'), layout: round,
    paint: { 'line-color': color, 'line-width': 4, 'line-opacity': 0.9, 'line-dasharray': [0.1, 2] } });
  // zona invisible más ancha para poder hacer clic en los paseos
  map.addLayer({ id: 'walk-hit', type: 'line', source: 'lines', filter: ['in', ['get', 'kind'], ['literal', ['idle', 'path']]], layout: round,
    paint: { 'line-color': '#000', 'line-width': 18, 'line-opacity': 0 } });
  map.on('mouseenter', 'walk-hit', () => { map.getCanvas().style.cursor = 'pointer'; });
  map.on('mouseleave', 'walk-hit', () => { map.getCanvas().style.cursor = ''; });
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

export function renderMap(args) {
  last = args;
  if (!map) return;
  drawMarkers();
  drawBadges(args.plans);
  applied = { hover: UI.hover, sel: UI.sel };
  if (ready) map.getSource('lines').setData(buildLines(args.plans));
  if (args.fit) fitView(args.plans);
}

function daysByItem() {
  const m = {};
  for (const a of S.assign) if (a.day < S.trip.days) (m[a.id] ||= new Set()).add(a.day);
  return m;
}

function drawMarkers() {
  markers.forEach(m => m.remove());
  markers = [];
  markerEls.clear();
  const single = typeof UI.view === 'number';
  const dm = daysByItem();
  for (const it of ITEMS) {
    const days = dm[it.id] ? [...dm[it.id]].sort((a, b) => a - b) : [];
    // los lugares sin día solo se ven si su filtro está activo (las caminatas arrancan apagadas);
    // los que no se ven igual se crean, para mostrarlos mientras el cursor está sobre su fila o están marcados
    const base = days.length > 0 || filterOn(it, S.filters);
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
    el.addEventListener('click', e => { e.stopPropagation(); handlers.openItem(it.id); });   // la ventana con fotos solo se abre desde acá
    markerEls.set(it.id, { el, base, z });
    markers.push(new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat([it.lng, it.lat]).addTo(map));
  }
  applyHighlight();
  // alojamiento: ícono de cama, se puede arrastrar para ajustar
  if (S.trip.hotel) {
    if (!hotelMarker) {
      const el = document.createElement('div');
      el.className = 'hotel-mk';
      el.title = 'Tu alojamiento (arrastralo para ajustar la ubicación)';
      el.innerHTML = `<div class="hb"><svg viewBox="0 0 24 24" width="21" height="21" fill="#fff">${ICONS.hotel}</svg></div><div class="ht"></div>`;
      hotelMarker = new maplibregl.Marker({ element: el, anchor: 'bottom', draggable: true }).setLngLat([S.trip.hotel.lng, S.trip.hotel.lat]).addTo(map);
      hotelMarker.on('dragend', () => { const p = hotelMarker.getLngLat(); handlers.onHotelMoved({ lat: p.lat, lng: p.lng }); });
    } else hotelMarker.setLngLat([S.trip.hotel.lng, S.trip.hotel.lat]);
    hotelMarker.getElement().style.zIndex = 6;
  } else if (hotelMarker) { hotelMarker.remove(); hotelMarker = null; }
}

const ll = p => [p.lng, p.lat];
const feat = (coords, props) => ({ type: 'Feature', properties: props, geometry: { type: 'LineString', coordinates: coords } });
function legCoords(l) {
  if (l.mode === 'walk') { const r = getRoute([l.from, l.to]); if (r) return r.coords; }
  return [ll(l.from), ll(l.to)];
}
function walkCoords(it) {
  if (it.custom) { const r = getRoute([BY_ID[it.from], BY_ID[it.to]]); return r ? r.coords : [ll(it), ll(it.end)]; }
  const r = getRoute(it.path.map(([lat, lng]) => ({ lat, lng })));
  return r ? r.coords : it.path.map(([lat, lng]) => [lng, lat]);
}

// Ícono de tren/metro en el medio de cada tramo en transporte (la línea es una estimación hasta conectar la API oficial)
function drawBadges(plans) {
  badges.forEach(m => m.remove());
  badges = [];
  if (UI.view === 'none') return;
  const single = typeof UI.view === 'number';
  const add = (leg, color) => {
    if (!leg || leg.mode === 'walk') return;
    const el = document.createElement('div');
    el.className = 'tr-mk';
    el.style.setProperty('--c', color);
    const what = leg.mode === 'train' ? (leg.label || 'tren') : 'metro u ómnibus';
    el.title = `En ${what}: ~${leg.min} min` + (leg.mode === 'train' ? '' : ' (estimado)');
    el.innerHTML = `<svg viewBox="0 0 24 24" width="14" height="14" fill="#fff">${ICONS.excursion}</svg><span>${leg.min}′</span>`;
    const lng = (leg.from.lng + leg.to.lng) / 2, lat = (leg.from.lat + leg.to.lat) / 2;
    badges.push(new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([lng, lat]).addTo(map));
  };
  for (const p of plans) {
    if (single && p.d !== UI.view) continue;
    const color = dayColor(p.d);
    p.sim.steps.forEach((s, i) => {
      if (!s.leg) return;
      if (i === 0 && S.trip.hotel && !single) return;   // en la vista de todos los días el hotel no se une con líneas
      add(s.leg, color);
    });
    if (single && p.sim.back) add(p.sim.back, color);
  }
}

function buildLines(plans) {
  const F = [];
  const single = typeof UI.view === 'number', none = UI.view === 'none';
  const isHl = id => { const r = rootId(id); return UI.sel === r || UI.hover === r; };
  const assigned = new Set(S.assign.filter(a => a.day < S.trip.days).map(a => a.id));
  // caminatas sin día: solo si activaste el filtro (cortas / largas) o están marcadas / con el cursor encima en la lista
  for (const it of ITEMS) if (it.path && !assigned.has(it.id) && (filterOn(it, S.filters) || isHl(it.id))) F.push(feat(walkCoords(it), { kind: 'idle', id: it.id, hl: isHl(it.id) }));
  for (const p of plans) {
    const color = dayColor(p.d), faded = single && p.d !== UI.view;
    p.sim.steps.forEach((s, i) => {
      if (s.it.cat === 'paseo') {
        // en "solo mapa" no se dibuja ningún recorrido: la caminata solo aparece si la marcás o pasás el cursor por su fila
        if (!none || isHl(s.id)) F.push(feat(walkCoords(s.it), { kind: 'path', id: s.id, color, faded, hl: isHl(s.id) }));
      }
      if (none || faded || !s.leg) return;
      if (i === 0 && S.trip.hotel) { if (single) F.push(feat(legCoords(s.leg), { kind: 'hotel', color })); return; }
      F.push(feat(legCoords(s.leg), { kind: s.leg.mode === 'walk' ? 'walk' : 'transit', color, faded: false }));
    });
    if (!none && !faded && single && p.sim.back) F.push(feat(legCoords(p.sim.back), { kind: 'hotel', color }));
  }
  return { type: 'FeatureCollection', features: F };
}

function fitView(plans) {
  const b = new maplibregl.LngLatBounds();
  let n = 0;
  const add = p => { b.extend([p.lng, p.lat]); n++; };
  const single = typeof UI.view === 'number';
  plans.forEach(p => { if (single && p.d !== UI.view) return; p.sim.steps.forEach(s => { add(s.it); if (s.it.end) add(s.it.end); }); });
  if (S.trip.hotel && n) add(S.trip.hotel);
  if (!n) { map.flyTo({ center: S.trip.hotel ? ll(S.trip.hotel) : cityCenter(), zoom: getCity(S.trip.city).zoom, duration: 600 }); return; }
  map.fitBounds(b, { padding: { top: 130, bottom: 70, left: 70, right: 70 }, maxZoom: 15, duration: 700 });
}
