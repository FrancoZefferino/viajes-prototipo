import './style.css';
import { ITEMS, BY_ID, CATS, FILTERS, CLOSED_TXT, dayColor, filterOn, isShortWalk, registerCustomWalk, unregisterCustomWalk, setCityData } from './data/index.js';
import { CITIES, getCity } from './data/cities.js';
import { PROVIDERS, offersFor } from './data/providers.js';
import { S, UI, save, resetState, freshTrip } from './lib/state.js';
import { INTEREST_CATS, INTEREST_LABEL, INTEREST_ICON, LEVELS, PRIO_TXT, PACE_TXT, profileFor, perDayFrom, walkLimits, fitnessText } from './lib/prefs.js';
import { makeCtx, planDay, simulate, dayIndexOf, dateAt, OUTSIDE_MIN } from './lib/optimizer.js';
import { autoPlan } from './lib/autoplan.js';
import { requestRoute, setOnUpdate, geocode } from './lib/routing.js';
import { hm, fmt, fmtDur, money, setCurrency, km, iso, fmtDay, norm, esc, distKm } from './lib/utils.js';
import { loadPhotos, setPhotoCity } from './lib/photos.js';
import { initMap, renderMap, focusItem, showItem, highlight, resizeMap, goToCity } from './map.js';

const $ = s => document.querySelector(s);
// Todo lo que depende de la ciudad (lugares, caminatas, moneda, fotos) se carga acá.
// Se llama al iniciar, al elegir otra ciudad y al empezar un viaje nuevo.
let EXCURSIONS = [], WALKS = [];
function applyCity(id) {
  const c = getCity(id);
  setCityData(c.id);
  setCurrency(c.cur || '€');
  setPhotoCity(c.wikiWord || c.name);
  EXCURSIONS = ITEMS.filter(i => i.cat === 'excursion');
  WALKS = ITEMS.filter(i => i.cat === 'paseo');
  S.customWalks.forEach(registerCustomWalk);
}
applyCity(S.trip.city);

/* ---------------- helpers del viaje ---------------- */
const prof = () => profileFor(S);                       // preferencias que valen para este viaje
const city = () => getCity(S.trip.city);
const tripDate = i => dateAt(S.trip.start, i);
const dIdx = date => dayIndexOf(S.trip.start, S.trip.days, date);
const daysOf = id => [...new Set(S.assign.filter(a => a.id === id && a.day < S.trip.days).map(a => a.day))].sort((a, b) => a - b);
const idsForDay = d => [...new Set(S.assign.filter(a => a.day === d && BY_ID[a.id]).map(a => a.id))];
const getAssign = (id, d) => S.assign.find(a => a.id === id && a.day === d);
const isClosed = (it, d) => { const dt = tripDate(d); return it.closed.includes(dt.getDay()) || !!(it.months && !it.months.includes(dt.getMonth() + 1)); };
const dayShort = d => tripDate(d).toLocaleDateString('es', { weekday: 'short', day: 'numeric' });
const uid = () => 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const ptsOf = it => it.path.map(([lat, lng]) => ({ lat, lng }));
const canOutside = it => it.cat === 'monumento' || it.cat === 'museo';   // se puede visitar solo por fuera
// «Entrar» solo se puede elegir si el lugar está abierto ese día y a la hora indicada.
// Devuelve el motivo si está cerrado, o '' si se puede entrar.
function entryBlock(it, d, time) {
  if (!it || !canOutside(it)) return '';
  const dt = tripDate(d);
  if (it.months && !it.months.includes(dt.getMonth() + 1)) return 'Esa fecha está fuera de temporada: no abre';
  if (it.closed.includes(dt.getDay())) return `Cierra los ${CLOSED_TXT[dt.getDay()]}: ese día no abre`;
  if (time) {
    const t = hm(time);
    if (t < hm(it.open)) return `A las ${time} todavía está cerrado (abre a las ${it.open})`;
    if (t >= hm(it.close)) return `A las ${time} ya está cerrado (cierra a las ${it.close})`;
  }
  return '';
}
// Lo que no se puede entrar (cerrado ese día o a la hora indicada) pasa a «Solo por fuera». No toca lo que ya tiene entrada comprada.
function fixClosed() {
  let n = 0;
  S.assign.forEach(a => {
    const it = BY_ID[a.id];
    if (!it || a.outside || !canOutside(it)) return;
    if (S.tickets.some(t => t.placeId === a.id && dIdx(t.date) === a.day)) return;
    if (entryBlock(it, a.day, a.time)) { a.outside = true; n++; }
  });
  return n;
}
const walkTag = it => `Caminata ${isShortWalk(it) ? 'corta' : 'larga'}`;
// una caminata larga se parte en "tramos" cuando se visitan lugares en su camino: cada tramo apunta a la caminata de verdad
const rootOf = it => BY_ID[it.parent] || it;
const isCont = it => !!(it.virtual && !it.first);                      // tramo que continúa una caminata (no cuenta como parada nueva)
const nStops = order => order.filter(id => !isCont(BY_ID[id])).length;

function addAssign(id, d) { S.assign.push({ uid: uid(), id, day: d }); }
function removeAssign(id, d) {
  S.assign = S.assign.filter(a => !(a.id === id && a.day === d));
  const it = BY_ID[id];
  if (it && it.custom && !S.assign.some(a => a.id === id)) deleteCustomWalk(id);
}
function deleteCustomWalk(id) {
  S.assign = S.assign.filter(a => a.id !== id);
  S.customWalks = S.customWalks.filter(c => c.id !== id);
  unregisterCustomWalk(id);
}
// Los filtros del mapa siguen tus intereses (lo que dijiste que "No" te interesa se oculta). Las caminatas no se tocan.
function applyInterestFilters(p) {
  for (const c of ['monumento', 'museo', 'parque', 'restaurante', 'tienda']) S.filters[c] = p.interests[c] !== 'none';
}

let PLANS = [];
function computePlans() {
  PLANS = [...Array(S.trip.days).keys()].map(d => {
    const c = makeCtx(S, d), order = planDay(idsForDay(d), c);
    return { d, order, sim: simulate(order, c) };
  });
}
function requestRoutesForView() {
  const assigned = new Set(S.assign.map(a => a.id));
  for (const it of WALKS) if (!assigned.has(it.id) && (filterOn(it, S.filters) || UI.sel === it.id || UI.hover === it.id)) requestRoute(ptsOf(it));
  for (const p of PLANS) {
    for (const s of p.sim.steps) {
      if (s.it.path) requestRoute(ptsOf(s.it));
      if (s.it.custom) requestRoute([BY_ID[s.it.from], BY_ID[s.it.to]]);
      if (s.leg && s.leg.straight < 5) requestRoute([s.leg.from, s.leg.to]);
    }
    if (p.sim.back && p.sim.back.straight < 5) requestRoute([p.sim.back.from, p.sim.back.to]);
  }
}

/* ---------------- estructura ---------------- */
$('#app').innerHTML = `
<div class="app">
  <aside class="panel">
    <div class="grab" id="grab" role="separator" aria-orientation="horizontal" aria-label="Arrastrá para subir o bajar el mapa"><i></i></div>
    <header class="phead">
      <div class="logo"><span class="logo-mark">V</span>
        <div><button class="citybtn" id="cityBtn" onclick="App.newTrip()" title="Cambiar de ciudad o empezar un viaje nuevo"></button><small>Prototipo · datos de ejemplo</small></div>
        <button class="btn sm magic" onclick="App.wizard()">✨ Automático</button>
        <button class="gear" onclick="App.settings()" title="Ajustes y preferencias" aria-label="Ajustes">⚙️</button></div>
      <nav class="tabs">
        <button data-tab="explore" onclick="App.tab('explore')">Explorar</button>
        <button data-tab="walks" onclick="App.tab('walks')">Caminatas</button>
        <button data-tab="trip" onclick="App.tab('trip')">Mi viaje <span class="badge" id="bTrip"></span></button>
        <button data-tab="tickets" onclick="App.tab('tickets')">Entradas <span class="badge" id="bTk"></span></button>
      </nav>
    </header>
    <div class="pbody" id="pbody"></div>
  </aside>
  <main class="mapwrap">
    <div id="map"></div>
    <button class="ptoggle" id="ptoggle" onclick="App.togglePanel()" aria-label="Mostrar u ocultar el panel"></button>
    <div class="ov ov-tl" id="filters"></div>
    <div class="ov ov-tr" id="daybar"></div>
    <div class="ov ov-bl" id="legend"></div>
    <div class="ov ov-tc" id="banner"></div>
  </main>
  <button class="seemap" id="seemap" onclick="App.seeMap()">🗺️ Ver mapa</button>
</div>
<div class="mback" id="mback" onclick="App.close()"></div>
<div class="modal" id="modal" role="dialog" aria-modal="true"></div>
<div class="dlgback" id="dlgback" onclick="if (event.target === this) App.dlg(null)"><div class="dlg" id="dlg" role="alertdialog" aria-modal="true"></div></div>
<div class="qrfull" id="qrfull" onclick="App.qrClose()"><div class="qrbig" id="qrbig"></div><button class="qrx" aria-label="Cerrar">✕</button><div class="qrhint">Tocá para cerrar</div></div>
<div class="toast" id="toast"></div>`;

/* ---------------- render ---------------- */
function refresh({ fit = false } = {}) {
  computePlans();
  renderBadges(); renderPanel(); renderOverlay();
  renderMap({ plans: PLANS, fit });
  requestRoutesForView();
}
// cuando llegan rutas reales por las calles: recalcular sin perder lo que el usuario está escribiendo
function refreshSoft() {
  computePlans();
  renderMap({ plans: PLANS });
  renderLegend();
  if (UI.tab === 'trip') renderTimeline();
  requestRoutesForView();
}
setOnUpdate(refreshSoft);

function renderBadges() {
  $('#cityBtn').innerHTML = `📍 ${esc(city().name)} <i>▾</i>`;
  $('#bTrip').textContent = new Set(S.assign.filter(a => a.day < S.trip.days).map(a => a.id)).size || '';
  $('#bTk').textContent = S.tickets.length || '';
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === UI.tab));
}
function renderPanel() {
  if (UI.tab === 'explore') renderExplore();
  else if (UI.tab === 'walks') renderWalks();
  else if (UI.tab === 'trip') renderTrip();
  else renderTickets();
}
function renderOverlay() { renderFilters(); renderDaybar(); renderLegend(); renderBanner(); }

function renderFilters() {
  const on = FILTERS.filter(f => S.filters[f.key]).length;
  $('#filters').innerHTML = `<div class="fwrap">
    <button class="fbtn ${UI.filtersOpen ? 'open' : ''}" onclick="App.filterMenu()" aria-expanded="${UI.filtersOpen}">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>
      Filtros <small>${on}/${FILTERS.length}</small><i>${UI.filtersOpen ? '▴' : '▾'}</i></button>
    ${UI.filtersOpen ? `<div class="fmenu">
      <div class="fall"><button class="link" onclick="App.filterAll(true)">Marcar todos</button><button class="link" onclick="App.filterAll(false)">Desmarcar todos</button></div>
      ${FILTERS.map(f => `<label class="frow"><input type="checkbox" ${S.filters[f.key] ? 'checked' : ''} onchange="App.filter('${f.key}')">
        <span class="dot" style="background:${f.color}"></span><span class="fl">${f.icon} ${f.label}</span>${f.hint ? `<small>${f.hint}</small>` : ''}</label>`).join('')}
      <div class="fnote">Las caminatas empiezan desmarcadas: marcalas para verlas en el mapa. Lo que ya pusiste en un día siempre se ve.</div>
    </div>` : ''}</div>`;
}
function renderDaybar() {
  const b = (v, label, color) => `<button class="seg ${UI.view === v ? 'on' : ''}" onclick="App.view(${typeof v === 'number' ? v : `'${v}'`})">${color ? `<span class="dot" style="background:${color}"></span>` : ''}${label}</button>`;
  $('#daybar').innerHTML = `<div class="segs">${b('all', 'Todos los días')}${b('none', '🗺️ Solo mapa')}${[...Array(S.trip.days).keys()].map(d => b(d, 'Día ' + (d + 1), dayColor(d))).join('')}</div>`;
}
function renderLegend() {
  if (UI.view !== 'all' || !S.assign.length) { $('#legend').innerHTML = ''; return; }   // (en "solo mapa" tampoco)
  const rows = PLANS.filter(p => p.order.length).map(p =>
    `<button class="lrow" onclick="App.view(${p.d})"><span class="swatch" style="background:${dayColor(p.d)}"></span>
     <span><b>Día ${p.d + 1}</b> · ${fmtDay(tripDate(p.d))}<br><small>${nStops(p.order)} paradas · 🚶 ${km(p.sim.walkKm)} · fin ${fmt(p.sim.end)}</small></span></button>`).join('');
  $('#legend').innerHTML = rows ? `<div class="legend">${rows}</div>` : '';
}
function renderBanner() {
  let h = '';
  if (UI.pickHotel) h = `<div class="banner">🛏️ <b>Hacé clic en el mapa</b> donde está tu alojamiento <button class="btn sm line" onclick="App.cancelModes()">Cancelar</button></div>`;
  else if (UI.walkFrom) h = `<div class="banner">🚶 Caminata desde <b>${esc(BY_ID[UI.walkFrom].name)}</b>: tocá el lugar de destino <button class="btn sm line" onclick="App.cancelModes()">Cancelar</button></div>`;
  $('#banner').innerHTML = h;
}

/* ---------------- EXPLORAR (lugares; las caminatas tienen su propia pestaña) ---------------- */
function renderExplore() {
  $('#pbody').innerHTML = `
    <div class="search"><input id="q" type="search" placeholder="Buscar un lugar…" value="${esc(UI.q)}" oninput="App.search(this.value)"></div>
    <p class="small hint-top">Pasá el cursor por un lugar para verlo en el mapa; con un clic (o un toque) queda marcado. Tocá su ícono en el mapa para ver fotos y elegir el día. Los lugares sin día se ven en gris.</p>
    <div id="elist"></div>`;
  renderExploreList();
}
function placeRow(it, sub) {
  const days = daysOf(it.id);
  return `<div class="li ${UI.sel === it.id ? 'sel' : ''}" data-id="${it.id}" onmouseenter="App.hover('${it.id}')" onmouseleave="App.hover(null)" onclick="App.select('${it.id}')">
    <div class="grow"><div class="nm">${it.name}</div><div class="sub">${sub}</div></div>
    <div class="ddots">${days.length ? days.map(d => `<span class="dchip sm" style="--c:${dayColor(d)}">${d + 1}</span>`).join('') : '<span class="nod">Sin día</span>'}</div></div>`;
}
function renderExploreList() {
  const q = norm(UI.q.trim());
  let html = '';
  for (const [cat, c] of Object.entries(CATS)) {
    if (cat === 'paseo' || !S.filters[cat]) continue;
    const list = ITEMS.filter(it => it.cat === cat && (!q || norm(it.name).includes(q)));
    if (!list.length) continue;
    html += `<div class="group"><div class="ghead"><span class="dot" style="background:${c.color}"></span>${c.icon} ${c.plural} <small>${list.length}</small></div>
      ${list.map(it => placeRow(it, it.cat === 'excursion' ? `Día completo · ${it.access.label}` : `${fmtDur(it.visit)}${it.ticket ? ' · con entrada' : ''}`)).join('')}</div>`;
  }
  $('#elist').innerHTML = html || `<div class="empty">No hay resultados. Revisá los filtros del mapa.</div>`;
}

/* ---------------- CAMINATAS ---------------- */
function renderWalks() {
  const groups = [
    ['walkShort', 'Caminatas cortas', 'menos de 2 km', WALKS.filter(isShortWalk)],
    ['walkLong', 'Caminatas largas', '2 km o más', WALKS.filter(w => !isShortWalk(w))],
  ];
  const mine = S.customWalks.map(c => BY_ID[c.id]).filter(Boolean);
  let html = `<div class="card tipcard"><b>🚶 Las caminatas no aparecen en el mapa hasta que las marcás.</b>
    <div class="small">Prendé el interruptor para verlas todas en el mapa, o abrí una y elegí el día para sumarla a tu viaje: ahí se pinta con el color de ese día.</div></div>`;
  for (const [key, title, hint, list] of groups) {
    html += `<div class="group"><div class="ghead"><span class="dot" style="background:${CATS.paseo.color}"></span>🚶 ${title} <small>${hint} · ${list.length}</small>
      <label class="switch" title="Mostrar en el mapa"><input type="checkbox" ${S.filters[key] ? 'checked' : ''} onchange="App.filter('${key}')"><span></span><em>Ver en el mapa</em></label></div>
      ${list.map(it => placeRow(it, `${km(it.km)} · ${fmtDur(it.visit)} caminando`)).join('')}</div>`;
  }
  if (mine.length) html += `<div class="group"><div class="ghead"><span class="dot" style="background:${CATS.paseo.color}"></span>🚶 Mis caminatas <small>${mine.length}</small></div>
    ${mine.map(it => placeRow(it, `${km(it.km)} · ${fmtDur(it.visit)} caminando`)).join('')}</div>`;
  html += `<div class="notice">¿Querés armar tu propia caminata? Abrí cualquier lugar y tocá <b>“Caminar desde acá hasta…”</b>, después elegí el destino.</div>`;
  $('#pbody').innerHTML = html;
}

/* ---------------- MI VIAJE ---------------- */
let HRES = [];
function prefSummary(p) {
  const lim = walkLimits(p);
  const ints = INTEREST_CATS.filter(c => p.interests[c] !== 'none').map(c => `<span class="ichip">${INTEREST_ICON[c]} ${INTEREST_LABEL[c]}${p.interests[c] === 'lots' ? ' ★' : ''}</span>`).join('');
  return `<div class="prefsum"><div class="ichips">${ints || '<span class="small">Sin intereses marcados</span>'}</div>
    <div class="small"><b>Estado físico ${p.fitness}/10</b> · ${fitnessText(p.fitness)}<br>${PRIO_TXT[p.priority]} · ritmo ${PACE_TXT[p.pace].toLowerCase()}<br>
    Caminás tramos de hasta <b>${km(lim.leg)}</b> y unos <b>${km(lim.day)}</b> por día.</div></div>`;
}
function renderTrip() {
  const t = S.trip, p = prof(), own = !!S.cityPrefs[t.city];
  const outside = S.assign.filter(a => a.day >= t.days).length;
  const hotelBox = t.hotel && !UI.hotelEditing
    ? `<div class="hotelsel"><div class="hicon">🛏️</div><div class="grow"><b>${esc(t.hotel.label)}</b><small>Podés arrastrar el ícono de la cama en el mapa para ajustar la ubicación.</small></div></div>
       <div class="row"><button class="btn sm line" onclick="App.hotelEdit()">Cambiar</button><button class="btn sm line" onclick="App.clearHotel()">Quitar</button></div>`
    : `<div class="hsearch"><input id="hq" placeholder="Dirección o nombre del hotel" onkeydown="if(event.key==='Enter')App.searchHotel()"><button class="btn sm" onclick="App.searchHotel()">Buscar</button></div>
       <div id="hres"></div>
       <button class="link" onclick="App.pickHotel()">o marcalo con un clic en el mapa</button>`;
  $('#pbody').innerHTML = `
  <div class="card cta"><div><b>¿No sabés por dónde empezar?</b><small>Te armo un viaje según lo que te gusta y después lo cambiás a tu manera.</small></div>
    <button class="btn magic" onclick="App.wizard()">✨ Armar automático</button></div>
  <div class="card">
    <div class="row">
      <label class="field">Llegada<input type="date" value="${t.start}" onchange="App.setStart(this.value)"></label>
      <label class="field">Días en ${esc(city().name)}<select onchange="App.setDays(+this.value)">${[...Array(30)].map((_, i) => `<option ${i + 1 === t.days ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label>
    </div>
    ${outside ? `<div class="flag warn">⚠️ ${outside} lugar(es) quedaron en días que ya no forman parte del viaje. <button class="link" onclick="App.dropOutside()">Quitarlos</button></div>` : ''}
  </div>
  <div class="card"><h3>🛏️ Alojamiento</h3>${hotelBox}</div>
  <div class="card"><h3>🚶 Tus preferencias${own ? ` para ${esc(city().name)}` : ''}</h3>${prefSummary(p)}
    <p class="small">Más lejos que eso te sugiero metro u ómnibus. A las excursiones, siempre en tren.</p>
    <div class="row"><button class="btn sm line" onclick="App.editTripPrefs()">Cambiar para este viaje</button>
      ${own ? `<button class="btn sm line" onclick="App.useGeneral()">Usar mis preferencias generales</button>` : `<button class="btn sm line" onclick="App.settings()">⚙️ Ajustes generales</button>`}</div>
  </div>
  <div id="timeline"></div>
  <p class="small" style="margin-top:16px"><b>¿Cómo se calcula?</b> Vos elegís qué día vas a cada lugar y la app calcula el mejor orden de ese día (prueba todas las combinaciones), respetando horarios, días de cierre, entradas compradas, las horas que indicaste y el horario de comida. Evita ir y volver sobre la misma zona y prefiere caminar cuando el transporte casi no ahorra tiempo. Los tiempos a pie salen del trazado real por las calles; los de transporte son <b>estimados</b> hasta conectar los datos oficiales de transporte de ${esc(city().name)}.</p>
  <p style="text-align:center"><button class="link danger" onclick="App.reset()">Borrar datos de prueba</button></p>`;
  renderTimeline();
}
function renderTimeline() {
  const el = $('#timeline'); if (!el) return;
  const d = typeof UI.view === 'number' ? UI.view : 0;
  el.innerHTML = `
    <div class="daytabs">
      <button class="daytab ${UI.view === 'all' || UI.view === 'none' ? 'active' : ''}" onclick="App.view('all')"><b>Todos</b><small>${S.trip.days} días</small></button>
      ${PLANS.map(p => `<button class="daytab ${UI.view === p.d ? 'active' : ''}" onclick="App.view(${p.d})">
        <b><span class="swatch" style="background:${dayColor(p.d)}"></span>Día ${p.d + 1}</b><small>${dayShort(p.d)} · ${nStops(p.order) || '—'}</small></button>`).join('')}
    </div>
    ${UI.view === 'all' || UI.view === 'none' ? allDaysSummary() : dayTimeline(d)}`;
}
function allDaysSummary() {
  if (!S.assign.length) return `<div class="card empty">Todavía no marcaste lugares. Tocá un punto gris en el mapa y elegí el día, o usá <b>✨ Armar automático</b>.</div>`;
  return PLANS.map(p => `<div class="sumday" onclick="App.view(${p.d})">
    <span class="swatch" style="background:${dayColor(p.d)}"></span>
    <div class="grow"><b>Día ${p.d + 1}</b> · ${fmtDay(tripDate(p.d))}
      <div class="small">${p.order.length ? p.order.filter(id => !isCont(BY_ID[id])).map(id => (BY_ID[id].virtual ? rootOf(BY_ID[id]) : BY_ID[id]).name).join(' → ') : 'Día libre'}</div></div>
    <div class="small r">${p.order.length ? `fin ${fmt(p.sim.end)}<br>🚶 ${km(p.sim.walkKm)}` : ''}</div></div>`).join('');
}
function legRow(l, fromHotel, back) {
  if (!l) return '';
  const txt = l.mode === 'walk' ? `🚶 ${fmtDur(l.min)} a pie · ${km(l.km)}${l.real ? '' : ' (aprox.)'}`
    : l.mode === 'train' ? `🚆 ~${fmtDur(l.min)} en ${l.label}`
    : `🚇 ~${fmtDur(l.min)} en metro u ómnibus <i>(estimado)</i>`;
  const why = l.capped ? ' · para no pasar tu tope de caminata' : l.forced ? ' · elegido por vos' : '';
  const sw = l.mode === 'train' ? '' : `<button class="link sm" onclick="App.legPref('${l.key}','${l.mode === 'walk' ? 'transit' : 'walk'}')">${l.mode === 'walk' ? 'Prefiero transporte' : 'Prefiero caminar'}</button>`
    + (l.forced ? ` <button class="link sm" onclick="App.legPref('${l.key}',null)">Automático</button>` : '');
  return `<div class="legline">${fromHotel ? '<span class="lh">desde el alojamiento</span> ' : back ? '<span class="lh">vuelta al alojamiento</span> ' : ''}${txt}${why} ${sw}</div>`;
}
function dayTimeline(d) {
  const p = PLANS[d], color = dayColor(d);
  if (!p || !p.order.length) return `<div class="card empty">Día ${d + 1} libre. Tocá lugares en el mapa y elegí <b>Día ${d + 1}</b>.</div>`;
  const r = p.sim;
  let h = `<div class="dayhead"><span><b>${fmtDay(tripDate(d))}</b></span><span>🚶 ${km(r.walkKm)} caminando · 🚇 ${r.transitLegs} tramo(s) en transporte · fin ${fmt(r.end)}</span></div>`;
  if (r.end > 22 * 60) h += `<div class="flag warn">⚠️ Día muy cargado: terminás después de las 22 h. Pasá algún lugar a otro día.</div>`;
  h += `<div class="edge">${S.trip.hotel ? '🛏️ Salida del alojamiento' : '▶️ Comienzo del día'} · ${fmt(r.dayStart)}</div>`;
  r.steps.forEach((s, i) => {
    const it = s.it, root = rootOf(it);
    h += s.leg ? legRow(s.leg, i === 0 && S.trip.hotel) : `<div class="legline short"></div>`;
    const tkSame = S.tickets.filter(t => t.placeId === s.id && dIdx(t.date) === d);
    const tkOther = S.tickets.filter(t => t.placeId === s.id && dIdx(t.date) !== d);
    const flags = [];
    if (s.closedDay) flags.push(`<span class="flag warn">⚠️ Cerrado ese día (cierra los ${CLOSED_TXT[tripDate(d).getDay()]})</span>`);
    if (s.offSeason) flags.push(`<span class="flag warn">⚠️ Abre solo de abril a octubre</span>`);
    if (s.late) flags.push(`<span class="flag warn">⚠️ No llegás a la hora de ${tkSame.length ? 'tu entrada' : 'lo que indicaste'}</span>`);
    if (s.lateClose && !s.closedDay) flags.push(`<span class="flag warn">⚠️ Llegás muy cerca del cierre</span>`);
    tkOther.forEach(t => flags.push(`<span class="flag warn">⚠️ Tu entrada es para ${dIdx(t.date) >= 0 ? 'el Día ' + (dIdx(t.date) + 1) : 'otra fecha'} (${fmtDay(new Date(t.date + 'T12:00:00'))})</span>`));
    const blkRow = canOutside(it) && s.outside ? entryBlock(it, d, (getAssign(it.id, d) || {}).time) : '';
    if (s.outside) flags.push(`<span class="flag free">👀 Solo por fuera · ~${OUTSIDE_MIN} min</span>`);
    if (blkRow) flags.push(`<span class="flag warn">🔒 Para entrar: ${blkRow}</span>`);
    if (s.fixed != null && !tkSame.length) flags.push(`<span class="flag ok">🕒 Hora indicada: ${fmt(s.fixed)}</span>`);
    let status;
    if (tkSame.length) status = tkSame.map(t => `<span class="flag ok">🎟️ Tu entrada: ${t.time} · ${esc(t.provider)}</span>`).join(' ');
    else if (s.outside) status = `<span class="small">Sin entrada: lo ves desde afuera.</span>`;
    else if (it.ticket) status = `<div class="suggest"><span class="small">Entrada sugerida: <b>${fmt(Math.ceil(s.start / 30) * 30)}</b></span><button class="btn sm" onclick="App.compare('${it.id}')">Ver entradas</button></div>`;
    else if (it.virtual) status = `<span class="flag free">🚶 Parte de “${esc(root.name)}” (${km(it.km)}): los lugares que quedan en su camino se visitan durante la caminata, sin volver sobre tus pasos</span>`;
    else if (it.cat === 'paseo') status = `<span class="flag free">🚶 ${it.custom ? 'Caminata creada por vos' : walkTag(it)} de ${km(it.km)}</span>`;
    else if (it.meal) status = `<span class="flag free">🍽️ Ubicado en horario de comida</span>`;
    else status = '';
    const left = it.cat === 'excursion' ? '' : `<button class="link sm" onclick="App.open('${root.id}', true)">🕒 ${s.fixed != null && !tkSame.length ? 'Cambiar hora' : 'Indicar hora'}</button>${canOutside(it) && !tkSame.length && !blkRow ? ` · <button class="link sm" onclick="App.setOutside('${it.id}',${d},${!s.outside})">${s.outside ? 'Quiero entrar' : 'Solo por fuera'}</button>` : ''}`;
    const acts = isCont(it) ? '' : `<div class="stopact"><div class="stopleft">${left}</div><button class="rmbtn" onclick="App.askRemove('${root.id}',${d})" title="Quitar del Día ${d + 1}">Quitar</button></div>`;
    h += `<div class="stop ${UI.sel === root.id ? 'sel' : ''}" data-root="${root.id}"><div class="num" style="background:${color}">${i + 1}</div><div class="grow">
      <h4 onclick="App.select('${root.id}')" title="Mostrar en el mapa">${CATS[it.cat].icon} ${esc(it.name)}</h4>
      <div class="when">${it.cat === 'paseo' ? 'Comienzo' : 'Llegada'} ${fmt(s.arrive)}${s.start - s.arrive >= 60 ? ` · tiempo libre hasta ${fmt(s.start)}` : s.start - s.arrive >= 10 ? ` · espera hasta ${fmt(s.start)}` : ''} · ${it.cat === 'paseo' ? 'caminata' : 'visita'} ${fmtDur(s.end - s.start)} · ${it.cat === 'paseo' ? 'terminás' : 'salís'} ${fmt(s.end)}</div>
      ${flags.join(' ')} ${status}${acts}</div></div>`;
  });
  if (r.back) h += legRow(r.back, false, true) + `<div class="edge">🛏️ Llegada al alojamiento · ${fmt(r.end)}</div>`;
  return h;
}

/* ---------------- ENTRADAS ---------------- */
function renderTickets() {
  const k = S.trip.days;
  if (UI.ticketDay >= k) UI.ticketDay = 0;
  const byDay = [...Array(k)].map((_, d) => S.tickets.filter(t => dIdx(t.date) === d).sort((a, b) => a.time.localeCompare(b.time)));
  const outside = S.tickets.filter(t => dIdx(t.date) < 0).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const d = UI.ticketDay, list = byDay[d];
  let html = `<div class="strip">${byDay.map((l, i) => { const dt = tripDate(i); return `<button class="dcell ${i === d ? 'active' : ''} ${l.length ? 'has' : ''}" style="--c:${dayColor(i)}" onclick="App.ticketDay(${i})">
      <span class="wd">${dt.toLocaleDateString('es', { weekday: 'short' })}</span><span class="dn">${dt.getDate()}</span><span class="cnt">${l.length ? l.length + ' entr.' : 'Día ' + (i + 1)}</span></button>`; }).join('')}</div>
    <h3 class="cap">${tripDate(d).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })}</h3>`;
  html += list.length ? list.map(t => tkCard(t)).join('') : `<div class="card empty">No tenés entradas para este día.</div>`;
  if (outside.length) html += `<h3 style="margin-top:18px">Fuera de las fechas del viaje</h3>` + outside.map(t => tkCard(t, true)).join('');
  html += `<button class="btn block line" style="margin-top:10px" onclick="App.manual()">＋ Cargar una entrada a mano</button>
    <div class="notice">Las compras de este prototipo son <b>simuladas</b>: no se cobra nada ni se emiten entradas reales.</div>`;
  $('#pbody').innerHTML = html;
}
const PDF_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#e5484d"/><path d="M14 2v5h5z" fill="#f7a6a8"/><text x="11.6" y="17.2" font-size="6.6" font-weight="800" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif">PDF</text></svg>`;
function tkCard(t, showDate) {
  const it = BY_ID[t.placeId];
  return `<div class="tk"><div class="time">${t.time}</div><div class="grow">
    <h4>${it ? esc(it.name) : 'Lugar'}</h4>
    <div class="small">${showDate ? fmtDay(new Date(t.date + 'T12:00:00')) + ' · ' : ''}${esc(t.provider)}${t.option ? ' · ' + esc(t.option) : ''}</div>
    <div class="small">${t.qty} persona${t.qty > 1 ? 's' : ''}${t.price ? ' · ' + money(t.price) : ''}${t.holder ? ' · a nombre de ' + esc(t.holder) : ''}</div>
    ${t.code ? `<div class="code">Código ${t.code} <span>(simulado)</span></div>` : ''}
    <div class="tkacts"><button class="pdfbtn" onclick="App.ticket('${t.id}')" title="Ver la entrada para mostrar en la puerta">${PDF_ICON}<span>Ver entrada</span></button><button class="link danger" onclick="App.delTicket('${t.id}')">Eliminar</button></div>
  </div></div>`;
}

// QR de EJEMPLO: un dibujo con aspecto de QR, siempre igual para el mismo código. NO se puede escanear: es solo para la simulación.
function fakeQrSvg(seed, n = 25) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  const rnd = () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const finder = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="#111"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#111"/>`;
  const inFinder = (x, y) => (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8);
  let cells = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!inFinder(x, y) && rnd() < 0.5) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" role="img" aria-label="QR de ejemplo"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><g fill="#111">${cells}</g>${finder(0, 0)}${finder(n - 7, 0)}${finder(0, n - 7)}</svg>`;
}
function openTicket(id) {
  const t = S.tickets.find(x => x.id === id); if (!t) return;
  const it = BY_ID[t.placeId], pv = Object.values(PROVIDERS).find(p => p.name === t.provider);
  const dt = new Date(t.date + 'T12:00:00');
  const cell = (k, v) => v ? `<div><small>${k}</small><b>${v}</b></div>` : '';
  openModal(`<div class="tkview">
    <div class="tkhead"><span class="prov" style="color:${pv ? pv.color : 'var(--ink)'}">${esc(t.provider)}</span><span class="tkdemo">ENTRADA DE EJEMPLO</span></div>
    <h2>${it ? esc(it.name) : 'Lugar'}</h2>
    <div class="tkgrid">${cell('Fecha', (s2 => s2.charAt(0).toUpperCase() + s2.slice(1))(dt.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })))}${cell('Hora', t.time)}${cell('Personas', t.qty)}${cell('A nombre de', t.holder ? esc(t.holder) : '')}${cell('Opción', t.option ? esc(t.option) : '')}</div>
    <div class="qrbox"><div class="qr" onclick="App.qrOpen()" role="button" aria-label="Agrandar el código QR">${fakeQrSvg(t.code || t.id)}</div><div class="code">${esc(t.code || t.id)}</div><div class="small">Mostrá este código en la puerta · <b>tocá el QR para agrandarlo</b></div></div>
    <div class="notice noprint">Esto es una <b>simulación</b>: el QR es un dibujo de ejemplo y no se puede escanear. Cuando se conecte la compra real, acá va a aparecer la entrada verdadera del proveedor (el PDF o el QR que te envía), lista para mostrar en la entrada.</div>
    <div class="actions noprint"><button class="btn" onclick="App.printTicket()">📄 Guardar como PDF</button><button class="btn line" onclick="App.close()">Cerrar</button></div>
  </div>`, 'pop tkmodal');
}

/* ---------------- DIÁLOGOS (confirmar / avisar) ---------------- */
// Una capa chica por encima de cualquier ventana. onYes / onNo se ejecutan al cerrarla.
let DLG = { yes: null, no: null, dismiss: null };
function openDialog({ icon = '', title, text, yes, no = '', danger = false, onYes = null, onNo = null, onDismiss = null }) {
  DLG = { yes: onYes, no: onNo, dismiss: onDismiss };
  $('#dlg').innerHTML = `${icon ? `<div class="dlgicon ${danger ? 'danger' : ''}">${icon}</div>` : ''}<h3>${title}</h3><div class="dlgtext">${text}</div>
    <div class="dlgbtns">${no ? `<button class="btn line" id="dlgNo" onclick="App.dlg(false)">${no}</button>` : ''}<button class="btn ${danger ? 'dng' : ''}" id="dlgYes" onclick="App.dlg(true)">${yes}</button></div>`;
  $('#dlgback').classList.add('open');
  setTimeout(() => { const b = $(danger && no ? '#dlgNo' : '#dlgYes'); if (b) b.focus(); }, 40);   // en una confirmación de borrado, el foco queda en "No"
}
function closeDialog(ans) {
  $('#dlgback').classList.remove('open');
  const f = ans === null ? (DLG.dismiss || DLG.no) : ans ? DLG.yes : DLG.no;   // null = se cerró con Esc o tocando afuera
  DLG = { yes: null, no: null, dismiss: null };
  if (f) f();
}
const dialogOpen = () => $('#dlgback').classList.contains('open');

// Horarios ya fijados de una fecha: entradas y "hora indicada" (cada uno ocupa la duración de su visita)
const slotMin = (id, outside) => outside ? OUTSIDE_MIN : (BY_ID[id] ? BY_ID[id].visit : 60);
function fixedSlots(date, skipId) {
  const out = [], d = dIdx(date);
  for (const t of S.tickets) {
    if (t.date !== date || t.placeId === skipId || !BY_ID[t.placeId]) continue;
    const f = hm(t.time); out.push({ id: t.placeId, name: BY_ID[t.placeId].name, from: f, to: f + slotMin(t.placeId) });
  }
  if (d >= 0) for (const a of S.assign) {
    if (a.day !== d || !a.time || a.id === skipId || !BY_ID[a.id]) continue;
    if (S.tickets.some(t => t.placeId === a.id && t.date === date)) continue;   // con entrada, la hora la marca la entrada
    const f = hm(a.time); out.push({ id: a.id, name: BY_ID[a.id].name, from: f, to: f + slotMin(a.id, a.outside) });
  }
  return out;
}
// ¿El horario que se quiere fijar pisa a otro? Devuelve el que choca (o null)
function findOverlap(placeId, date, time, outside) {
  const f = hm(time), to = f + slotMin(placeId, outside);
  const hit = fixedSlots(date, placeId).find(sl => f < sl.to && sl.from < to);
  return hit ? { hit, from: f, to } : null;
}
// Avisa del choque; al cerrar el aviso se ejecuta again() para que la persona elija otro horario
function warnOverlap(placeId, o, again) {
  const A = BY_ID[placeId];
  openDialog({ icon: '⏰', title: 'Horarios superpuestos',
    text: `Se superponen los horarios de <b>${esc(A.name)}</b> (${fmt(o.from)}–${fmt(o.to)}) y <b>${esc(o.hit.name)}</b> (${fmt(o.hit.from)}–${fmt(o.hit.to)}) ese mismo día.<br><span class="small">No se guardó el cambio. Elegí otro horario para ${esc(A.name)}.</span>`,
    yes: 'Elegir otro horario', onYes: again, onNo: again });
}

/* ---------------- VENTANAS ---------------- */
// Una ventana "locked" (pantalla de bienvenida) no se puede cerrar con la ✕, el fondo ni Esc.
function openModal(html, cls = '') {
  const m = $('#modal');
  m.className = 'modal open ' + cls;
  m.innerHTML = `<button class="mclose" onclick="App.close()" aria-label="Cerrar">✕</button>${html}`;
  m.scrollTop = 0;
  $('#mback').classList.add('open');
}
function closeModal(force) {
  const m = $('#modal');
  if (!force && m.classList.contains('locked')) return;
  m.classList.remove('open'); m.classList.remove('locked'); $('#mback').classList.remove('open');
  OPEN_ID = null; UI.askTime = null;
}
let OPEN_ID = null;

function hoursLine(it) {
  if (it.open === '00:00' && it.close === '23:59') return 'Abierto siempre';
  return `${it.open}–${it.close}` + (it.closed.length ? ` · cierra los ${it.closed.map(d => CLOSED_TXT[d]).join(' y ')}` : '');
}
function metaLine(it) {
  if (it.cat === 'paseo') return `<span>📏 ${km(it.km)}</span><span>⏱️ ${fmtDur(it.visit)} caminando</span>`;
  const parts = [`<span>🕒 ${hoursLine(it)} <i>(aprox.)</i></span>`, `<span>⏱️ ${it.cat === 'excursion' ? 'Día completo' : 'Visita: ' + fmtDur(it.visit)}</span>`];
  if (it.access) parts.push(`<span>🚆 ~${fmtDur(it.access.min)} desde ${esc(city().name)} en ${it.access.label}</span>`);
  return parts.join('');
}

// Ventana de un lugar: fotos, recomendación y "¿Qué día vas a ir?"
function openItem(id, fly) {
  const it = BY_ID[id]; if (!it) return;
  OPEN_ID = id; UI.askTime = null;
  const c = CATS[it.cat];
  // el lugar queda marcado en el mapa (y una caminata apagada se dibuja) hasta que se desmarque
  if (UI.sel !== id) { UI.sel = id; syncRows(); highlight(); }
  if (it.path) requestRoute(ptsOf(it));
  if (fly) focusItem(it);
  openModal(`
    ${it.wiki ? `<div class="photos" id="photos"><div class="ph loading"></div><div class="ph loading"></div></div>
      <div class="credit">Fotos: <a href="https://en.wikipedia.org/wiki/${encodeURIComponent(it.wiki)}" target="_blank" rel="noopener">Wikimedia Commons</a></div>` : ''}
    <span class="tag" style="background:${c.color}1f;color:${c.color}">${c.icon} ${it.cat === 'paseo' && !it.custom ? walkTag(it) : c.label}</span>
    <h2>${esc(it.name)}</h2>
    <div class="meta">${metaLine(it)}</div>
    <div class="tip">💡 <b>Recomendación:</b> ${it.tip}</div>
    <p class="desc">${it.desc}</p>
    <div id="popDays"></div>
    <div class="actions">
      ${it.ticket ? `<button class="btn" onclick="App.compare('${id}')">🎟️ Ver entradas</button>` : ''}
      ${!it.path && !it.custom && it.cat !== 'excursion' ? `<button class="btn line" onclick="App.walkFrom('${id}')">🚶 Caminar desde acá hasta…</button>` : ''}
      ${it.custom ? `<button class="btn line danger" onclick="App.deleteWalk('${id}')">Eliminar caminata</button>` : ''}
    </div>`, 'pop');
  renderPopDays(id);
  if (it.wiki) loadPhotos(it).then(urls => {
    const el = $('#photos');
    if (!el || OPEN_ID !== id) return;
    const two = urls.slice(0, 2);
    el.className = 'photos n' + two.length;
    el.innerHTML = two.length ? two.map(u => `<img src="${u}" alt="${esc(it.name)}" loading="lazy">`).join('') : `<div class="ph">${c.icon}<br>No se encontraron fotos</div>`;
  });
}
// Para cada día marcado: indicar hora y (monumentos y museos) entrar o solo ver por fuera
function dayOpt(it, d) {
  const a = getAssign(it.id, d) || {}, color = dayColor(d);
  const tk = S.tickets.some(t => t.placeId === it.id && dIdx(t.date) === d);
  const asking = UI.askTime && UI.askTime.id === it.id && UI.askTime.d === d;
  const step = PLANS[d] && PLANS[d].sim.steps.find(s => s.id === it.id || (s.it.parent === it.id && s.it.first));
  const def = (asking && UI.askTime.value) || a.time || (step ? fmt(Math.round(step.start / 15) * 15) : '10:00');
  let timePart;
  if (tk) timePart = `<span class="small">🎟️ La hora la marca tu entrada</span>`;
  else if (asking) timePart = `<input type="time" id="tm_${d}" class="${UI.askTime.err ? 'err' : ''}" value="${def}" step="300"><button class="btn sm" onclick="App.saveTime('${it.id}',${d})">Fijar hora</button><button class="link sm" onclick="App.askTime(null)">Cancelar</button>${UI.askTime.err ? `<div class="errhint">${UI.askTime.err === 'closed' ? 'Elegí otro horario: a esa hora el lugar está cerrado.' : 'Elegí otro horario: ese se superpone con otro lugar.'}</div>` : ''}`;
  else if (a.time) timePart = `<span class="tchip">🕒 ${a.time}</span><button class="link sm" onclick="App.askTime('${it.id}',${d})">Cambiar</button><button class="link sm danger" onclick="App.clearTime('${it.id}',${d})">Quitar</button>`;
  else timePart = `<button class="btn sm line" onclick="App.askTime('${it.id}',${d})">🕒 Indicar hora</button>`;
  const blk = canOutside(it) && !tk ? entryBlock(it, d, a.time) : '';
  const vis = canOutside(it) && !tk
    ? `<div class="mini-seg" role="group"><button class="${a.outside ? '' : 'on'} ${blk ? 'blocked' : ''}" ${blk ? 'aria-disabled="true"' : ''} onclick="App.setOutside('${it.id}',${d},false)">${blk ? '🔒 ' : ''}Entrar</button><button class="${a.outside ? 'on' : ''}" onclick="App.setOutside('${it.id}',${d},true)">Solo por fuera</button></div>` : '';
  return `<div class="dayopt" style="--c:${color}"><div class="dohead"><span class="dchip" style="--c:${color}">Día ${d + 1}</span><span class="small">${dayShort(d)}</span>${a.outside ? `<span class="small">· ~${OUTSIDE_MIN} min, sin entrada</span>` : ''}</div><div class="dorow">${timePart}${vis}</div>${blk ? `<div class="blockhint">🔒 No se puede entrar: ${blk}. Podés verlo por fuera, o elegir otra hora u otro día.</div>` : ''}</div>`;
}
function renderPopDays(id, pending) {
  const el = $('#popDays'); if (!el) return;
  const it = BY_ID[id], days = daysOf(id);
  const tks = S.tickets.filter(t => t.placeId === id);
  let html = `<div class="ask">¿Qué día vas a ir?</div>
    <div class="daygrid">${[...Array(S.trip.days).keys()].map(d => {
      const on = days.includes(d), closed = isClosed(it, d);
      return `<button class="dbtn ${on ? 'on' : ''} ${closed ? 'closed' : ''}" style="--c:${dayColor(d)}" onclick="App.pickDay('${id}',${d})" title="${closed ? 'Cerrado ese día' : ''}">
        <b>Día ${d + 1}</b><small>${dayShort(d)}</small>${closed ? '<i>cerrado</i>' : ''}</button>`;
    }).join('')}</div>`;
  if (pending) {
    const prev = days.map(d => 'Día ' + (d + 1)).join(' y ');
    html += `<div class="confirm">⚠️ Ya tenés <b>${esc(it.name)}</b> marcado el <b>${prev}</b>. ¿Qué querés hacer?
      <div class="row"><button class="btn sm" onclick="App.confirmDup('${id}',${pending.d},'add')">Agregar también al Día ${pending.d + 1}</button>
      <button class="btn sm line" onclick="App.confirmDup('${id}',${pending.d},'move')">Moverlo al Día ${pending.d + 1}</button>
      <button class="btn sm line" onclick="App.renderPop('${id}')">Cancelar</button></div></div>`;
  }
  if (days.length) html += `<div class="popnote">Marcado: ${days.map(d => `<span class="dchip" style="--c:${dayColor(d)}">Día ${d + 1}</span>`).join(' ')} <button class="link danger" onclick="App.unassignAll('${id}')">Quitar de todos</button></div>`;
  else html += `<div class="popnote small">Tocá un día para marcarlo; tocalo de nuevo para desmarcarlo.</div>`;
  if (days.length && it.cat !== 'excursion') html += `<div class="dayopts">${days.map(d => dayOpt(it, d)).join('')}</div>`;
  const closedMarked = days.filter(d => isClosed(it, d) && !(getAssign(id, d) || {}).outside);
  if (closedMarked.length) html += `<div class="flag warn">⚠️ ${it.months ? 'No abre' : 'Está cerrado'} el ${closedMarked.map(d => 'Día ' + (d + 1)).join(' y ')}.${canOutside(it) ? ' Si solo lo vas a ver por fuera, elegí “Solo por fuera”.' : ''}</div>`;
  tks.forEach(t => {
    const td = dIdx(t.date);
    if (!days.includes(td)) html += `<div class="flag warn">⚠️ Tenés entrada para el ${td >= 0 ? 'Día ' + (td + 1) : fmtDay(new Date(t.date + 'T12:00:00'))} a las ${t.time}${days.length ? ', pero lo marcaste otro día' : ''}.</div>`;
    else html += `<div class="flag ok">🎟️ Entrada: Día ${td + 1} a las ${t.time} · ${esc(t.provider)}</div>`;
  });
  el.innerHTML = html;
}
function afterAssignChange(id, d) {
  const fixed = fixClosed();
  save(); refresh();
  if (BY_ID[id] && OPEN_ID === id) renderPopDays(id);
  if (fixed && d != null) { toast(`${BY_ID[id].name} → Día ${d + 1}. Ese día está cerrado: quedó «Solo por fuera»`, 4200); return; }
  if (d != null) {
    const tk = S.tickets.find(t => t.placeId === id && dIdx(t.date) !== d && !S.tickets.some(x => x.placeId === id && dIdx(x.date) === d));
    toast(tk ? `⚠️ Marcado el Día ${d + 1}, pero tu entrada es para otra fecha` : `${BY_ID[id].name} → Día ${d + 1}`);
  }
}
function afterOptChange(id) { save(); refresh(); if (OPEN_ID === id) renderPopDays(id); }

/* --- caminata propia --- */
function openNewWalk(fromId, toId) {
  const A = BY_ID[fromId], B = BY_ID[toId], k = distKm(A, B) * 1.3, min = Math.round(k / 4 * 60) + 5;
  const pre = new Set([...daysOf(fromId), ...daysOf(toId)]);
  openModal(`<span class="tag" style="background:${CATS.paseo.color}1f;color:${CATS.paseo.color}">🚶 Nueva caminata</span>
    <h2>${esc(A.name)} → ${esc(B.name)}</h2>
    <div class="meta"><span>📏 ≈ ${km(k)}</span><span>⏱️ ≈ ${fmtDur(min)}</span></div>
    ${k > 6 ? `<div class="flag warn">⚠️ Es una caminata larga. Mirá que vaya con tu estado físico.</div>` : ''}
    <p class="desc">Se marca como caminata con el color del día. Si los dos lugares están marcados ese día, el recorrido queda: visitás ${esc(A.name)} → caminás → visitás ${esc(B.name)}.</p>
    <div class="ask">¿Qué día la vas a hacer?</div>
    <div class="daygrid">${[...Array(S.trip.days).keys()].map(d => `<button class="dbtn ${pre.has(d) ? 'hint' : ''}" style="--c:${dayColor(d)}" onclick="App.createWalk('${fromId}','${toId}',${d})"><b>Día ${d + 1}</b><small>${dayShort(d)}</small></button>`).join('')}</div>`, 'pop');
}

/* --- preferencias: formulario compartido (bienvenida, ajustes y por ciudad) --- */
const radios = (name, opts, val, extra = '') => Object.entries(opts).map(([k, v]) => `<label class="pill-r"><input type="radio" name="${name}" value="${k}" ${val === k ? 'checked' : ''} ${extra}><span>${v}</span></label>`).join('');
function prefsFormHtml(p) {
  return `<h3 class="ph3">¿Qué te gusta hacer?</h3>
    <div class="irows">${INTEREST_CATS.map(c => `<div class="irow"><span class="il">${INTEREST_ICON[c]} ${INTEREST_LABEL[c]}</span><div class="radios">${radios('int_' + c, LEVELS, p.interests[c])}</div></div>`).join('')}</div>
    <h3 class="ph3">Tu estado físico</h3>
    <div class="fitbox"><div class="fitval"><b id="pf_fitv">${p.fitness}</b><span>/10</span> <em id="pf_fitt"></em></div>
      <input type="range" id="pf_fit" min="1" max="10" step="1" value="${p.fitness}" oninput="App.fitInput()">
      <div class="fitscale"><span>1 · me canso rápido</span><span>10 · excelente</span></div>
      <div class="small" id="pf_fitl"></div></div>
    <h3 class="ph3">Al moverte por la ciudad</h3>
    <div class="radios">${radios('pf_prio', PRIO_TXT, p.priority, 'onchange="App.fitInput()"')}</div>
    <h3 class="ph3">Ritmo del viaje</h3>
    <div class="radios">${radios('pf_pace', PACE_TXT, p.pace)}</div>`;
}
function readPrefsForm() {
  const val = (n, d) => (document.querySelector(`input[name=${n}]:checked`) || {}).value || d;
  return {
    fitness: +$('#pf_fit').value || 6,
    priority: val('pf_prio', 'equilibrado'),
    pace: val('pf_pace', 'normal'),
    interests: Object.fromEntries(INTEREST_CATS.map(c => [c, val('int_' + c, 'some')])),
  };
}
function fitInput() {
  const el = $('#pf_fit'); if (!el) return;
  const f = +el.value, pr = (document.querySelector('input[name=pf_prio]:checked') || {}).value || 'equilibrado';
  $('#pf_fitv').textContent = f; $('#pf_fitt').textContent = '· ' + fitnessText(f);
  const lim = walkLimits({ fitness: f, priority: pr });
  $('#pf_fitl').innerHTML = `Con esto caminás tramos de hasta <b>${km(lim.leg)}</b> y unos <b>${km(lim.day)}</b> por día. Más lejos, te sugiero metro u ómnibus.`;
}

// Primera vez: preguntas iniciales. Después: preferencias solo para una ciudad (isNew = viaje nuevo).
function openPrefs(o) {
  UI.prefsCtx = o;
  const c = getCity(o.city || S.trip.city), first = o.mode === 'first';
  const p = first ? S.prefs : (S.cityPrefs[c.id] || S.prefs);
  const head = first
    ? `<h2>Contanos sobre vos</h2><p class="small">Con esto te recomiendo qué ver y calculo cuánto conviene caminar o tomar transporte. Lo podés cambiar cuando quieras desde la rueda ⚙️.</p>`
    : `<h2>Preferencias para ${esc(c.name)}</h2><p class="small">Los cambios valen solo para tu viaje a ${esc(c.name)}. Tus preferencias generales no se tocan.</p>`;
  const foot = first
    ? `<button class="btn block" style="margin-top:16px" onclick="App.savePrefs()">Empezar</button>`
    : `<div class="stack" style="margin-top:16px"><button class="btn block" onclick="App.savePrefs()">${o.isNew ? 'Empezar el viaje' : 'Guardar'} para ${esc(c.name)}</button><button class="btn block line" onclick="App.close()">Cancelar</button></div>`;
  openModal(head + prefsFormHtml(p) + foot, first ? 'wide locked' : 'wide');
  fitInput();
}
function openSettings() {
  const own = S.cityPrefs[S.trip.city];
  openModal(`<h2>⚙️ Ajustes</h2>
    <p class="small">Tus preferencias generales: se usan en todos tus viajes, salvo que las cambies para una ciudad en particular.</p>
    ${own ? `<div class="flag warn">Tu viaje a ${esc(city().name)} usa preferencias propias, así que estos cambios no lo afectan. <button class="link" onclick="App.close();App.editTripPrefs()">Editar las de ${esc(city().name)}</button></div>` : ''}
    ${prefsFormHtml(S.prefs)}
    <button class="btn block" style="margin-top:16px" onclick="App.saveSettings()">Guardar ajustes</button>
    <h3 class="ph3">Viaje</h3>
    <div class="row"><div class="grow small" style="align-self:center">📍 Ciudad actual: <b>${esc(city().name)}</b></div><button class="btn sm line" onclick="App.newTrip()">Nuevo viaje / cambiar ciudad</button></div>
    <p style="text-align:center;margin-top:18px"><button class="link danger" onclick="App.reset()">Borrar datos de prueba y empezar de cero</button></p>`, 'wide');
  fitInput();
}

/* --- ciudad: elegir, y preguntar con qué preferencias --- */
function openCityPicker(first) {
  const hasTrip = S.assign.length || S.tickets.length;
  openModal(`<h2>${first ? '¡Bienvenido! 👋' : 'Nuevo viaje'}</h2>
    <p class="small">${first ? 'Armá tu viaje sobre un mapa: marcás los lugares, elegís el día y la app ordena cada jornada para que no pierdas tiempo yendo y viniendo.' : 'Elegí la ciudad de tu próximo viaje.'}</p>
    <div class="ask" style="margin-top:6px">¿Qué ciudad vas a visitar?</div>
    ${hasTrip && !first ? `<div class="flag warn">⚠️ Al empezar un viaje nuevo se borran los lugares, el alojamiento y las entradas de prueba del viaje actual.</div>` : ''}
    <div class="citygrid">${CITIES.map(c => c.ready
      ? `<button class="city ready" onclick="App.pickCity('${c.id}')"><b>${c.name}</b><small>${c.country}</small><span>${c.blurb}</span></button>`
      : `<div class="city soon"><b>${c.name}</b><small>${c.country}</small><span class="soonpill">Próximamente</span></div>`).join('')}</div>`,
    first ? 'wide locked' : 'wide');
}
function openCityChoice(id) {
  const c = getCity(id), own = !!S.cityPrefs[id];
  const hasTrip = S.assign.length || S.tickets.length;
  openModal(`<span class="tag" style="background:#1f4fd11f;color:#1f4fd1">📍 ${esc(c.name)}</span>
    <h2>¿Con qué preferencias armamos tu viaje a ${esc(c.name)}?</h2>
    <div class="small" style="margin-bottom:6px">Tus preferencias:</div>${prefSummary(S.prefs)}
    ${own ? `<div class="small" style="margin-top:8px">Para ${esc(c.name)} habías guardado otras; si seguís con las tuyas, se descartan.</div>` : ''}
    <div class="stack" style="margin-top:16px">
      <button class="btn block" onclick="App.cityChoice('${id}','general')">Continuar con mis preferencias</button>
      <button class="btn block line" onclick="App.cityChoice('${id}','change')">Cambiar para ${esc(c.name)}</button>
    </div>
    ${hasTrip ? `<div class="notice">Al empezar el viaje nuevo se borran los lugares, el alojamiento y las entradas de prueba del viaje actual.</div>` : ''}
    <p style="margin-bottom:0"><button class="link" onclick="App.newTrip()">← Elegir otra ciudad</button></p>`);
}
function finishNewTrip(id, p) {
  S.customWalks.forEach(c => unregisterCustomWalk(c.id));
  S.trip = freshTrip(id);
  S.assign = []; S.customWalks = []; S.legPrefs = {}; S.tickets = []; S.autoPrefs = { excursions: [], must: [] };
  applyCity(id);
  if (p) S.cityPrefs[id] = p; else delete S.cityPrefs[id];
  applyInterestFilters(profileFor(S));
  UI.view = 'all'; UI.tab = 'trip'; UI.ticketDay = 0; UI.sel = null; UI.hover = null;
  save(); closeModal(true); goToCity(); refresh();
  toast(`Nuevo viaje a ${getCity(id).name}. Armalo a mano o con ✨ Automático.`, 3800);
}

/* --- armado automático --- */
// Imprescindibles: lo que se marca acá entra sí o sí en el viaje (se elige por tipo de lugar, de a varios tipos)
let WZ = { must: new Set(), open: false, cat: 'monumento' };
const MUST_CATS = ['monumento', 'museo', 'parque', 'paseo', 'tienda'];   // sin restaurantes: no se arman solos
const AUTO_CATS = INTEREST_CATS.filter(c => c !== 'restaurante');
const mustList = c => ITEMS.filter(it => it.cat === c);
function renderMust() {
  const box = $('#mustbox'), btn = $('#mustbtn'); if (!box || !btn) return;
  const n = WZ.must.size;
  btn.className = 'mustbtn' + (WZ.open ? ' open' : '') + (n ? ' has' : '');
  btn.innerHTML = `<span>⭐ ¿Qué cosas no pueden faltar?</span><em>${n ? n + (n === 1 ? ' elegido' : ' elegidos') : 'Ninguno'}</em><i>${WZ.open ? '▴' : '▾'}</i>`;
  if (!WZ.open) { box.innerHTML = n ? `<div class="mchips">${[...WZ.must].map(id => mustChip(id)).join('')}</div>` : ''; return; }
  const prev = box.querySelector('.mlist'), top = prev ? prev.scrollTop : 0;
  const list = mustList(WZ.cat), nSel = list.filter(it => WZ.must.has(it.id)).length;
  box.innerHTML = `<div class="mustpanel">
    <p class="small" style="margin:0 0 8px">Elegí un tipo de lugar y marcá lo que no te querés perder. Podés combinar varios tipos: lo marcado va a estar en tu viaje sí o sí.</p>
    <div class="mcats">${MUST_CATS.map(c => { const k = mustList(c).filter(it => WZ.must.has(it.id)).length;
      return `<button class="mcat ${WZ.cat === c ? 'active' : ''}" onclick="App.mustCat('${c}')">${CATS[c].icon} ${CATS[c].plural}${k ? ` <b>${k}</b>` : ''}</button>`; }).join('')}</div>
    <div class="mhead"><span>${CATS[WZ.cat].plural} <small>(${nSel} de ${list.length})</small></span>
      <span><button class="link sm" onclick="App.mustAll('${WZ.cat}', true)">Marcar todos</button><button class="link sm" onclick="App.mustAll('${WZ.cat}', false)">Quitar todos</button></span></div>
    <div class="mlist">${list.map(it => `<label class="mrow ${WZ.must.has(it.id) ? 'on' : ''}"><input type="checkbox" ${WZ.must.has(it.id) ? 'checked' : ''} onchange="App.mustPick('${it.id}')"><span class="mname">${esc(it.name)}</span><small>${it.cat === 'paseo' ? km(it.km) : fmtDur(it.visit)}</small></label>`).join('')}</div>
    ${n ? `<div class="mhead" style="margin-top:10px"><span>Tus imprescindibles <small>(${n})</small></span><button class="link sm" onclick="App.mustClear()">Quitar todos</button></div><div class="mchips">${[...WZ.must].map(id => mustChip(id)).join('')}</div>` : ''}
  </div>`;
  const l = box.querySelector('.mlist'); if (l) l.scrollTop = top;
}
const mustChip = id => { const it = BY_ID[id]; return it ? `<button class="mchip" onclick="App.mustPick('${id}')" title="Quitar">${CATS[it.cat].icon} ${esc(it.name.length > 30 ? it.name.slice(0, 29) + '…' : it.name)} <b>✕</b></button>` : ''; };

function openWizard() {
  WZ = { must: new Set(((S.autoPrefs && S.autoPrefs.must) || []).filter(id => BY_ID[id] && BY_ID[id].cat !== 'restaurante')), open: false, cat: 'monumento' };
  const p = prof(), per = perDayFrom(p.interests);
  const sel = (k, v) => `<select id="w_${k}">${[0, 1, 2, 3, 4].map(n => `<option ${n === v ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  openModal(`<h2>✨ Armar mi viaje automáticamente</h2>
    <p class="small">Te propongo un viaje según lo que te gusta. Después lo cambiás como quieras: marcar, desmarcar o mover lugares de día.</p>
    <div class="row">
      <label class="field">Llegada<input type="date" id="w_start" value="${S.trip.start}"></label>
      <label class="field">¿Cuántos días vas a estar?<select id="w_days">${[...Array(30)].map((_, i) => `<option ${i + 1 === S.trip.days ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label>
    </div>
    <h3>¿Qué te gustaría hacer? <small class="small">(máximo por día, según tus preferencias)</small></h3>
    <div class="wgrid">${AUTO_CATS.map(k => `<label class="wcell"><span>${CATS[k].icon} ${CATS[k].plural}</span>${sel(k, per[k])}</label>`).join('')}</div>
    <p class="small" style="margin:6px 0 0">🍴 Los restaurantes no se agregan solos: los ves en el mapa y en Explorar, y los sumás a tu día cuando quieras.</p>
    <h3>Excursiones de día completo</h3>
    <div class="checks">${EXCURSIONS.map(e => `<label><input type="checkbox" class="w_exc" value="${e.id}" ${S.autoPrefs.excursions.includes(e.id) ? 'checked' : ''}> ${e.name}${e.months ? ' <small>(abr–oct)</small>' : ''}</label>`).join('')}</div>
    <h3>Imprescindibles</h3>
    <button type="button" id="mustbtn" class="mustbtn" onclick="App.mustToggle()"></button>
    <div id="mustbox"></div>
    <h3>Ritmo</h3><div class="radios">${radios('w_pace', PACE_TXT, p.pace)}</div>
    <div class="prefnote small">Estado físico <b>${p.fitness}/10</b> · ${PRIO_TXT[p.priority]}. <button class="link" onclick="App.close();App.editTripPrefs()">Cambiar</button></div>
    ${S.assign.length ? `<div class="notice">Esto reemplaza los lugares que ya marcaste. Tus entradas compradas se mantienen en su día.</div>` : ''}
    <button class="btn block magic" style="margin-top:12px" onclick="App.runWizard()">Armar mi viaje</button>`, 'wide');
  renderMust();
}
function runWizard() {
  const start = $('#w_start').value || S.trip.start, days = +$('#w_days').value;
  const perDay = Object.fromEntries(AUTO_CATS.map(k => [k, +$('#w_' + k).value]));
  const excursions = [...document.querySelectorAll('.w_exc:checked')].map(x => x.value);
  const pace = (document.querySelector('input[name=w_pace]:checked') || {}).value || 'normal';
  S.trip.start = start; S.trip.days = days;
  const must = [...WZ.must].filter(id => BY_ID[id]);
  S.autoPrefs = { excursions, must };
  const cc = city().center;
  const res = autoPlan({ start, days, perDay, excursions, must, pace, tickets: S.tickets, hotel: S.trip.hotel, center: { lat: cc[1], lng: cc[0] } });
  S.customWalks.forEach(c => unregisterCustomWalk(c.id));
  S.customWalks = [];
  S.assign = res.assign.map(a => ({ uid: uid(), ...a }));
  fixClosed();
  UI.view = 'all'; UI.tab = 'trip';
  save(); closeModal(); refresh({ fit: true });
  const n = new Set(S.assign.map(a => a.id)).size;
  toast(`Listo: ${n} lugares en ${days} días.${res.notes.length ? ' ' + res.notes.join(' ') : ''} Cambialo como quieras.`, 4500);
}

/* --- comparador y compra (SIMULADOS) --- */
let OFFERS = [], CK = null;
function suggestFor(id) {
  const ds = daysOf(id), d = ds.length ? ds[0] : 0;
  const st = PLANS[d] && PLANS[d].sim.steps.find(s => s.id === id);
  return { dayIdx: d, time: st ? fmt(Math.ceil(st.start / 30) * 30) : null };
}
function openCompare(id) {
  const it = BY_ID[id]; OFFERS = offersFor(it); const sg = suggestFor(id);
  OPEN_ID = null;
  openModal(`
    <div class="small">Comparar entradas</div><h2>${esc(it.name)}</h2>
    ${sg.time ? `<div class="flag ok" style="margin-bottom:12px">🧭 Según tu recorrido llegás el Día ${sg.dayIdx + 1}: te conviene la entrada de las <b>${sg.time}</b></div>` : ''}
    ${OFFERS.map((o, i) => { const pv = PROVIDERS[o.prov]; return `
      <div class="offer ${i === 0 ? 'best' : ''}">
        <div class="grow"><div class="prov" style="color:${pv.color}">${pv.name}</div>
          <div class="oname">${o.opt}</div><div class="small">${o.feat}</div>${i === 0 ? '<span class="pill">Mejor precio</span>' : ''}</div>
        <div class="oright"><div class="price">${money(o.price)}</div><div class="small">por persona</div>
          <button class="btn sm" onclick="App.checkout('${id}',${i})">Elegir</button></div>
      </div>`; }).join('')}
    <div class="notice">Precios <b>de ejemplo</b>. En la versión real se consultan en vivo a GetYourGuide, Civitatis y Viator.</div>`);
}
function timeSlots(it) {
  const o = hm(it.open), c = Math.min(hm(it.close) - it.visit, 22 * 60), out = [];
  for (let m = Math.ceil(Math.max(o, 480) / 30) * 30; m <= c; m += 30) out.push(fmt(m));
  return out.length ? out : [fmt(Math.max(o, 540))];
}
function openCheckout(id, i) {
  const it = BY_ID[id], o = OFFERS[i], pv = PROVIDERS[o.prov], sg = suggestFor(id), slots = timeSlots(it);
  const defTime = sg.time && slots.includes(sg.time) ? sg.time : (slots.find(s => s >= '10:00') || slots[0]);
  CK = { id, o };
  const dayOpts = [...Array(S.trip.days).keys()].map(d => {
    const dt = tripDate(d), closed = isClosed(it, d);
    return `<option value="${iso(dt)}" ${d === sg.dayIdx && !closed ? 'selected' : ''} ${closed ? 'disabled' : ''}>Día ${d + 1} · ${fmtDay(dt)}${closed ? ' (cerrado)' : ''}</option>`;
  }).join('');
  openModal(`
    <div class="prov" style="color:${pv.color}">${pv.name}</div><h2>${esc(it.name)}</h2><div class="small" style="margin-bottom:14px">${o.opt} · ${o.feat}</div>
    <div class="row">
      <label class="field">Día<select id="ckDate">${dayOpts}</select></label>
      <label class="field">Hora<select id="ckTime" onchange="this.classList.remove('err')">${slots.map(s => `<option ${s === defTime ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
      <label class="field" style="max-width:110px">Personas<select id="ckQty" onchange="App.ckTotal()">${[1, 2, 3, 4, 5, 6].map(n => `<option ${n === 2 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    </div>
    <div class="row">
      <label class="field">Nombre y apellido<input id="ckName" autocomplete="name" placeholder="Como figura en el documento"></label>
      <label class="field">Email<input id="ckEmail" type="email" autocomplete="email" placeholder="para recibir la entrada"></label>
    </div>
    <div class="paybox">💳 <b>Pago simulado.</b> En la versión real acá va el pago de la plataforma elegida, sin salir de tu página.</div>
    <div class="total"><span>Total</span><b id="ckTotal"></b></div>
    <button class="btn block" onclick="App.buy()">Pagar y reservar (simulado)</button>`);
  ckTotal();
}
function ckTotal() { $('#ckTotal').textContent = money(CK.o.price * +$('#ckQty').value); }
function confirmBuy() {
  const date = $('#ckDate').value, time = $('#ckTime').value, qty = +$('#ckQty').value;
  const name = $('#ckName').value.trim(), email = $('#ckEmail').value.trim();
  if (!date) return toast('Elegí un día');
  if (!name) return toast('Completá el nombre');
  if (!/^\S+@\S+\.\S+$/.test(email)) return toast('Revisá el email');
  const pv = PROVIDERS[CK.o.prov], id = CK.id, d = dIdx(date);
  const ov = findOverlap(id, date, time, false);
  if (ov) {   // se queda en la compra, con el horario elegido marcado, para cambiarlo
    const sel = $('#ckTime'); sel.classList.add('err');
    warnOverlap(id, ov, () => { sel.focus(); });
    return;
  }
  const code = pv.code + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  S.tickets.push({ id: 't' + Date.now(), placeId: id, date, time, provider: pv.name, option: CK.o.opt, qty, price: +(CK.o.price * qty).toFixed(2), holder: name, email, code });
  let moved = '';
  if (d >= 0 && !daysOf(id).includes(d)) {
    const ds = daysOf(id);
    if (ds.length === 1) { removeAssign(id, ds[0]); moved = ` Lo pasamos del Día ${ds[0] + 1} al Día ${d + 1} para que coincida con tu entrada.`; }
    addAssign(id, d);
  }
  const asg = d >= 0 ? getAssign(id, d) : null;      // con entrada comprada se entra y la hora la marca la entrada
  if (asg) { delete asg.outside; delete asg.time; }
  if (d >= 0) UI.ticketDay = d;
  save();
  openModal(`<div class="done"><div class="big">✅</div><h2>¡Reserva confirmada!</h2>
    <p>${esc(BY_ID[id].name)}<br><b>${fmtDay(new Date(date + 'T12:00:00'))} a las ${time}</b> · ${qty} persona${qty > 1 ? 's' : ''}</p>
    <div class="code">Código ${code} <span>(simulado)</span></div>
    <p class="small">Quedó en tu calendario de entradas y el recorrido del día se acomodó a esa hora.${moved}</p>
    <div class="row"><button class="btn" onclick="App.tab('tickets');App.close()">Ver mis entradas</button><button class="btn line" onclick="App.close()">Seguir</button></div></div>`);
  refresh();
}
function openManual() {
  const opts = ITEMS.filter(i => !i.path).sort((a, b) => a.name.localeCompare(b.name, 'es')).map(p => `<option value="${p.id}">${p.name}</option>`).join('');
  openModal(`<h2>Cargar entrada a mano</h2>
    <label class="field">Lugar<select id="mPlace">${opts}</select></label>
    <div class="row"><label class="field">Fecha<input type="date" id="mDate" value="${iso(tripDate(UI.ticketDay))}"></label>
      <label class="field">Hora<input type="time" id="mTime" value="10:00" oninput="this.classList.remove('err')"></label></div>
    <div class="row"><label class="field">Plataforma<select id="mProv"><option>GetYourGuide</option><option>Civitatis</option><option>Viator</option><option>Web oficial</option><option>Otra</option></select></label>
      <label class="field">Personas<input type="number" id="mQty" value="1" min="1" max="20"></label></div>
    <button class="btn block" onclick="App.saveManual()">Guardar entrada</button>`);
}
function saveManual() {
  const placeId = $('#mPlace').value, date = $('#mDate').value, time = $('#mTime').value;
  if (!date || !time) return toast('Completá fecha y hora');
  const ov = findOverlap(placeId, date, time, false);
  if (ov) { const inp = $('#mTime'); inp.classList.add('err'); warnOverlap(placeId, ov, () => { inp.focus(); try { inp.showPicker && inp.showPicker(); } catch (e) { /* nada */ } }); return; }
  S.tickets.push({ id: 't' + Date.now(), placeId, date, time, provider: $('#mProv').value, option: '', qty: +$('#mQty').value || 1, price: 0 });
  const d = dIdx(date);
  if (d >= 0) { if (!daysOf(placeId).includes(d)) addAssign(placeId, d); UI.ticketDay = d; const a = getAssign(placeId, d); if (a) { delete a.outside; delete a.time; } }
  save(); closeModal(); refresh(); toast('Entrada guardada');
}

/* ---------------- acciones (usadas desde el HTML) ---------------- */
let toastT;
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms); }

// marca en la lista (explorar, caminatas y recorrido del día) el lugar que está marcado en el mapa
function syncRows() {
  document.querySelectorAll('.li[data-id]').forEach(e => e.classList.toggle('sel', e.dataset.id === UI.sel));
  document.querySelectorAll('.stop[data-root]').forEach(e => e.classList.toggle('sel', e.dataset.root === UI.sel));
}
function afterFilterChange() {
  const sel = UI.sel && BY_ID[UI.sel];
  if (sel && !sel.path && !daysOf(sel.id).length && !filterOn(sel, S.filters)) UI.sel = null;   // el lugar marcado quedó filtrado
  save(); renderFilters(); renderMap({ plans: PLANS }); requestRoutesForView();
  if (UI.tab === 'explore') renderExploreList(); else if (UI.tab === 'walks') renderWalks();
}
// panel de la izquierda: se puede ocultar para ver solo el mapa
function setCollapsed(v) {
  UI.collapsed = v;
  document.querySelector('.app').classList.toggle('collapsed', v);
  const b = $('#ptoggle');
  b.innerHTML = v ? `<span class="pt-d">▶</span><span class="pt-m">▴ Ver lista</span>` : `<span class="pt-d">◀</span><span class="pt-m">▾ Ocultar lista</span>`;
  b.title = v ? 'Mostrar el panel' : 'Ocultar el panel para ver solo el mapa';
  [60, 300, 600].forEach(ms => setTimeout(resizeMap, ms));   // el mapa se reacomoda cuando termina la animación
}

window.App = {
  tab(t) { UI.tab = t; renderBadges(); renderPanel(); $('#pbody').scrollTop = 0; },
  search(v) { UI.q = v; renderExploreList(); },
  filter(k) {
    S.filters[k] = !S.filters[k];
    afterFilterChange();
  },
  filterAll(on) { for (const f of FILTERS) S.filters[f.key] = on; afterFilterChange(); },
  filterMenu() { UI.filtersOpen = !UI.filtersOpen; renderFilters(); },
  togglePanel() { setCollapsed(!UI.collapsed); },
  seeMap() { setSheet('default'); },
  // lista ↔ mapa
  hover(id) {
    if (UI.hover === id) return;
    UI.hover = id;
    if (id && BY_ID[id] && BY_ID[id].path) requestRoute(ptsOf(BY_ID[id]));
    highlight();
  },
  select(id) {
    if (UI.walkFrom) { handleItemClick(id, true); return; }   // eligiendo el destino de una caminata propia
    const it = BY_ID[id]; if (!it) return;
    if (UI.sel === id) UI.sel = null;
    else { UI.sel = id; if (it.path) requestRoute(ptsOf(it)); showItem(it); }
    syncRows(); highlight();
  },
  clearSel() { if (UI.sel) { UI.sel = null; syncRows(); highlight(); } },
  ticket: openTicket,
  printTicket() { window.print(); },
  qrOpen() {   // solo el QR, a toda la pantalla
    const q = document.querySelector('.tkmodal .qr svg'); if (!q) return;
    $('#qrbig').innerHTML = q.outerHTML; $('#qrfull').classList.add('open');
  },
  qrClose() { $('#qrfull').classList.remove('open'); },
  view(v) { UI.view = v; if (typeof v === 'number') UI.ticketDay = v; refresh({ fit: true }); },
  open(id, fly) { handleItemClick(id, fly); },
  close() { closeModal(); },
  renderPop(id) { renderPopDays(id); },
  pickDay(id, d) {
    const days = daysOf(id);
    if (days.includes(d)) { removeAssign(id, d); save(); refresh(); if (BY_ID[id]) renderPopDays(id); else closeModal(); toast(`Quitado del Día ${d + 1}`); return; }
    if (days.length) { renderPopDays(id, { d }); return; }
    addAssign(id, d); afterAssignChange(id, d);
  },
  confirmDup(id, d, mode) {
    if (mode === 'move') S.assign = S.assign.filter(a => a.id !== id);
    addAssign(id, d); afterAssignChange(id, d);
  },
  unassignAll(id) {
    const it = BY_ID[id];
    if (it.custom) { deleteCustomWalk(id); save(); closeModal(); refresh(); toast('Caminata eliminada'); return; }
    S.assign = S.assign.filter(a => a.id !== id); save(); refresh(); renderPopDays(id); toast('Quitado de tu viaje');
  },
  // hora indicada y "solo por fuera"
  askTime(id, d) { UI.askTime = id ? { id, d } : null; if (OPEN_ID) renderPopDays(OPEN_ID); },
  saveTime(id, d) {
    const v = ($('#tm_' + d) || {}).value;
    if (!v) return toast('Elegí una hora');
    const a = getAssign(id, d); if (!a) return;
    const closedWhy = a.outside ? '' : entryBlock(BY_ID[id], d, v);
    if (closedWhy) {   // a esa hora está cerrado: no se guarda; se elige otra hora o se deja «solo por fuera»
      UI.askTime = { id, d, value: v, err: 'closed' };
      if (OPEN_ID) renderPopDays(OPEN_ID);
      const again = () => { const el = $('#tm_' + d); if (el) { el.focus(); try { el.showPicker && el.showPicker(); } catch (e) { /* algunos navegadores no abren el selector sin un clic */ } } };
      openDialog({ icon: '🔒', title: 'No se puede entrar a esa hora',
        text: `<b>${esc(BY_ID[id].name)}</b>: ${closedWhy}.<br><span class="small">No se guardó el cambio. Elegí otro horario, o dejalo como «Solo por fuera».</span>`,
        yes: 'Elegir otro horario', no: 'Solo por fuera', onYes: again, onDismiss: again,
        onNo: () => { const b = getAssign(id, d); if (!b) return; b.outside = true; UI.askTime = { id, d, value: v }; afterOptChange(id); App.saveTime(id, d); } });
      return;
    }
    const ov = findOverlap(id, iso(tripDate(d)), v, a.outside);
    if (ov) {   // no se guarda: vuelve al horario que se quiso poner, marcado, para elegir uno nuevo
      UI.askTime = { id, d, value: v, err: true };
      if (OPEN_ID) renderPopDays(OPEN_ID);
      warnOverlap(id, ov, () => { const el = $('#tm_' + d); if (el) { el.focus(); try { el.showPicker && el.showPicker(); } catch (e) { /* algunos navegadores no abren el selector sin un clic */ } } });
      return;
    }
    a.time = v; UI.askTime = null; afterOptChange(id); toast(`Día ${d + 1}: ${BY_ID[id].name} a las ${v}`);
  },
  // quitar un lugar de un día (con confirmación)
  askRemove(id, d) {
    const it = BY_ID[id]; if (!it) return;
    const tk = S.tickets.some(t => t.placeId === id && dIdx(t.date) === d);
    openDialog({ icon: '🗑️', title: 'Quitar del día', danger: true,
      text: `¿Estás seguro de que querés quitar <b>${esc(it.name)}</b> del <b>Día ${d + 1}</b>?${tk ? '<br><span class="small">Tu entrada comprada para ese día no se cancela: sigue en la pestaña Entradas.</span>' : ''}`,
      yes: 'Sí, quitar', no: 'No, volver',
      onYes: () => { const name = it.name; removeAssign(id, d); save(); refresh(); toast(`${name} quitado del Día ${d + 1}`); } });
  },
  dlg(ans) { closeDialog(ans); },
  clearTime(id, d) { const a = getAssign(id, d); if (a) delete a.time; afterOptChange(id); toast('Hora quitada: la app elige la mejor'); },
  setOutside(id, d, v) {
    const a = getAssign(id, d); if (!a) return;
    if (!v) {
      const why = entryBlock(BY_ID[id], d, a.time);
      if (why) {   // cerrado ese día o a esa hora: no se puede elegir «Entrar»
        openDialog({ icon: '🔒', title: 'No se puede entrar',
          text: `<b>${esc(BY_ID[id].name)}</b>: ${why}.<br><span class="small">${a.time ? 'Cambiá la hora para poder entrar, o dejalo solo por fuera.' : 'Elegí otro día para poder entrar, o dejalo solo por fuera.'}</span>`,
          yes: a.time ? 'Cambiar la hora' : 'Entendido', no: a.time ? 'Dejar solo por fuera' : '',
          onYes: a.time ? () => { const r = rootOf(BY_ID[id]); if (OPEN_ID !== r.id) openItem(r.id); App.askTime(id, d); } : null });
        return;
      }
      delete a.outside;
    } else a.outside = true;
    afterOptChange(id); toast(v ? `${BY_ID[id].name}: solo por fuera (~${OUTSIDE_MIN} min)` : `${BY_ID[id].name}: vas a entrar`);
  },
  walkFrom(id) { UI.walkFrom = id; UI.pickHotel = false; closeModal(); renderBanner(); toast('Ahora tocá en el mapa el lugar de destino'); },
  createWalk(from, to, d) {
    const cw = { id: 'cw-' + Date.now().toString(36), from, to };
    S.customWalks.push(cw); registerCustomWalk(cw); addAssign(cw.id, d);
    requestRoute([BY_ID[from], BY_ID[to]]);
    save(); closeModal(); refresh(); toast(`Caminata agregada al Día ${d + 1}`);
  },
  deleteWalk(id) { deleteCustomWalk(id); save(); closeModal(); refresh(); toast('Caminata eliminada'); },
  cancelModes() { UI.pickHotel = false; UI.walkFrom = null; renderBanner(); },
  legPref(key, mode) { if (mode) S.legPrefs[key] = mode; else delete S.legPrefs[key]; save(); refresh(); },
  setStart(v) { if (!v) return; S.trip.start = v; const n = fixClosed(); save(); refresh(); if (n) toast(`${n} lugar(es) cierran en esos días: pasaron a «Solo por fuera»`, 4200); },
  setDays(n) { S.trip.days = n; if (typeof UI.view === 'number' && UI.view >= n) UI.view = 'all'; save(); refresh({ fit: true }); },
  dropOutside() { S.assign = S.assign.filter(a => a.day < S.trip.days); save(); refresh(); },
  searchHotel() {
    const q = ($('#hq').value || '').trim();
    if (q.length < 3) return toast('Escribí la dirección o el nombre del hotel');
    $('#hres').innerHTML = '<div class="small">Buscando…</div>';
    geocode(q, city()).then(list => {
      HRES = list;
      $('#hres').innerHTML = list.length ? list.map((r, i) => `<button class="hopt" onclick="App.chooseHotel(${i})">📍 ${esc(r.label)}</button>`).join('')
        : `<div class="small">No encontré esa dirección. Probá con calle, número y "${esc(city().name)}".</div>`;
    }).catch(() => { $('#hres').innerHTML = '<div class="small">No se pudo buscar. Probá marcarlo con un clic en el mapa.</div>'; });
  },
  chooseHotel(i) {
    const r = HRES[i];
    S.trip.hotel = { lat: r.lat, lng: r.lng, label: r.label.split(',').slice(0, 3).join(',') };
    UI.hotelEditing = false; save(); refresh({ fit: true }); toast('Alojamiento guardado');
  },
  hotelEdit() { UI.hotelEditing = true; renderPanel(); },
  pickHotel() { UI.pickHotel = true; UI.walkFrom = null; renderBanner(); toast('Hacé clic en el mapa'); },
  clearHotel() { S.trip.hotel = null; UI.hotelEditing = false; save(); refresh(); },
  wizard: openWizard,
  mustToggle() { WZ.open = !WZ.open; renderMust(); },
  mustCat(c) { WZ.cat = c; renderMust(); },
  mustPick(id) { if (WZ.must.has(id)) WZ.must.delete(id); else WZ.must.add(id); renderMust(); },
  mustAll(c, on) { for (const it of mustList(c)) { if (on) WZ.must.add(it.id); else WZ.must.delete(it.id); } renderMust(); },
  mustClear() { WZ.must.clear(); renderMust(); },
  runWizard,
  // preferencias, ajustes y ciudad
  settings: openSettings,
  fitInput,
  savePrefs() {
    const p = readPrefsForm(), ctx = UI.prefsCtx || {};
    if (ctx.mode === 'first') {
      S.prefs = p; S.onboarded = true; applyInterestFilters(p); UI.tab = 'trip';
      applyCity(S.trip.city);
      save(); closeModal(true); goToCity(); refresh();
      toast('¡Listo! Marcá lugares en el mapa o probá ✨ Automático.', 3800);
    } else if (ctx.isNew) finishNewTrip(ctx.city, p);
    else {
      S.cityPrefs[ctx.city] = p; applyInterestFilters(p);
      save(); closeModal(true); refresh(); toast(`Preferencias guardadas para ${getCity(ctx.city).name}`);
    }
  },
  saveSettings() {
    S.prefs = readPrefsForm();
    if (!S.cityPrefs[S.trip.city]) applyInterestFilters(S.prefs);
    save(); closeModal(true); refresh(); toast('Ajustes guardados');
  },
  editTripPrefs() { openPrefs({ mode: 'city', city: S.trip.city, isNew: false }); },
  useGeneral() { delete S.cityPrefs[S.trip.city]; applyInterestFilters(S.prefs); save(); refresh(); toast('Usando tus preferencias generales'); },
  newTrip() { openCityPicker(false); },
  pickCity(id) {
    if (!getCity(id).ready) return;
    if (!S.onboarded) { S.trip.city = id; openPrefs({ mode: 'first', city: id }); return; }
    openCityChoice(id);
  },
  cityChoice(id, mode) {
    if (mode === 'general') finishNewTrip(id, null);
    else openPrefs({ mode: 'city', city: id, isNew: true });
  },
  reset() {
    S.customWalks.forEach(c => unregisterCustomWalk(c.id));
    resetState(); applyCity(S.trip.city); UI.view = 'all'; UI.ticketDay = 0; UI.tab = 'explore'; UI.sel = null; UI.hover = null;
    closeModal(true); refresh({ fit: true }); openCityPicker(true);
  },
  compare: openCompare,
  checkout: openCheckout,
  ckTotal,
  buy: confirmBuy,
  manual: openManual,
  saveManual,
  ticketDay(d) { UI.ticketDay = d; renderPanel(); },
  delTicket(id) { S.tickets = S.tickets.filter(t => t.id !== id); save(); refresh(); toast('Entrada eliminada'); },
};

function handleItemClick(id, fly) {
  if (BY_ID[id] && BY_ID[id].virtual) id = rootOf(BY_ID[id]).id;
  if (UI.walkFrom) {
    const it = BY_ID[id];
    if (id === UI.walkFrom || it.path || it.custom || it.cat === 'excursion') { toast('Elegí otro lugar de la ciudad como destino'); return; }
    const from = UI.walkFrom; UI.walkFrom = null; renderBanner();
    openNewWalk(from, id);
    return;
  }
  openItem(id, fly);
}

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if ($('#qrfull').classList.contains('open')) { App.qrClose(); return; }
  if (dialogOpen()) { closeDialog(null); return; }
  if ($('#modal').classList.contains('open')) closeModal();
  else if (UI.filtersOpen) { UI.filtersOpen = false; renderFilters(); }
  else App.clearSel();
  App.cancelModes();
});
document.addEventListener('click', e => {
  if (UI.filtersOpen && !e.composedPath().some(el => el.id === 'filters')) { UI.filtersOpen = false; renderFilters(); }   // (composedPath: el menú se redibuja al marcar y el clic ya no 'está' dentro)
});

/* ---------------- celular: manija para subir o bajar el mapa ---------------- */
// Una línea entre el mapa y el panel. Arrastrándola hacia arriba el mapa se achica hasta quedar solo el texto
// (aparece «Ver mapa»); hacia abajo queda solo el mapa y la manija sigue visible abajo para volver a levantarla.
// Modos: 'default' (55 % de alto, como siempre), 'text' (sin mapa), 'map' (solo mapa), 'manual' (la altura que dejó el usuario).
const GRAB_H = 32, DEFAULT_RATIO = 0.55;
const SHEET = { mode: 'default', ratio: DEFAULT_RATIO };
const isMobile = () => window.matchMedia('(max-width: 900px)').matches;
const appH = () => document.querySelector('.app').clientHeight || window.innerHeight;
const mapPx = () => document.querySelector('.mapwrap').getBoundingClientRect().height;
let sheetRaf = 0;
function applySheet(px) {
  const app = document.querySelector('.app'), H = appH();
  if (px == null) px = SHEET.mode === 'text' ? 0 : SHEET.mode === 'map' ? H - GRAB_H : H * (SHEET.mode === 'default' ? DEFAULT_RATIO : SHEET.ratio);
  px = Math.max(0, Math.min(H - GRAB_H, Math.round(px)));
  app.style.setProperty('--mapH', px + 'px');
  app.classList.toggle('s-text', px === 0);
  app.classList.toggle('s-map', px >= H - GRAB_H);
  app.classList.toggle('s-small', px < 170);
  app.classList.toggle('s-tiny', px < 90);
  cancelAnimationFrame(sheetRaf); sheetRaf = requestAnimationFrame(resizeMap);
}
function setSheet(mode, ratio) {
  SHEET.mode = mode; if (ratio != null) SHEET.ratio = ratio;
  applySheet();
  [80, 300, 600].forEach(ms => setTimeout(resizeMap, ms));   // el mapa se reacomoda cuando termina la animación
}
(function initGrab() {
  const g = $('#grab'), app = document.querySelector('.app');
  let d = null;
  const release = () => { g.classList.remove('on'); app.classList.remove('dragging'); };
  g.addEventListener('pointerdown', e => {
    if (!isMobile() || e.button) return;
    try { g.setPointerCapture(e.pointerId); } catch (_) {}
    d = { y0: e.clientY, h0: mapPx(), from: SHEET.mode, moved: false, done: false };
    g.classList.add('on'); app.classList.add('dragging');
  });
  g.addEventListener('pointermove', e => {
    if (!d || d.done) return;
    const dy = e.clientY - d.y0;
    if (Math.abs(dy) > 5) d.moved = true;
    if (!d.moved) return;
    if (d.from === 'map' && dy < 0) { d.done = true; release(); setSheet('default'); return; }   // desde «solo mapa»: al levantarla vuelve a la altura de siempre
    SHEET.mode = 'manual'; SHEET.ratio = Math.max(0, Math.min(1, (d.h0 + dy) / appH()));
    applySheet(d.h0 + dy);
  });
  const up = () => {
    if (!d) return;
    const x = d; d = null; release();
    if (x.done) return;
    if (!x.moved) { if (x.from === 'map' || x.from === 'text') setSheet('default'); return; }   // un toque en la manija: de vuelta a la altura de siempre
    const H = appH(), px = mapPx(), min = Math.max(70, H * 0.1);
    if (px < min) setSheet('text');                         // casi sin mapa → solo texto
    else if (H - GRAB_H - px < min) setSheet('map');        // casi sin lista → solo mapa
    else setSheet('manual', px / H);
  };
  g.addEventListener('pointerup', up);
  g.addEventListener('pointercancel', up);
  window.addEventListener('resize', () => applySheet());
  applySheet();
})();

/* ---------------- inicio ---------------- */
initMap($('#map'), {
  openItem: id => handleItemClick(id, false),
  onMapClick(p) {
    if (!UI.pickHotel) { App.clearSel(); return; }   // un clic en el mapa vacío desmarca el lugar marcado
    S.trip.hotel = { lat: p.lat, lng: p.lng, label: 'Ubicación marcada en el mapa' };
    UI.pickHotel = false; UI.hotelEditing = false; save(); refresh(); toast('Alojamiento marcado');
  },
  onHotelMoved(p) { S.trip.hotel = { ...S.trip.hotel, lat: p.lat, lng: p.lng }; save(); refresh(); toast('Ubicación del alojamiento ajustada'); },
});
window.addEventListener('resize', resizeMap);
setCollapsed(false);
if (fixClosed()) save();   // lo guardado antes que ahora está cerrado a esa hora/día pasa a «Solo por fuera»
UI.tab = S.assign.length ? 'trip' : 'explore';
refresh({ fit: S.assign.length > 0 });
if (!S.onboarded) openCityPicker(true);   // ni bien se entra: ¿qué ciudad vas a visitar?
