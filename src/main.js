import { ic } from './lib/icons.js';
import { APP_VERSION } from './version.js';
import './style.css';
import { ITEMS, BY_ID, CATS, FILTERS, CLOSED_TXT, dayColor, filterOn, isShortWalk, registerCustomWalk, unregisterCustomWalk, setCityData, cityItems, verRepetidos, registerMyPlace, unregisterMyPlace, isLoaded, loadedIds, cityTransport } from './data/index.js';
import { prepareState, stateCities, unknownPlaceIds, arranque, warmCities } from './data/cargar.js';
import { restoreTrip, planBackup, verifyBackup } from './lib/backup.js';
import { buildBackupZip, readBackupZip } from './lib/backupzip.js';
import { fichaOf, cityHas, BOOK_TXT, ACC_TXT, revTxt, hostOf } from './data/fichas.js';
import { DURS, emptyX, anyX, passX, cleanName, cleanNote } from './lib/explore.js';
import { canExterior, autoOutside } from './lib/exterior.js';
import { priceBadge, priceKind } from './lib/price.js';
import { hoursState, hoursSuffix, datosLine } from './lib/estado.js';
import { CITIES, getCity, destinoDeExcursion } from './data/cities.js';
import { PROVIDERS, offersFor } from './data/providers.js';
import { S, UI, save, tx, begin, commit, storedTrips, isUnsaved, onSaveState, resetState, freshTrip, freshState, activeTripId, tripEntries, tripState, openTrip, addTrip, importTrip, renameTrip, duplicateTrip, removeTrip, nextAfterRemove, onSaveFail, isRealTrip, BUDGET_MAX } from './lib/state.js';
import { INTEREST_CATS, INTEREST_LABEL, INTEREST_ICON, SCALE, level, defaultPrefs, PRIO_TXT, PRIO_HINT, PRIO_AYUDA, PACE_TXT, PACE_ICON, MOVE_TXT, MOVE_HINT, MOVE_ICON, moveMode, walkLevel, profileFor, perDayFrom, perDayOther, walkHint, fitnessText } from './lib/prefs.js';
import { makeCtx, planDay, simulate, quickRouteKm, OUTSIDE_MIN, WALK_SPEED, taxiMinutes } from './lib/optimizer.js';
import { precioTaxi, textoRango, lineasDeTaxi, hayTaxi, origenPrecio, ciudadesDeReferencia } from './lib/taxi.js';
import { hayAuto, usaAuto, avisoAuto, avisoSinAuto, medioDelDia, NOTA_PRESUPUESTO_AUTO } from './lib/auto.js';
import { evalAll, problemsOf, problemText, moveTargets, fitsOn, repairDays, dupIds, dedupeDay, separaSubida, closedOnDay } from './lib/dayfit.js';
import { atras, hayBorrador, resumenBorrador, podar } from './lib/recorrido.js';
import { fmtRangeLong, tripSpan, tripGaps, citiesTitle, buildJourneys, syncTrip, journeys, jour, tripDate, dIdx, jNum, jCity, legOf, hotelOf, isMulti, daysOfCity, curLeg, curHotel, legConflict, editLegs, legLen, addDaysIso, daysBetween, isoOf, newLegId, legColor, OUT_DAY, cutOf, setCut, calendarRef, canGoBack, cityHasStops, onlyTripOn } from './lib/trip.js';
import { autoPlanSteps, finSinLimite } from './lib/autoplan.js';
import { tandasDeArmado, tomadoPorOtras } from './lib/estadias.js';
import { cleanPause, pauseOptions, pauseLabel, pauseMin, keepPause, PAUSE_NAME_MAX } from './lib/pausas.js';
import { dayGaps, pauseTrial, dayPauses, jointLost, lostShort, lostLong, groupPause, takePauses, repairWithPauses, pauseKey } from './lib/pausadia.js';
import { paseosFueraDelArmado } from './lib/traza.js';
import { paseoDePueblo } from './lib/pueblos.js';
import { alPasoVigentes } from './lib/alpaso.js';
import { tipicosDe } from './lib/zonas.js';
import { usadosDe, enDiasDe, loQueSeVisita, conSusNombres, entraSolo, porOtroNombre, textoIncluye, textoIncluidoEn, mismaVisita } from './lib/repetidos.js';
import { obligatoriasDe, cierreDe, arribaDe, finalDe, grupoDe, lugaresDe, esFueraDelArmado, mismoNivel, sigueArriba } from './lib/subidas.js';
import { partesDeSubida, subidasDelDia, avisoSubida, textoCierre, notaDeLugar, notaDelAsistente, notaGratis, notaDeProxima } from './lib/subidasvista.js';
import { ceil15, START_MIN, START_DEFAULT, FROM_MAX, INICIO_RECOMENDADO, finRecomendado, topeAlTocar, trasladoAlTocar, finDelDia, sinTiempo } from './lib/wizhours.js';
import { horarioRecomendado, horarioInicial, cleanHours, dayHours, dayDefault, slotError, slotLabel, hoursToSave, forgetLimit, forgetStart, capPerPerson, capTotal, rescaleCap } from './lib/wizmodel.js';
import { tzOf } from './lib/tz.js';
import { timeSlots, suggestTime, placeTicket, ticketChecks, ticketsInTrip, ticketsLeftOut } from './lib/entradas.js';
import { active as activeTransfers, pairs, recOf, setTransfer, arrDates, arrDateOf, autoArrDate, sharedDay, hasData as hasTrData, errorOf, statusOf, windowOf, clashOn, skippedDays, missingFor, KINDS, kindOf, bufOf, lineOf, pairByKey, durOf, skipNote, orderTxt, tzDiffer } from './lib/transfers.js';
import { requestRoute, setOnUpdate, routeInfo, routeStatus, retryIn, forgetFail, routesReady, clearRoutes, flushRoutes, diagnostics } from './lib/routing.js';
import { geocode, cleanPlace, kmBetween, searchStatus, FAR_KM } from './lib/search.js';
import { diagText } from './lib/diag.js';
import { hm, fmt, fmtDur, money, setCurrency, km, iso, fmtDay, norm, coincide, esc, escBr, distKm, clampQty, MAX_QTY } from './lib/utils.js';
import { searchPlaces, flagSvg, countryEntries, countLabel, featuredCountries, alphaCountries, pickTitle, searchCitiesAll } from './lib/countries.js';
import { loadPhotos, setPhotoCity, loadThumbs, thumbOf, cityPhotoOf, loadCityPhoto, loadCityThumbs, cityThumbOf } from './lib/photos.js';
import { initMap, renderMap, focusItem, showItem, highlight, resizeMap, goToCity, setMe, flyMe, mapProblem, walkLine, drawnLines, drawnStations, goToStation, stationIcon, cerrarEstacion } from './map.js';
import { GRUPOS_TR, gruposDe, iconoDeTramo } from './lib/estaciones.js';
import { rutaDeTramo, rutasDelDia } from './lib/lineas.js';
import { htmlRuta, chipDeRuta, iconoDeRuta, NOTA_LINEAS } from './lib/lineasvista.js';
import { putFile, getFile, urlOf, delFiles, allKeys, forgetUrls, fileAgeMs, kindOfFile, sizeTxt, MAX_MB } from './lib/attach.js';
import { buildIcs, saveIcs } from './lib/ics.js';
import { B_CATS, B_STATUS, B_CURS, DISPLAY, SYM as CUR_SYM, NOTICE, catOf, isoOfSym, getDisplayCur, setDisplayCur, getRates, refreshRates, convert, lines as budgetLines, summarize, fmtMoney, fmtExact, fxNow, refOfK, expenseDay, upgradeBudget, unknownPrices, placesNeedingTicket, ticketCur } from './lib/budget.js';
import { fmtLocal, tokenOf, TOKENS } from './data/monedas.js';
import { buildPdf } from './lib/pdf.js';
import { desgloseDia, totalDia, fmtTotal, fmtRenglon, resumenViaje, visto, porTopeDeTramo } from './lib/caminata.js';
import { walkFixes, applyWalkFix } from './lib/exceso.js';
import { HASH, cleanTripCore, publicCore, MAX_BACKUP, decodeLink, modelToText, modelToBlocks, fileSafe, parseBackup, missingParts, makeLink, shareStops } from './lib/share.js';
import { MAX_ZIP } from './lib/zip.js';
import { initOffline, offlineSupported, offlineInfo, refreshOffline, resetOffline, clearViewed, onNetChange, mb } from './lib/offline.js';
import { geoStatus, getMe, isFake, onGeo, setFake, startGeo, stopGeo } from './lib/geo.js';
import { nowInfo, nowIn, startSim, setSimMin, stopSim, markOf, setMark, lastOf, setLast, dayEnded, setEnded, orderOf, etaOf, setPlan, todayJourneys, untilText, upcoming, live, realView } from './lib/live.js';
import { auth } from './lib/auth.js';
import { createAuthUI, initialOf } from './authui.js';

const $ = s => document.querySelector(s);
// Todo lo que depende de la ciudad (lugares, caminatas, moneda, fotos) se carga acá.
// Se llama al iniciar, al elegir otra ciudad y al empezar un viaje nuevo.
let EXCURSIONS = [], WALKS = [];
// Lugares propios (v37): se suman a su ciudad al abrir el viaje y se sacan al cambiar de viaje
const regMine = () => (S.myPlaces || []).forEach(registerMyPlace);
const unregMine = list => (list || []).forEach(p => unregisterMyPlace(p.id));
// v58.69 · Lugares repetidos (lib/repetidos.js): de los que son la misma visita se ofrece uno solo, pero un viaje que ya usaba otro lo sigue viendo.
// Mientras se arma un itinerario manda lo que queda fijo y lo elegido en el asistente (ARMANDO, ver buildWizard).
// EN_USO: lo que el viaje usó desde que se cargó la ciudad; algo que se acaba de sacar de un día no desaparece de golpe (se puede volver a poner).
let ARMANDO = null, EN_USO = new Set();
function verLosDelViaje(sumar = false) {
  if (ARMANDO) { verRepetidos(ARMANDO.usados, ARMANDO.fijos, true); return; }
  const usa = usadosDe(S);
  EN_USO = sumar ? new Set([...EN_USO, ...usa]) : usa;
  verRepetidos(EN_USO, enDiasDe(S, t => dIdx(t.date, t.placeId) >= 0));
}
function applyCity(id) {
  const c = getCity(id);
  verLosDelViaje();
  setCityData(c.id);
  setCurrency(c.cur || '€');
  setPhotoCity(c.wikiWord || c.name);
  EXCURSIONS = ITEMS.filter(i => i.cat === 'excursion');
  WALKS = ITEMS.filter(i => i.cat === 'paseo');
  S.customWalks.forEach(registerCustomWalk);
  regMine();
}
syncTrip();
applyCity(S.trip.city);
/* ---------------- v58.8: las ciudades se bajan cuando un viaje las usa ---------------- */
// Antes de abrir, empezar, restaurar o mostrar un viaje se espera a las ciudades que hacen falta. Si alguna no baja se avisa (con «Reintentar») y no se toca nada.
// opts.orphans: ver prepareState · opts.retry: qué hacer al tocar «Reintentar» · opts.quiet: no mostrar el aviso (lo muestra quien llama) · opts.extra: texto que se suma al aviso
async function needCities(st, opts = {}) {
  const hace = [...new Set([].concat(st).flatMap(x => stateCities(x)))].filter(id => !isLoaded(id));
  let shown = false;
  const slow = hace.length ? setTimeout(() => { shown = true; toast(`Bajando los datos de ${joinNames(hace.map(cityName))}…`, 30000); }, 700) : null;   // solo si tarda
  const r = await prepareState(st, { orphans: !!opts.orphans });
  if (slow) clearTimeout(slow);
  if (shown) toast('', 1);
  if (!r.ok && !opts.quiet) cityFail(r.failed, opts.retry, opts.extra);
  return r;
}
function cityFail(failed, retry, extra = '') {
  const nm = joinNames([...new Set(failed.map(cityName))]);
  openDialog({ icon: ic('wifi-off', 26), title: `No pude bajar los datos de ${esc(nm)}`,
    text: `Parece que no hay conexión, o es muy lenta. Tus viajes y todo lo que guardaste están a salvo: no se borró ni se cambió nada.${extra} Probá de nuevo cuando tengas internet.`,
    yes: retry ? 'Reintentar' : 'Entendido', no: retry ? 'Ahora no' : '', onYes: retry || null });
}
// Un viaje guardado que menciona una ciudad que esta versión no tiene (por ejemplo, de una versión más nueva): no se toca nada y se avisa
function unknownNotice() {
  openDialog({ icon: ic('info', 26), title: 'Una ciudad de tu viaje no está en esta versión', text: 'Tu viaje sigue guardado tal cual. Esta versión de Belanco no tiene los datos de una de sus ciudades, así que el mapa muestra París en su lugar.', yes: 'Entendido' });
}
// El viaje abierto tiene una ciudad que no bajó (falló al abrir): reintenta y, si baja, vuelve a armar la pantalla
async function reloadCities() {
  const r = await needCities(S, { retry: reloadCities });
  if (!r.ok) return false;
  applyCity(S.trip.city); applyInterestFilters(prof()); refresh({ fit: S.assign.length > 0 });
  return true;
}
// Lugares sueltos de un viaje (visitas «fuera de las fechas», entradas…) que son de una ciudad que el viaje ya no tiene: se bajan después de abrir, sin hacer esperar
function completeOrphans() {
  if (!unknownPlaceIds(S).length) return;
  const antes = loadedIds().length;
  prepareState(S, { orphans: true }).then(() => { if (loadedIds().length > antes) refresh(); }).catch(() => {});
}
// Cambiar la ciudad que muestra el mapa (un viaje puede tener varias)
function switchCity(id) {
  if (S.trip.city === id) return false;
  if (!isLoaded(id)) { needCities({ trip: { legs: [{ city: id }] } }).then(r => { if (r.ok && switchCity(id)) { save(); goToCity(); refresh({ fit: true }); } }); return false; }   // v58.8
  S.trip.city = id; applyCity(id); UI.sel = null; UI.hover = null; UI.q = '';
  if (typeof UI.view === 'number' && jCity(UI.view) !== id) UI.view = 'all';
  applyInterestFilters(prof());
  return true;
}

/* ---------------- helpers del viaje ---------------- */
const prof = () => profileFor(S);                       // preferencias que valen para este viaje
// ¿Todavía no hay viaje? La app se puede usar igual (para mirarla y explorar las ciudades): el viaje de ejemplo con el que arranca no cuenta
const noTrip = () => !S.onboarded;
// Los viajes de verdad (el de ejemplo con el que arranca la app no cuenta)
const realTrips = () => tripEntries().filter(e => isRealTrip(tripState(e.id)));
const noTripCard = (icon, title, text) => `<div class="emptycard"><span class="emptyic">${ic(icon, 28)}</span><h3>${title}</h3><p>${text}</p><button class="btn" onclick="App.planTrip()">${ic('map-pin', 16)} Planificar mi viaje</button></div>`;
// Para lo que necesita un viaje (reservar, marcar días, paseos a pie): avisa y ofrece armarlo
function askTrip(what) {
  openModal(`<h2>Primero armá tu viaje</h2><p class="small">${what}</p>
    <div class="stack" style="margin-top:12px"><button class="btn block" onclick="App.planTrip()">${ic('map-pin', 16)} Planificar mi viaje</button><button class="btn block line" onclick="App.close()">Ahora no</button></div>`, 'pop');
}
// Empezar un viaje desde cero (primera pantalla: bienvenida y ciudad).
// modo: true = «Planificación inteligente» sin viaje todavía (al terminar de elegir ciudad y fechas pide las preferencias y arma el itinerario);
// sin modo = «Crear viaje»: al terminar la app vuelve a Inicio, donde se elige cómo planificar (v58.15: se sacó el modo 'manual', que saltaba al mapa)
// v58.70: en el celular, si quedó un viaje a medio armar se sigue con ese (antes empezaba de cero y se perdía lo elegido); «Empezar de nuevo» lo descarta (planNuevo)
function planTrip(modo) {
  closeModal(true); entrarAInicio();
  const b = borrador();
  if (b) { if (modo === true) b.wizard = true; ntSeguir(); return; }
  NT = null; openCityPicker(!S.onboarded, 'new'); if (NT && modo === true) NT.wizard = true;
}
const HINT_MANUAL = 'Tocá un lugar del mapa y elegí el día en que vas a ir.';
const city = () => getCity(S.trip.city);
const dlab = d => 'Día ' + jNum(d);
const cityName = id => getCity(id).name;
// "Día 6 · Londres" cuando el viaje tiene más de una ciudad
const dlabC = d => dlab(d) + (isMulti() ? ' · ' + cityName(jCity(d)) : '');
const infoCard = (icon, title, text, small = '') => `<div class="infocard"><span class="infoic">${ic(icon, 20)}</span><div><b>${title}</b><p>${text}</p>${small ? `<small>${small}</small>` : ''}</div></div>`;
const dayTitle = d => { const t = tripDate(d).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' }); return t.charAt(0).toUpperCase() + t.slice(1); };
const fmtRange = l => { const a = new Date(l.start + 'T12:00:00'), b = new Date(l.end + 'T12:00:00');
  const m = x => x.toLocaleDateString('es', { month: 'short' }).replace('.', '');
  return a.getMonth() === b.getMonth() ? `${a.getDate()}–${b.getDate()} ${m(b)}` : `${a.getDate()} ${m(a)} – ${b.getDate()} ${m(b)}`; };
const daysOf = id => [...new Set(S.assign.filter(a => a.id === id && a.day < S.trip.days).map(a => a.day))].sort((a, b) => a - b);
const idsForDay = d => [...new Set(S.assign.filter(a => a.day === d && BY_ID[a.id]).map(a => a.id))];
const getAssign = (id, d) => S.assign.find(a => a.id === id && a.day === d);
const isClosed = (it, d) => { const dt = tripDate(d); return it.closed.includes(dt.getDay()) || !!(it.months && !it.months.includes(dt.getMonth() + 1)); };
const sinSubidaEl = (it, d) => cierreDe(it, iso(tripDate(d))) != null;   // v58.61: ¿la subida de este lugar no funciona ese día? (lib/subidas.js)
const dayShort = d => tripDate(d).toLocaleDateString('es', { weekday: 'short', day: 'numeric' });
const uid = () => 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const ptsOf = it => it.path.map(([lat, lng]) => ({ lat, lng }));
// v58.21 · Todo pedido de la ruta de un paseo pasa por acá. Un paseo generado trae su recorrido guardado (traza): no se pide nada, ni entero ni en tramos
// (los tramos y la versión invertida que arma el motor heredan la traza). Los paseos de antes y los propios siguen pidiendo su ruta como siempre.
const pedirRutaPaseo = it => { if (it && it.path && !it.traza) requestRoute(ptsOf(it)); };
const hasEntry = it => it.cat === 'monumento' || it.cat === 'museo';   // tiene interior y horario: se puede «entrar»
const canOutside = it => canExterior(it);                              // se ofrece como visita exterior: UNA sola regla, la misma del planificador (exterior.js)
// «Entrar» solo se puede elegir si el lugar está abierto ese día y a la hora indicada.
// Devuelve el motivo si está cerrado, o '' si se puede entrar.
function entryBlock(it, d, time) {
  if (!it || !hasEntry(it)) return '';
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
// Lo que no se puede entrar (cerrado ese día o a la hora indicada) pasa a «Visita exterior» SOLO si su exterior se ve de verdad (exterior.js): un museo, una visita
// imprescindible o un lugar con entrada comprada (de cualquier fecha) se quedan como están, con su aviso de cerrado.
function fixClosed() {
  let n = 0;
  const must = (S.autoPrefs && S.autoPrefs.must) || [];
  S.assign.forEach(a => {
    const it = BY_ID[a.id];
    if (!it || a.outside || !hasEntry(it) || !autoOutside(it, { must, tickets: S.tickets })) return;
    if (entryBlock(it, a.day, a.time)) { a.outside = true; n++; }
  });
  return n;
}
// «Hasta las…» guardado de una jornada (minutos) o null
const limitOf = k => { const r = refOfK(k); const v = r && S.limits ? S.limits[r.ref] : null; return Number.isInteger(v) ? v : null; };
const startOf = k => { const r = refOfK(k); const v = r && S.starts ? S.starts[r.ref] : null; return Number.isInteger(v) ? v : null; };   // «Desde las» guardado (solo antes de las 09:30)
const walkTag = it => `Paseo a pie ${isShortWalk(it) ? 'corto' : 'largo'}`;
// una caminata larga se parte en "tramos" cuando se visitan lugares en su camino: cada tramo apunta a la caminata de verdad
const rootOf = it => BY_ID[it.parent] || it;
const isCont = it => !!(it.virtual && !it.first);                      // tramo que continúa una caminata (no cuenta como parada nueva)
const nStops = order => order.filter(id => !isCont(BY_ID[id])).length;
// v58.50 · Caminatas 1: el «A pie» de un día es traslados a pie + paseos a pie + 200 m por lugar visitado (y, desde la v58.58, lo que se camina hasta las
// estaciones de los tramos en transporte con línea; la cuenta está en src/lib/caminata.js y solo lee
// lo que devuelve simulate()). Una caminata propia todavía sin ruta real mide la línea recta por 1,3: es una estimación y el desglose lo dice.
const walkRouted = it => { const w = rootOf(it), A = BY_ID[w.from], B = BY_ID[w.to]; return !!(A && B && routeInfo([A, B]).km != null); };
const walkOf = sim => desgloseDia(sim, { rutaReal: walkRouted });
const walkTxt = sim => fmtTotal(totalDia(walkOf(sim))).replace(' ', '\u00a0');   // «≈» no se separa de su número cuando el renglón se parte (resumen de días, lista del mapa)
// la caminata de todo el viaje (todas las ciudades): total, promedio de los días con visitas y día más caminado
const tripWalk = () => resumenViaje(PLANS.map(p => ({ d: p.d, fecha: (jour(p.d) || {}).date || p.d, total: p.order.length ? totalDia(walkOf(p.sim)) : 0, paradas: nStops(p.order) })));

// Miniaturas de las listas: foto de Wikimedia si hay; si no, el ícono de la categoría; las caminatas llevan una silueta quieta
const WALKER_STILL = `<svg class="walkerstill" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="27" cy="8" r="3.8" fill="currentColor" stroke="none"/><path d="M26 14 L23 27"/><path d="M26 16 L19 23 L17 29"/><path d="M26 16 L32 22 L37 20"/><path d="M23 27 L30 35 L30 43"/><path d="M23 27 L18 36 L11 40"/></svg>`;
let THNEED = [];     // lugares que se dibujaron sin saber todavía su foto
function thumbTile(it) {
  const r = rootOf(it);
  if (r.cat === 'paseo') return `<span class="th walk">${WALKER_STILL}</span>`;
  const u = thumbOf(r.id);
  if (u === undefined && r.wiki) THNEED.push(r);
  const icon = CATS[r.cat] ? CATS[r.cat].icon : '';
  return u ? `<span class="th has">${icon}<img src="${esc(u)}" alt="" loading="lazy" decoding="async" onerror="this.parentNode.classList.remove('has');this.remove()"></span>` : `<span class="th">${icon}</span>`;
}
// Pide las fotos que faltan (una consulta por tanda) y, si llegó alguna, vuelve a dibujar la pantalla que las muestra:
// la lista de Mi viaje o la de Entradas (se mira en qué pantalla está la persona cuando llega la respuesta, no cuando se pidió)
function flushThumbs() {
  const need = THNEED; THNEED = [];
  if (!need.length) return;
  loadThumbs(need).then(changed => {
    if (!changed) return;
    if (UI.tab === 'trip') renderTimeline();
    else if (UI.tab === 'tickets') renderTickets();
  });
}
// El lugar que representa a un día: el primero que no sea comida, tienda ni caminata (y que tenga foto, si se sabe)
function dayRep(p) {
  const c = p.order.map(id => BY_ID[id]).filter(it => it && !it.virtual && !['paseo', 'restaurante', 'tienda'].includes(it.cat));
  c.forEach(it => { if (it.wiki && thumbOf(it.id) === undefined) THNEED.push(it); });
  return c.find(it => it.wiki && thumbOf(it.id) !== '') || c[0] || BY_ID[p.order[0]];
}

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
  for (const c of ['monumento', 'museo', 'parque']) S.filters[c] = p.interests[c] > 0;   // 0 = no me interesa. Compras, restaurantes y caminatas no dependen de esto
}

let PLANS = [];
function computePlans() {
  PLANS = evalAll();   // (lib/dayfit.js) el orden y la simulación de cada día; un día de cambio de ciudad empieza cuando termina el de la ciudad anterior
}
// El mapa muestra una ciudad por vez: los días de esa ciudad
const mapPlans = () => PLANS.filter(p => jCity(p.d) === S.trip.city);
// v58.55: ¿algún tramo en transporte de lo que se ve en el mapa tiene su línea? (sus estaciones quedan a la vista aunque «Estaciones» esté apagado)
const hayEstDelViaje = () => UI.view !== 'none' && mapPlans().some(p => (typeof UI.view !== 'number' || p.d === UI.view) && p.sim && rutasDelDia(p.sim, S.trip.city, prof()).usadas.length > 0);
// Filtro por ciudad (Mi viaje y barra de días): con una ciudad elegida se ve solo lo de esa ciudad
const cityFilterOn = () => isMulti() && UI.cityFilter && S.trip.legs.some(l => l.city === UI.cityFilter);
const listPlans = () => cityFilterOn() ? PLANS.filter(p => jCity(p.d) === UI.cityFilter) : PLANS;
function cityFilterHtml() {
  if (!isMulti()) return '';
  const cs = [...new Set(S.trip.legs.map(l => l.city))], on = cityFilterOn() ? UI.cityFilter : null;
  return `<div class="cfilters">${cs.map(c => on === c
    ? `<button class="cfchip on" onclick="App.cityFilter(null)" title="Quitar el filtro">${esc(cityName(c))}<i aria-label="Quitar filtro">×</i></button>`
    : `<button class="cfchip" onclick="App.cityFilter('${c}')">${esc(cityName(c))}</button>`).join('')}</div>`;
}
function requestRoutesForView() {
  const assigned = new Set(S.assign.map(a => a.id)), only = onlyTripOn();
  for (const it of WALKS) if (!assigned.has(it.id) && ((!only && filterOn(it, S.filters)) || UI.sel === it.id || UI.hover === it.id)) pedirRutaPaseo(it);
  for (const p of PLANS) {
    for (const s of p.sim.steps) {
      pedirRutaPaseo(s.it);
      if (s.it.custom) requestRoute([BY_ID[s.it.from], BY_ID[s.it.to]]);
      if (s.leg && s.leg.straight < 5) requestRoute([s.leg.from, s.leg.to]);
    }
    if (p.sim.back && p.sim.back.straight < 5) requestRoute([p.sim.back.from, p.sim.back.to]);
  }
}

/* ---------------- estructura ---------------- */
// Cinco secciones: Inicio, Mapa, Mi viaje, Entradas y Ajustes. En el celular van en una barra fija abajo (.bnav);
// en la computadora son las pestañas de arriba del panel (.tabs), con el mapa siempre visible a la derecha.
// Perfil (la cuenta, Mis viajes y el estilo de viaje) no es una sección de la barra: se entra por la «F» de arriba (UI.tab === 'profile'),
// por filas de Ajustes («Mi cuenta», «Mis viajes», «Preferencias de viaje») y por la tarjeta «Preferencias» de Inicio.
const SECTIONS = [['home', 'house', 'Inicio'], ['map', 'map', 'Mapa'], ['trip', 'briefcase', 'Mi viaje'], ['tickets', 'ticket', 'Entradas'], ['settings', 'settings', 'Ajustes']];
const BADGE = { trip: 'bTrip', tickets: 'bTk' };
const secBtn = (cls, [k, icon, label], withIcon) => `<button class="${cls}" data-tab="${k}" onclick="App.tab('${k}')">${withIcon ? ic(icon, 24) : ''}<span class="lbl">${label}</span>${BADGE[k] ? `<span class="badge" data-badge="${BADGE[k]}"></span>` : ''}</button>`;
$('#app').innerHTML = `
<div class="app scr-home">
  <aside class="panel">
    <div class="grab" id="grab" role="button" tabindex="0" aria-label="Cerrar la lista"><i></i></div>
    <header class="phead">
      <div class="logo"><button class="logo-mark" onclick="App.tab('home')" title="Belanco · Inicio" aria-label="Belanco: ir al inicio"><img src="logo-96.png" alt="Belanco" width="52" height="52"></button>
        <div class="brand"><b>Belanco</b></div>
        <button class="citybtn" data-cityname onclick="App.cityMenu()" title="Ciudades de tu viaje"></button>
        <button class="profbtn" data-profbtn onclick="App.profileTop()"></button></div>
      <nav class="tabs">${SECTIONS.map(x => secBtn('', x, false)).join('')}</nav>
    </header>
    <div class="pbody" id="pbody"></div>
  </aside>
  <main class="mapwrap">
    <div id="map"></div>
    <div class="maphead" id="maphead"><button class="mh-brand" onclick="App.tab('home')" aria-label="Belanco: ir al inicio"><img src="logo-96.png" alt="" width="34" height="34"><b>Belanco</b></button>
      <button class="citybtn" data-cityname onclick="App.cityMenu()" title="Ciudades de tu viaje"></button></div>
    <button class="ptoggle" id="ptoggle" onclick="App.togglePanel()" aria-label="Mostrar u ocultar el panel"></button>
    <div class="ov ov-tl" id="filters"></div>
    <div class="ov ov-tr" id="daybar"></div>
    <div class="ov ov-bl" id="legend"></div>
    <div class="ov ov-tc" id="banner"></div>
    <div class="mapacts" id="mapacts">
      <button onclick="App.sheet(true)">${ic('compass', 20)}<span>Explorar</span></button>
      <button class="go" onclick="App.wizard()">${ic('sparkles', 20)}<span>Planificar</span></button></div>
  </main>
  <nav class="bnav" id="bnav" aria-label="Secciones">${SECTIONS.map(x => secBtn('', x, true)).join('')}</nav>
</div>
<div class="mback" id="mback" onclick="App.close()"></div>
<div class="modal" id="modal" role="dialog" aria-modal="true"></div>
<div class="dlgback" id="dlgback" onclick="if (event.target === this) App.dlg(null)"><div class="dlg" id="dlg" role="alertdialog" aria-modal="true"></div></div>
<div class="qrfull" id="qrfull" onclick="App.qrClose()"><div class="qrbig" id="qrbig"></div><button class="qrx" aria-label="Cerrar">${ic('x')}</button><div class="qrhint">Tocá para cerrar</div></div>
<div class="offbar" id="offbar" role="status">${ic('wifi-off', 15)} Sin conexión · tu viaje sigue acá</div>
<button class="savebar" id="savebar" role="alert" onclick="App.appInfo('bak')">${ic('triangle-alert', 15)} Hay cambios sin guardar en este dispositivo · tocá para hacer una copia</button>
<div class="toast" id="toast"></div>`;

/* ---------------- render ---------------- */
function refresh({ fit = false } = {}) {
  if (S.onlyTrip && !cityHasStops()) { S.onlyTrip = false; save(); }   // una ciudad todavía vacía se ve entera, y sigue así al sumar el primer lugar
  verLosDelViaje(true);   // v58.69: antes de calcular los días (lo que dura una visita depende de si el viaje visita aparte algo que tiene adentro)
  computePlans();
  renderBadges(); renderPanel(); renderOverlay();
  renderMap({ plans: mapPlans(), fit });
  requestRoutesForView();
}
// cuando llegan rutas reales por las calles: recalcular sin perder lo que el usuario está escribiendo
function refreshSoft() {
  computePlans();
  renderMap({ plans: mapPlans() });
  renderLegend();
  if (UI.tab === 'trip') renderTimeline();
  requestRoutesForView();
}
setOnUpdate(refreshSoft);

function renderBadges() {
  const cn = `${ic('map-pin')} <span class="cn">${esc(city().name)}</span> <i>${ic('chevron-down')}</i>`;   // el nombre va en su propio span: si no entra, se corta con «…» y el pin y la flecha quedan
  document.querySelectorAll('[data-cityname]').forEach(b => { b.innerHTML = cn; });
  const nPl = new Set(S.assign.filter(a => a.day < S.trip.days).map(a => a.id)).size || '', nTk = S.tickets.length || '';
  document.querySelectorAll('[data-badge]').forEach(b => { b.textContent = b.dataset.badge === 'bTrip' ? nPl : nTk; });
  const cur = UI.tab === 'dest' ? 'home' : UI.tab;   // «Ciudades, fechas y alojamiento» cuelga de Inicio
  document.querySelectorAll('.tabs button, .bnav button').forEach(b => b.classList.toggle('active', b.dataset.tab === cur));
  const app = document.querySelector('.app');
  SECTIONS.forEach(([k]) => app.classList.toggle('scr-' + k, k === cur));
  app.classList.toggle('scr-dest', UI.tab === 'dest');
  app.classList.toggle('sheet-open', !!UI.sheet && UI.tab === 'map');
  // Sin viaje todavía: arriba a la derecha no van el selector de ciudad ni el menú. La «F» (el perfil: ingresar o ver la cuenta) está siempre, con o sin viaje
  app.classList.toggle('notrip', noTrip());
  const me = auth.current();
  document.querySelectorAll('[data-profbtn]').forEach(b => {
    b.classList.toggle('on', UI.tab === 'profile');   // estás en Perfil
    if (UI.tab === 'profile' && me) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');   // y se anuncia a quien usa lector de pantalla (sin cuenta la «F» abre el ingreso: no es «la página actual»)
    b.innerHTML = me ? `<span class="pinit">${esc(initialOf(me))}</span>` : ic('user-round', 22);
    b.setAttribute('aria-label', me ? `Tu perfil: ${me.name}` : 'Perfil: ingresar o crear una cuenta');
    b.title = me ? `Tu perfil · ${me.name}` : 'Ingresar o crear una cuenta';
  });
}
function renderPanel() {
  if (UI.tab !== 'profile') UI.profBack = null;   // v58.15: la flecha de Perfil (hacia Cuenta) solo vale mientras estás ahí
  if (UI.tab === 'home') renderHome();
  else if (UI.tab === 'map') { if (UI.exTab === 'walks') renderWalks(); else renderExplore(); }
  else if (UI.tab === 'trip') renderTrip();
  else if (UI.tab === 'profile') renderProfile();
  else if (UI.tab === 'settings') renderSettings();
  else if (UI.tab === 'dest') renderDest();
  else renderTickets();
}
function renderOverlay() { renderFilters(); renderDaybar(); renderLegend(); renderBanner(); }

// v58.54: los medios de transporte que tiene la ciudad que se ve (vacío si todavía no tiene datos: ni botón «Estaciones» ni filas en los filtros)
const trGrupos = () => { const tr = cityTransport(S.trip.city), hay = tr ? gruposDe(tr) : []; return GRUPOS_TR.filter(g => hay.includes(g.k)); };
function renderFilters() {
  const on = FILTERS.filter(f => S.filters[f.key]).length, trG = trGrupos();
  $('#filters').innerHTML = `<div class="fwrap">
    <button class="fbtn ${UI.filtersOpen ? 'open' : ''}" onclick="App.filterMenu()" aria-expanded="${UI.filtersOpen}">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>
      Filtros <small>${on}/${FILTERS.length}</small><i>${UI.filtersOpen ? ic('chevron-up', 14) : ic('chevron-down', 14)}</i></button>
    ${trG.length ? `<button class="fbtn trbtn${S.tr.on ? ' on' : ''}" onclick="App.trToggle()" aria-pressed="${S.tr.on}" aria-label="Estaciones de transporte público: ${S.tr.on ? 'a la vista' : 'ocultas'}" title="${S.tr.on ? 'Ocultar las estaciones' : 'Mostrar las estaciones'}">${ic('train-front', 18)}<span>Estaciones</span></button>` : ''}
    ${!noTrip() && !picking() && cityHasStops() ? `<button class="fbtn onlybtn" onclick="App.onlyTrip()">${ic(S.onlyTrip ? 'eye' : 'eye-off', 18)}<span>${S.onlyTrip ? 'Ver otros lugares' : 'Solo mi viaje'}</span></button>` : ''}
    ${UI.filtersOpen ? `<div class="fmenu">
      <div class="fall"><button class="link" onclick="App.filterAll(true)">Marcar todos</button><button class="link" onclick="App.filterAll(false)">Desmarcar todos</button></div>
      ${FILTERS.map(f => `<label class="frow"><input type="checkbox" ${S.filters[f.key] ? 'checked' : ''} onchange="App.filter('${f.key}')">
        <span class="dot" style="background:${f.color}"></span><span class="fl">${f.icon} ${f.label}</span>${f.hint ? `<small>${f.hint}</small>` : ''}</label>`).join('')}
      <div class="fnote">Los restaurantes y los paseos a pie empiezan desmarcados: marcalos para verlos en el mapa. Lo que ya pusiste en un día siempre se ve.</div>
      ${trG.length ? `<div class="ftr"><div class="ftrh">Transporte público</div>
        ${trG.map(g => `<label class="frow${S.tr.on ? '' : ' off'}" data-tr="${g.k}"><input type="checkbox" ${S.tr[g.k] ? 'checked' : ''} ${S.tr.on ? '' : 'disabled'} onchange="App.trFilter('${g.k}')">
          <img class="tric" src="${stationIcon(g.medios[0])}" width="20" height="20" alt=""><span class="fl">${g.label}</span></label>`).join('')}
        <div class="fnote">${S.tr.on ? 'Las estaciones aparecen al acercar el mapa. Datos de OpenStreetMap.' : 'Las estaciones están ocultas: tocá «Estaciones» para verlas.' + (hayEstDelViaje() ? ' Las que usa tu viaje se ven igual.' : '')}</div></div>` : ''}
    </div>` : ''}</div>`;
}
// v58.15 · Selector de días (Mapa y Mi viaje): ‹ [● Día 1 · Roma ▾] ›. Las flechas van un día antes o después en la secuencia
// Todos los días → Día 1 → … → último día (se frenan en los extremos; desde «Ver solo el mapa», › va a «Todos los días» y ‹ queda apagada).
// Tocar el centro abre «Seleccionar día» para ir directo a uno. Con el filtro de ciudad de Mi viaje, solo cuenta los días de esa ciudad.
const viewArg = v => typeof v === 'number' ? v : `'${v}'`;
const dayList = () => journeys().filter(j => !cityFilterOn() || j.city === UI.cityFilter);
const pickView = where => where === 'trip' && UI.view === 'none' ? 'all' : UI.view;   // en Mi viaje no hay «Ver solo el mapa»: se ve como «Todos los días»
// El mapa muestra una ciudad por vez: con varias ciudades «Todos» son los días de la ciudad que se ve («Todos · Roma»). Mi viaje lista todos los días del viaje: ahí es «Todos los días»
const allLabel = where => where === 'map' && isMulti() ? 'Todos · ' + esc(city().name) : 'Todos los días';
function dayPickerHtml(where) {
  const seq = ['all', ...dayList().map(j => j.k)], cur = pickView(where), i = seq.indexOf(cur);   // i = -1: «Ver solo el mapa»
  const prev = i > 0 ? seq[i - 1] : null, next = i < seq.length - 1 ? seq[i + 1] : null;
  const label = cur === 'all' ? `${ic('calendar-days', 17)}<span class="dpt">${allLabel(where)}</span>`
    : cur === 'none' ? `${ic('map', 17)}<span class="dpt">Ver solo el mapa</span>`
    : `<span class="dot" style="background:${dayColor(cur)}"></span><span class="dpt">${dlab(cur)} · ${esc(cityName(jCity(cur)))}</span>`;
  const arrow = (cls, to, txt, icon) => `<button class="dpb ${cls}" ${to == null ? 'disabled' : `onclick="App.view(${viewArg(to)})"`} aria-label="${txt}">${ic(icon, 20)}</button>`;
  return `<div class="dpick" data-where="${where}">${arrow('prev', prev, 'Día anterior', 'chevron-left')}<button class="dpc" onclick="App.daySheet('${where}')" aria-haspopup="dialog" aria-label="Elegir el día">${label}${ic('chevron-down', 16, 'dpd')}</button>${arrow('next', next, 'Día siguiente', 'chevron-right')}</div>`;
}
function openDaySheet(where) {
  const cur = pickView(where);
  const row = (v, lead, title, sub) => `<button class="dsrow ${cur === v ? 'on' : ''}"${cur === v ? ' aria-current="true"' : ''} onclick="App.dayGo(${viewArg(v)})">${lead}<span class="dstx"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span>${cur === v ? ic('check', 20, 'dsok') : ''}</button>`;
  const days = dayList().map(j => {
    const p = PLANS.find(x => x.d === j.k), n = p ? nStops(p.order) : 0;
    return row(j.k, `<span class="dot" style="background:${dayColor(j.k)}"></span>`, `${dlab(j.k)} · ${esc(cityName(j.city))}`, `${esc(fmtDay(tripDate(j.k)).replace(',', ''))} · ${n ? `${n} lugar${n === 1 ? '' : 'es'}` : 'Día libre'}`);
  }).join('');
  openModal(`<h2>Seleccionar día</h2><div class="dslist" role="group" aria-label="Días del viaje">${row('all', ic('calendar-days', 18), allLabel(where), '')}${days}${where === 'map' ? row('none', ic('map', 18), 'Ver solo el mapa', '') : ''}</div>`, 'daysheet');
}
function renderDaybar() {
  if (noTrip()) { $('#daybar').innerHTML = ''; return; }
  $('#daybar').innerHTML = dayPickerHtml('map');
}
function renderLegend() {
  if (UI.view !== 'all' || !S.assign.length) { $('#legend').innerHTML = ''; return; }   // (en "solo mapa" tampoco)
  const rows = mapPlans().filter(p => p.order.length).map(p =>
    `<button class="lrow" onclick="App.view(${p.d})"><span class="swatch" style="background:${dayColor(p.d)}"></span>
     <span><b>${dlab(p.d)}</b> · ${fmtDay(tripDate(p.d))}<br><small>${nStops(p.order)} paradas · ${ic('footprints')} ${walkTxt(p.sim)} · fin previsto ${fmt(p.sim.end)}</small></span></button>`).join('');
  $('#legend').innerHTML = rows ? `<div class="legend">${rows}</div>` : '';
}
// ¿hay que tocar algo en el mapa? (el alojamiento, un lugar propio o el destino de un paseo): va el cartel, sin el botón «Solo mi viaje», que en ventanas medianas lo taparía
const picking = () => !!(UI.pickHotel || UI.pickPlace || UI.walkFrom);
let wasPicking = false, pickingWalk = false;
// v58.73: «Señalar en mapa» no queda esperando. El toque guarda el alojamiento en el momento y no se puede deshacer: si el modo seguía prendido, más tarde tocar un pin para mirarlo
// lo corría. Se corta al irse a otra sección y cuando el alojamiento se resuelve de otra forma (elegirlo en el buscador, quitarlo, cancelar o empezar a cambiar otro).
const noSenalarHotel = () => { if (UI.pickHotel) { UI.pickHotel = false; renderBanner(); } };
function renderBanner() {
  if (wasPicking !== picking()) { wasPicking = picking(); if (wasPicking) cerrarEstacion(); renderFilters(); }   // v58.73: la ventanita de una estación no queda tapando lo que se va a tocar
  if (pickingWalk !== !!UI.walkFrom) { pickingWalk = !!UI.walkFrom; if (S.onlyTrip) renderMap({ plans: mapPlans() }); }   // «Solo mi viaje» se suspende mientras se elige el destino de un paseo propio
  let h = '';
  if (UI.pickHotel) h = `<div class="banner">${ic('bed-double')} <b>${isMobile() ? 'Tocá en el mapa' : 'Hacé clic en el mapa'}</b> donde está tu alojamiento <button class="btn sm line" onclick="App.cancelModes()">Cancelar</button></div>`;
  else if (UI.pickPlace) h = `<div class="banner">${ic('map-pin')} <b>${isMobile() ? 'Tocá en el mapa' : 'Hacé clic en el mapa'}</b> donde está el lugar <button class="btn sm line" onclick="App.cancelModes()">Cancelar</button></div>`;
  else if (UI.walkFrom) h = `<div class="banner">${ic('footprints')} Paseo a pie desde <b>${esc(BY_ID[UI.walkFrom].name)}</b>: tocá el lugar de destino <button class="btn sm line" onclick="App.cancelModes()">Cancelar</button></div>`;
  $('#banner').innerHTML = h;
}

/* ---------------- EXPLORAR (lugares y paseos a pie, en la sección Mapa) ---------------- */
// Arriba de la lista: elegir entre lugares y paseos a pie (y cerrar la lista en el celular)
const exSwitch = () => `<div class="exhead"><div class="exseg" role="tablist">
    <button role="tab" aria-selected="${UI.exTab !== 'walks'}" class="${UI.exTab === 'walks' ? '' : 'on'}" onclick="App.exTab('places')">${ic('landmark', 17)} Lugares</button>
    <button role="tab" aria-selected="${UI.exTab === 'walks'}" class="${UI.exTab === 'walks' ? 'on' : ''}" onclick="App.exTab('walks')">${ic('footprints', 17)} Paseos a pie</button></div>
  <button class="exclose" onclick="App.sheet(false)" aria-label="Cerrar la lista">${ic('x', 20)}</button></div>`;
function renderExplore() {
  $('#pbody').innerHTML = exSwitch() + `
    <div class="search"><input id="q" type="search" placeholder="Buscar un lugar…" value="${esc(UI.q)}" oninput="App.search(this.value)"></div>
    <div class="xbar" id="xbar" role="group" aria-label="Filtros de la lista"></div>
    <div class="nearbar" id="nearbar"></div>
    <div id="elist"></div>`;
  renderX(); renderNear();
}
/* --- filtros de la lista (v37): favoritos, gratis, duración, imprescindibles, accesibles --- */
const favSet = () => new Set(S.favs);
function renderX() {
  const el = $('#xbar'); if (!el) return;
  const x = UI.xf, items = ITEMS.filter(it => it.cat !== 'paseo'), nf = S.favs.filter(id => BY_ID[id] && BY_ID[id].city === S.trip.city && BY_ID[id].cat !== 'paseo').length;
  const chip = (k, html, on, cls = '') => `<button class="xchip ${on ? 'on' : ''} ${cls}" aria-pressed="${on}" onclick="App.xf('${k}')">${html}</button>`;
  el.innerHTML = chip('fav', `${ic('heart', 15)} Favoritos <i>${nf}</i>`, x.fav)
    + chip('free', 'Gratis', x.free)
    + chip('must', `${ic('star', 15)} Imprescindibles`, x.must, cityHas(items, 'must') ? '' : 'nodata')
    + chip('acc', `${ic('accessibility', 15)} Accesibles`, x.acc, cityHas(items, 'acc') ? '' : 'nodata')
    + DURS.map(([k, t]) => chip(k, t, x.dur === k)).join('')
    + (anyX(x) ? `<button class="xclear" onclick="App.xf('clear')">Quitar filtros</button>` : '');
}
const heartBtn = (id, big) => { const on = S.favs.includes(id); return `<button class="heart ${big ? 'big' : ''} ${on ? 'on' : ''}" data-id="${id}" aria-pressed="${on}" aria-label="${on ? 'Quitar de favoritos' : 'Agregar a favoritos'}" onclick="event.stopPropagation();App.fav('${id}')">${ic('heart', big ? 22 : 18)}</button>`; };
function badgesOf(it) {
  const f = fichaOf(it.id), b = [];
  if (it.mine) b.push(`<span class="bdg mine">Mi lugar</span>`);
  const pb = priceBadge(it); if (pb) b.push(`<span class="bdg ${pb.cls}">${pb.text}</span>`);   // «Gratis», «Gratis (estimado)» o «Precio sin confirmar»
  if (f && f.must) b.push(`<span class="bdg must">${ic('star', 12)} Imprescindible</span>`);
  if (f && f.acc && f.acc.lvl === 'si') b.push(`<span class="bdg acc" title="Accesible">${ic('accessibility', 13)}</span>`);
  return b.join('');
}
// v58.69: buscar por el nombre de un repetido («Partenón») encuentra el que se visita (la Acrópolis). '' = coincide su nombre (o no se busca nada); null = no va
const porNombre = (it, q) => (q ? porOtroNombre(it, n => norm(n).includes(q)) : '');
function placeRow(it, sub, otro = '') {   // otro: por qué está en la búsqueda si su nombre no coincide
  const days = daysOf(it.id), bd = badgesOf(it);
  return `<div class="li ${UI.sel === it.id ? 'sel' : ''}" data-id="${it.id}" onmouseenter="App.hover('${it.id}')" onmouseleave="App.hover(null)" onclick="App.select('${it.id}')">
    <div class="grow"><div class="nm">${esc(it.name)}</div>${otro ? `<div class="sub otro">${esc(otro)}</div>` : ''}<div class="sub">${sub}</div>${bd ? `<div class="bdgs">${bd}</div>` : ''}</div>
    ${it.cat === 'paseo' ? '' : heartBtn(it.id)}
    ${noTrip() ? '' : `<div class="ddots">${days.length ? days.map(d => `<span class="dchip sm" style="--c:${dayColor(d)}">${jNum(d)}</span>`).join('') : '<span class="nod">Sin programar</span>'}</div>`}</div>`;
}
function addPlaceBtn() { return `<button class="addplace" onclick="App.placeNew()">${ic('plus', 17)} Agregar un lugar propio</button>`; }
function noXMsg() {
  const x = UI.xf, items = ITEMS.filter(it => it.cat !== 'paseo');
  if (x.must && !cityHas(items, 'must')) return `Todavía no cargamos los imprescindibles de ${esc(cityName(S.trip.city))}. Los vamos sumando ciudad por ciudad, con su fuente.`;
  if (x.acc && !cityHas(items, 'acc')) return `Todavía no cargamos los datos de accesibilidad de ${esc(cityName(S.trip.city))}. Los vamos sumando ciudad por ciudad, con su fuente.`;
  if (x.fav && !S.favs.length) return `Todavía no marcaste favoritos. Tocá el ${ic('heart', 14)} de un lugar para guardarlo: el armado automático lo va a preferir.`;
  return 'No hay lugares con estos filtros.';
}
function renderExploreList() {
  const q = norm(UI.q.trim()), FS = favSet();
  let html = '';
  for (const [cat, c] of Object.entries(CATS)) {
    if (cat === 'paseo') continue;
    const off = !S.filters[cat] && cat !== 'restaurante';   // los restaurantes siempre en la lista, con su interruptor del mapa; los lugares propios, siempre
    const list = ITEMS.filter(it => it.cat === cat && (!off || it.mine) && porNombre(it, q) !== null && passX(it, UI.xf, FS));
    if (!list.length) continue;
    const sw = cat === 'restaurante' ? `<label class="switch" title="Mostrar en el mapa"><input type="checkbox" ${S.filters.restaurante && !S.onlyTrip ? 'checked' : ''} onchange="App.filterShow('restaurante')"><span></span><em>Ver en el mapa</em></label>` : '';
    html += `<div class="group" data-cat="${cat}"><div class="ghead"><span class="dot" style="background:${c.color}"></span>${c.icon} ${c.plural} <small>${list.length}</small>${sw}</div>
      ${list.map(it => placeRow(it, it.cat === 'excursion' ? `Día completo · ${esc(it.access.label)}` : `${fmtDur(it.visit)}${it.ticket ? ' · con entrada' : ''}`, porNombre(it, q))).join('')}</div>`;
  }
  $('#elist').innerHTML = (html || `<div class="empty">${anyX(UI.xf) ? noXMsg() + ` <button class="link" onclick="App.xf('clear')">Quitar filtros</button>` : 'No hay resultados. Revisá los filtros del mapa.'}</div>`) + (anyX(UI.xf) && !html ? '' : addPlaceBtn());
}

/* ---------------- CAMINATAS ---------------- */
function renderWalks() {
  const groups = [
    ['walkShort', 'Paseos a pie cortos', 'menos de 2 km', WALKS.filter(isShortWalk)],
    ['walkLong', 'Paseos a pie largos', '2 km o más', WALKS.filter(w => !isShortWalk(w))],
  ];
  const mine = S.customWalks.map(c => BY_ID[c.id]).filter(it => it && it.city === S.trip.city);
  const mias = mine.length ? `<div class="group"><div class="ghead"><span class="dot" style="background:${CATS.paseo.color}"></span>${ic('footprints')} Mis paseos a pie <small>${mine.length}</small></div>
    ${mine.map(it => placeRow(it, `${km(it.km)} · ${fmtDur(it.visit)} caminando`)).join('')}</div>` : '';
  // v58.21 · La ciudad todavía no tiene paseos recomendados: se dice y se explica cómo armar uno propio (antes se veían dos listas vacías con su interruptor).
  // «Ir al mapa» solo en el celular, donde la lista tapa el mapa; en la computadora el mapa ya está al lado.
  if (!WALKS.length) {
    $('#pbody').innerHTML = exSwitch() + `<div class="card tipcard nowalks"><h3>${ic('footprints', 22)} Todavía no hay paseos recomendados para ${esc(city().name)}.</h3>
      <p>Podés armar el tuyo: abrí un lugar en el mapa, tocá «Crear paseo a pie» y elegí adónde querés llegar.</p>
      ${isMobile() ? `<button class="btn" onclick="App.sheet(false)">${ic('map', 16)} Ir al mapa</button>` : ''}</div>` + mias;
    return;
  }
  let html = `<div class="card tipcard"><h3>${ic('footprints', 22)} Descubrí la ciudad a pie</h3>
    <p>Activá «Ver en el mapa» para explorar los paseos a pie disponibles. Elegí tu favorito y asignale un día para sumarlo a tu itinerario.</p></div>`;
  for (const [key, title, hint, list] of groups) {
    html += `<div class="group"><div class="ghead"><span class="dot" style="background:${CATS.paseo.color}"></span>${ic('footprints')} ${title} <small>${hint} · ${list.length}</small>
      <label class="switch" title="Mostrar en el mapa"><input type="checkbox" ${S.filters[key] && !S.onlyTrip ? 'checked' : ''} onchange="App.filterShow('${key}')"><span></span><em>Ver en el mapa</em></label></div>
      ${list.map(it => placeRow(it, `${km(it.km)} · ${fmtDur(it.visit)} caminando`)).join('')}</div>`;
  }
  html += mias;
  html += infoCard('footprints', 'Diseñá tu propio paseo a pie', 'Seleccioná un punto de partida y un destino para crear un paseo a pie personalizado y sumarlo a tu itinerario.');
  $('#pbody').innerHTML = exSwitch() + html;
}

/* ---------------- MI VIAJE ---------------- */
// Búsqueda de alojamiento: cada búsqueda tiene un número; una respuesta que llega con otro número (porque se buscó de nuevo,
// se cambió de ciudad o se canceló) se ignora, y el pedido en curso se corta. HRES_FOR dice de qué búsqueda y de qué ciudad son los resultados.
let HRES = [], HRES_FOR = null, HSEARCH = 0, HCTL = null;
// De qué ciudad es el buscador de alojamiento abierto: el de «Planificación inteligente», si está a la vista, o el de «Destinos»
const hotelCtx = () => (wzSubIs('hotel') ? WZ.sub.leg : UI.hotelEditing);
function cancelHotelSearch() {
  HSEARCH++; HRES = []; HRES_FOR = null;
  if (HCTL) { try { HCTL.abort(); } catch (e) { /* ya estaba cortado */ } HCTL = null; }
}
// Qué se le dice a quien buscó un alojamiento y no se pudo, según lo que falló. Siempre queda la salida de señalarlo en el mapa.
const HOTEL_ERR = {
  sin_conexion: 'No se pudo buscar: parece que no hay conexión. Probá de nuevo o señalá el alojamiento en el mapa.',
  demora: 'La búsqueda tardó demasiado. Probá de nuevo o señalá el alojamiento en el mapa.',
  ocupado: 'El buscador está muy ocupado. Esperá un momento y probá de nuevo, o señalá el alojamiento en el mapa.',
  clave: 'El buscador no está disponible por ahora. Señalá el alojamiento en el mapa.',
};
function hotelSearchError(code) {
  return `<div class="small">${HOTEL_ERR[code] || 'No se pudo buscar. Probá de nuevo o señalá el alojamiento en el mapa.'}</div>`
    + (code === 'clave' ? '' : `<button class="btn sm line block" onclick="App.searchHotel()">Reintentar</button>`);   // si el acceso está rechazado, repetir no sirve
}
/* ---------------- CIUDADES, FECHAS Y ALOJAMIENTO ---------------- */
// Una tarjeta por ciudad del viaje, con sus fechas y su alojamiento. Se abre desde Inicio (no es una sección de la barra).
function hotelBlock(l) {
  const ed = UI.hotelEditing === l.id;
  if (l.hotel && !ed) return `<div class="hotelsel"><div class="hicon">${ic('bed-double')}</div><div class="grow"><b>${esc(l.hotel.label)}</b><small>Queda fijo en el mapa. Si no está en su lugar, tocá «Cambiar».</small></div></div>
    <div class="row"><button class="btn sm line" onclick="App.hotelEdit('${l.id}')">Cambiar</button><button class="btn sm line" onclick="App.clearHotel('${l.id}')">Quitar</button></div>`;
  if (!ed) return `<div class="hotelsel pending"><div class="hicon">${ic('bed-double')}</div><div class="grow"><b>Hotel pendiente</b><small>Con tu hotel, cada día sale y vuelve de donde dormís.</small></div></div>
    <button class="btn sm line block" onclick="App.hotelEdit('${l.id}')">${ic('plus', 16)} Agregar alojamiento</button>`;
  return `<div class="hsearch"><input id="hq" placeholder="Dirección o nombre del hotel" onkeydown="if(event.key==='Enter')App.searchHotel()"><button class="btn sm" onclick="App.searchHotel()">Buscar</button></div>
    <div id="hres"></div>
    <div class="hlinks"><button class="link" onclick="App.pickHotel('${l.id}')">${ic('map-pin', 15)} Señalar en mapa</button><button class="link" onclick="App.hotelCancel()">Cancelar</button></div>`;
}
function renderDest() {
  const t = S.trip, legs = [...t.legs].sort((a, b) => a.start.localeCompare(b.start)), outside = S.assign.filter(a => a.day >= t.days).length;
  $('#pbody').innerHTML = `
  <div class="pagehead back"><button class="backbtn" onclick="App.tab('home')" aria-label="Volver al inicio">${ic('chevron-left', 22)}</button><h2>Ciudades, fechas y alojamiento</h2></div>
  ${legs.map((l, li) => `<div class="card destcard" id="dest_${l.id}">
    <div class="legrow"><span class="legdot" style="background:${legColor(t.legs.indexOf(l))}"></span>
      <div class="grow"><b>${esc(cityName(l.city))}</b><small>${fmtRange(l)} · ${legLen(l)} día${legLen(l) > 1 ? 's' : ''}</small></div>
      <button class="btn sm line" onclick="App.legDates('trip','${l.id}')">Fechas</button>
      ${legs.length > 1 ? `<button class="link sm danger" onclick="App.legRemove('trip','${l.id}')">Quitar</button>` : ''}</div>
    <div class="desthotel"><h4>${ic('bed-double', 17)} Alojamiento</h4>${hotelBlock(l)}</div>
  </div>${li < legs.length - 1 ? transferCard(pairs()[li]) : ''}`).join('')}
  <button class="btn sm line block addcity" onclick="App.legAdd('trip')">＋ Agregar otra ciudad</button>
  ${isMulti() ? infoCard('map-pin', 'Un viaje, varios destinos', 'Organizá las visitas de cada ciudad en un único itinerario. Cargá el traslado entre una ciudad y la siguiente: el armado automático deja sin visitas un rato antes de la salida y después de la llegada, según el medio (de 30 min en auto a 3 h en avión).', 'El día que cambiás de ciudad incluye las dos: primero lo que hacés en una y después en la otra.') : ''}
  ${outside ? `<div class="flag warn" style="margin-top:12px">${ic('triangle-alert')} ${outside} visita(s) quedaron en días que ya no forman parte del viaje. <button class="link" onclick="App.dropOutside()">Quitarlos</button></div>` : ''}`;
}

/* ---------------- TRASLADOS ENTRE CIUDADES ---------------- */
const dayLong = iso => new Date(iso + 'T12:00:00').toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });
function transferCard(p) {
  if (!p) return '';
  const st = statusOf(p), t = recOf(p.key), A = esc(cityName(p.from.city)), B = esc(cityName(p.to.city));
  const x = st === 'ok' ? { t, p, dep: p.from.end, depM: hm(t.depT), arr: arrDateOf(p, t), arrM: hm(t.arrT) } : null;
  const ic1 = ic(st === 'ok' ? kindOf(t.type)[2] : 'route', 20);
  let sub, note = '';
  if (x) {
    sub = `${esc(kindOf(t.type)[1])} · ${fmtDay(new Date(x.dep + 'T12:00:00'))} ${fmt(x.depM)} → ${x.arr === x.dep ? '' : fmtDay(new Date(x.arr + 'T12:00:00')) + ' '}${fmt(x.arrM)}${t.ref ? ' · ' + esc(t.ref) : ''}${t.price > 0 ? ' · ' + fmtMoney(t.price, B_CURS.some(c => c[0] === t.cur) ? t.cur : 'EUR') : ''}`;
    const bf = bufOf(t.type);   // v58.64: el margen depende del medio
    note = x.arr === p.to.start ? `${ic('clock', 14)} El armado automático no pone visitas en ${A} desde las ${fmt(Math.max(0, x.depM - bf.before))}, ni en ${B} hasta las ${fmt(x.arrM + bf.after)}.`
      : `${ic('clock', 14)} El armado automático no pone visitas en ${A} desde las ${fmt(Math.max(0, x.depM - bf.before))}. En ${B}, tu primer día se arma completo.`;   // v58.13: llega antes del primer día en la ciudad nueva
    if (t.note) note += `<br>${ic('pencil', 14)} ${esc(t.note)}`;
  } else if (st === 'skip') { sub = 'Omitido'; note = sharedDay(p) ? `${ic('triangle-alert', 14)} Sin traslado cargado, el armado automático no arma el día del cambio. Cargalo cuando tengas los horarios.` : `${ic('info', 14)} Sin traslado cargado, los días se arman completos, como si viajaras de noche. Cargalo cuando tengas los horarios.`; }
  else { sub = 'Todavía sin cargar'; note = 'Con la hora de salida y la de llegada, el itinerario cuida ese día.'; }
  return `<div class="card trcard ${st}" id="tr_${p.i}">
    <div class="trhead"><span class="tricon">${ic1}</span><div class="grow"><b>Traslado ${A} → ${B}</b><small>${sub}</small></div>
      <button class="btn sm ${st === 'ok' ? 'line' : ''}" onclick="App.trOpen('${p.key}')">${st === 'ok' ? 'Editar' : 'Cargar'}</button></div>
    <p class="trnote">${note}</p></div>`;
}
// Los campos del traslado: el medio, la hora de salida, la de llegada y, si se puede elegir, el día de llegada. pre: prefijo de los ids
function trFields(pre, p, t) {
  // v58.13: sin un día de llegada ya elegido, se propone el mismo día y se acomoda solo con las horas (pasa al siguiente si se llega a una hora
  // anterior a la de salida, como un tren nocturno) hasta que la persona elige el día a mano
  //   Un traslado guardado sin día elegido a mano (arrPick) sigue acomodándose solo; uno guardado sin arrDate (copia importada) muestra el día que usa el armado.
  const dates = arrDates(p), picked = !!(t && (t.arrPick || (!t.arrDate && hasTrData(t)) || (t.arrDate && t.arrDate !== autoArrDate(p, t.depT, t.arrT))));
  const cur = t && (t.arrDate || picked) ? arrDateOf(p, t) : autoArrDate(p, t && t.depT, t && t.arrT), type = (t && t.type) || 'tren';
  const auto = dates.length > 1 ? ` oninput="App.trAuto('${pre}', '${esc(p.key)}')" onchange="App.trAuto('${pre}', '${esc(p.key)}')"` : '';
  // v58.63: una hora sin cargar dice «Elegir hora» encima del cuadro (el campo de hora del teléfono, vacío, no muestra nada). Sin tocarla no se propone
  // ninguna: nadie guarda un horario inventado sin querer. El cartelito no recibe los toques (van al campo) y se va al entrar al campo o al cargar la hora.
  // v58.71 (pedido de Franco del 31/12/2026): al tocarla, el selector abría en la hora del momento; ahora la salida abre en las 12:00 y la llegada, 2 horas
  // después de la salida (trTocar). Con «mousedown», que en el teléfono llega con el toque (no al deslizar la pantalla) y antes de que el campo reciba el foco.
  const hora = (id, nombre, v) => `<label class="field" onmousedown="App.trTocar(event, '${pre}', '${id}', '${esc(p.key)}')">${nombre}<span class="trbox${v ? '' : ' vacio'}"><i class="tric" aria-hidden="true">${ic('clock', 18)}</i><input type="time" id="${pre}${id}" step="300"${auto} value="${v}"><em class="trph" aria-hidden="true">Elegir hora</em></span></label>`;
  return `<h4 class="trh" id="${pre}hK">Medio de transporte</h4>
    <div class="trkinds" role="radiogroup" aria-labelledby="${pre}hK">${KINDS.map(([k, name, icon]) => `<label class="trkind"><input type="radio" name="${pre}Type" value="${k}" ${k === type ? 'checked' : ''}><span>${ic(icon, 20)}<em>${name}</em></span></label>`).join('')}</div>
    <h4 class="trh">Horarios del traslado</h4>
    <div class="trtimes">${hora('Dep', 'Hora de salida', t && t.depT ? fmt(hm(t.depT)) : '')}${hora('Arr', 'Hora de llegada', t && t.arrT ? fmt(hm(t.arrT)) : '')}</div>
    ${dates.length > 1 ? `<label class="field">Día de llegada<select id="${pre}ArrD" data-auto="${picked ? 0 : 1}" onchange="this.dataset.auto = '0'">${dates.map(d => `<option value="${d}" ${d === cur ? 'selected' : ''}>${esc(dayLong(d))}${d === p.from.end ? ' (el mismo día)' : ''}</option>`).join('')}</select></label>` : ''}`;
}
// Al escribir las horas: el día de llegada propuesto se acomoda solo, salvo que ya se haya elegido a mano
function trAuto(pre, key) {
  const p = pairs().find(x => x.key === key), sel = document.getElementById(pre + 'ArrD');
  if (!p || !sel || sel.dataset.auto !== '1') return;
  sel.value = autoArrDate(p, (document.getElementById(pre + 'Dep') || {}).value, (document.getElementById(pre + 'Arr') || {}).value);
}
// v58.71: el primer toque en una hora vacía la carga con una hora de la que partir. Una hora ya elegida (o a medio escribir) no se toca.
function trTocar(ev, pre, k, key) {
  const i = document.getElementById(pre + k), d = document.getElementById(pre + 'Dep'), p = pairByKey(key);
  if (!i || !p || i.value || (ev && ev.button) || (i.validity && i.validity.badInput)) return;
  // el día de llegada que se eligió a mano manda; si no, se acomoda solo a la hora (trAuto)
  const s = document.getElementById(pre + 'ArrD'), elegido = s && s.dataset.auto === '0' ? s.value : '';
  const sale = d ? d.value : '', mismoDia = arrDates(p).length < 2 || elegido === arrDates(p)[0], hora = mas => trasladoAlTocar(k, sale, { mismoDia, mas });
  // cada hora es la de su ciudad: de Reikiavik a Atenas, 12:00 → 14:00 no es un viaje de 2 horas sino de ninguna. Ahí se propone la primera que sirva.
  const sirve = h => k === 'Dep' || !sale || !errorOf(p, { depT: sale, arrT: h, arrDate: elegido || autoArrDate(p, sale, h) });
  i.value = [0, 60, 120, 180].map(hora).find(sirve) || hora(0);
  trAuto(pre, key); trLive();
}
function trRead(pre, p, base) {
  const q = id => document.getElementById(pre + id);
  const ty = document.querySelector(`input[name=${pre}Type]:checked`);
  const t = { ...(base || {}), type: ty ? ty.value : 'tren', depT: q('Dep') ? q('Dep').value : '', arrT: q('Arr') ? q('Arr').value : '' };
  t.arrDate = q('ArrD') ? q('ArrD').value : arrDates(p)[0];
  if (q('ArrD') && q('ArrD').dataset.auto === '0') t.arrPick = true; else delete t.arrPick;   // v58.13: el día de llegada lo eligió la persona
  delete t.skip;
  return t;
}
// ---------------------------------------------------------------------
// v58.63 · El traslado a pantalla completa (pedido de Franco del 29/12/2026: «se ve como una ventana emergente, ¿se podrá hacer como pantalla completa?»).
// Una sola pantalla, con el marco del asistente (encabezado, cuerpo que se desliza y botones fijos abajo), para los dos lugares donde se carga un traslado:
//   · «Planificación inteligente»: al continuar el paso 2 con un traslado sin cargar (antes, un cartel chico). Es una subpantalla del asistente,
//     WZ.sub = { name: 'tr', keys, done }: si faltan varios se piden de a uno, y `done` es el «Continuar» o el «Generar» que quedó esperando.
//   · «Destinos»: con «Cargar» o «Editar» (antes, una ventana). La misma pantalla con su propio encabezado y los datos opcionales; TR = { key }.
// Abajo: el botón principal y, como opción secundaria, «Omitir traslado» (al editar un traslado cargado, «Eliminar traslado»).
// La distribución sigue el dibujo de Franco (29/12/2026): arriba «Traslado entre ciudades» (o «Traslado 1 de 2»), el título, el día y, en «Destinos», una línea de ayuda (v58.71: en el asistente se fue);
// después «Medio de transporte» y «Horarios del traslado» con sus títulos, la duración y «Guardar y continuar» con «Omitir traslado» debajo.
// De ese dibujo no se tomó (acordado con él): «Paso 2 de 3», las horas ya puestas (09:00 y 13:00) y un único texto para omitir.
// ---------------------------------------------------------------------
let TR = null;
const trKey = () => (wzSubIs('tr') ? WZ.sub.keys[0] : TR ? TR.key : null);
const trLoaded = key => { const r = recOf(key); return r && !r.skip ? r : null; };   // el traslado cargado (null si no hay nada o está omitido)
// full: con los datos opcionales (referencia, nota y costo), como en «Destinos»
function trBody(p, t, full) {
  // Arriba del título: con varios traslados, cuál es («Traslado 1 de 2»); con uno solo, «Traslado entre ciudades» (en «Destinos» ya lo dice el encabezado).
  // El título es lo que lee el lector de pantalla al entrar: cuando hay número, lo lleva en su nombre.
  const A = esc(cityName(p.from.city)), B = esc(cityName(p.to.city)), num = orderTxt(p), ord = num || (full ? '' : 'Traslado entre ciudades');
  // onfocusout: una hora a medio escribir no avisa con «input» ni con «change» (todavía no tiene valor); al salir del campo se vuelve a mirar su «Elegir hora»
  return `<div class="trf" oninput="App.trLive()" onchange="App.trLive()" onfocusout="App.trLive(true)">
    ${ord ? `<p class="trord">${ord}</p>` : ''}
    <h3 class="wzh1" tabindex="-1"${num ? ` aria-label="${num}: ${A} → ${B}"` : ''}>${A} → ${B}</h3>
    <p class="wzsub">Sale el <b>${esc(dayLong(p.from.end))}</b></p>
    ${full ? '<p class="wzhint trayuda">Indicá los horarios para reservar el tiempo de traslado en tu itinerario.</p>' : ''}
    ${trFields('tr', p, t)}
    <p class="trdur" id="trDur" aria-live="polite"></p>
    <p class="wzhint trwin" id="trWin" hidden></p>
    <div class="flag warn" id="trErr" role="alert" hidden></div>
    ${full ? `<div class="tropc"><label class="field"><span>Referencia <small>(opcional)</small></span><input id="trRef" maxlength="60" placeholder="Reserva, tren o vuelo" value="${t && t.ref ? esc(t.ref) : ''}"></label>
    <label class="field"><span>Nota <small>(opcional)</small></span><input id="trNote" maxlength="120" placeholder="Estación, terminal, andén…" value="${t && t.note ? esc(t.note) : ''}"></label>
    <div class="row"><label class="field"><span>Costo <small>(opcional, para el presupuesto)</small></span><input id="trPrice" type="number" inputmode="decimal" min="0" step="any" placeholder="0" value="${t && t.price > 0 ? t.price : ''}"></label>
      <label class="field" style="max-width:120px"><span>Moneda</span><select id="trCur">${B_CURS.map(([k, n]) => `<option value="${k}" ${((t && t.cur) || getDisplayCur()) === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
    <label class="field"><span>Estado del costo</span><select id="trPSt">${B_STATUS.map(([k, n]) => `<option value="${k}" ${((t && t.pstatus) || 'reservado') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>` : ''}</div>`;
}
// Los botones de abajo. wz: dentro del asistente («Guardar y continuar»). Lo que pasa al omitir se dice debajo, según el caso (skipNote).
function trFoot(p, t, wz) {
  return `<button type="button" class="btn block" id="trgo" onclick="App.trSave()">${wz ? 'Guardar y continuar ' + ic('arrow-right', 18) : 'Guardar traslado'}</button>
    ${t && !wz ? `<button type="button" class="trsec danger" id="trdel" onclick="App.trDelete()">Eliminar traslado</button>`
      : `<button type="button" class="trsec" id="trskip" onclick="App.trSkip()">Omitir traslado</button><p class="trskipnote" id="trskipnote">${esc(skipNote(p))}</p>`}`;
}
// Desde «Destinos»: «Cargar» o «Editar»
function openTransfer(key) {
  const p = pairByKey(key); if (!p) return;
  const t = trLoaded(key);
  TR = { key };
  openModal(`<div class="wz trpg">
    <header class="wzhead"><button type="button" class="wzback" onclick="App.close()" aria-label="Volver">${ic('arrow-left', 22)}</button>
      <h2 class="wztitle"><span>Traslado</span></h2><span class="trsp" aria-hidden="true"></span></header>
    <div class="wzbody">${trBody(p, t, true)}</div>
    <footer class="wzfoot">${trFoot(p, t, false)}</footer></div>`, 'wzfull trfull');
  trLive(); focusTitle('#modal .wzh1');
}
// Dentro del asistente: la subpantalla del traslado que falta (el primero de la lista)
function wzSubTr(s) {
  const p = pairByKey(s.keys[0]); if (!p) return { body: '', foot: '' };
  const t = s.borr || trLoaded(p.key);   // borr (v58.70): lo que se había escrito antes de ir a mirar otra sección
  return { body: trBody(p, t, false), foot: trFoot(p, t, true), after: trLive };
}
// Escribe un texto de la pantalla solo si cambió (así el lector de pantalla no repite la duración ni el error con cada tecla) y lo esconde si quedó vacío.
//   fijo: no se esconde nunca (la duración: un lector de pantalla no anuncia un renglón «aria-live» que nace escondido; vacío, no ocupa lugar)
//   otra: se escribe aunque sea el mismo texto (el error, al tocar «Guardar» otra vez: se vuelve a anunciar)
const trPut = (el, html, { fijo = false, otra = false } = {}) => { if (otra || el.dataset.v !== html) { el.dataset.v = html; el.innerHTML = html; } if (!fijo) el.hidden = !html; };
// Al tocar cualquier campo: «Elegir hora» en las horas vacías, la duración, qué horas deja libres el traslado y, si la llegada no es después de la salida, el error
// alSalir: se salió de un campo sin cambiar nada; solo se revisa «Elegir hora» (el aviso «Falta la hora…» sigue a la vista hasta que se cambie algo)
function trLive(alSalir) {
  const key = trKey(), p = key && pairByKey(key), w = $('#trWin'), e = $('#trErr'), d = $('#trDur'); if (!p || !w || !e || !d) return;
  const t = trRead('tr', p, null);
  // «Elegir hora» va solo en una hora vacía de verdad: una a medio escribir («09:--» en la computadora) todavía no tiene valor, y no se tapa
  ['Dep', 'Arr'].forEach(k => { const i = $('#tr' + k); if (i) i.parentNode.classList.toggle('vacio', !i.value && !(i.validity && i.validity.badInput)); });
  if (alSalir === true) return;
  if (!t.depT || !t.arrT) { trPut(d, '', { fijo: true }); trPut(w, ''); trPut(e, ''); return; }
  const er = errorOf(p, t), min = durOf(p, t);
  trPut(e, er ? ic('triangle-alert') + ' ' + er : '');
  // la duración se mide con la hora de cada ciudad (París 10:00 → Londres 11:30 son 2 h 30): si las dos ciudades no tienen la misma hora, se aclara
  trPut(d, min == null ? '' : `Duración del traslado: <b>${fmtDur(min)}</b>${tzDiffer(p) ? '<small>Cada hora es la de su ciudad.</small>' : ''}`, { fijo: true });
  // Qué horas le deja el traslado al armado (los mismos márgenes que usa windowOf). Si el margen se come el día entero, se dice eso:
  // «se arma desde las 00:30» (llegando 22:30) o «terminar a las 00:00 (3 h antes de salir)» (saliendo 02:00) no eran ciertos.
  // v58.64: el margen es el del medio elegido (bufOf), así que estas horas cambian solas al tocar otro medio.
  const A = esc(cityName(p.from.city)), B = esc(cityName(p.to.city)), bf = bufOf(t.type), until = hm(t.depT) - bf.before, from = hm(t.arrT) + bf.after;
  const sale = until > 0 ? `En ${A} el recorrido tiene que terminar a las <b>${fmt(until)}</b> (${fmtDur(bf.before)} antes de salir).` : `En ${A} no se arma nada ese día: salís muy temprano.`;
  const llega = arrDateOf(p, t) !== p.to.start ? `En ${B}, tu primer día se arma completo.`
    : from < 24 * 60 ? `En ${B} se puede armar desde las <b>${fmt(from)}</b> (${fmtDur(bf.after)} después de llegar).` : `En ${B} no se arma nada ese día: llegás muy tarde.`;
  trPut(w, er ? '' : `${ic('clock', 14)} ${sale} ${llega}`);
}
function trSave() {
  const wz = wzSubIs('tr'); if (wz && (THINK || wzRebote())) return;   // en el asistente: ni mientras arma ni con el segundo toque de un doble toque
  const key = trKey(), p = key && pairByKey(key); if (!p) return;
  const base = trLoaded(p.key) || {};
  const t = trRead('tr', p, base);
  if ($('#trRef')) {   // los datos opcionales (solo en «Destinos»; en el asistente quedan los que ya tuviera)
    t.ref = ($('#trRef').value || '').trim(); t.note = ($('#trNote').value || '').trim();
    const pr = parseFloat(String($('#trPrice').value || '').replace(',', '.'));
    if (pr > 0) {
      t.price = +pr.toFixed(2); t.cur = $('#trCur').value; t.pstatus = $('#trPSt').value;
      const fx = fxFor(base.price ? { status: base.pstatus, fx: base.fx, amount: base.price, cur: base.cur } : null, { status: t.pstatus, amount: t.price, cur: t.cur });
      if (fx) t.fx = fx; else delete t.fx;
    } else { delete t.price; delete t.cur; delete t.pstatus; delete t.fx; }
  }
  const er = errorOf(p, t);
  if (er) { const e = $('#trErr'); trPut(e, ic('triangle-alert') + ' ' + er, { otra: true }); e.scrollIntoView({ block: 'nearest' }); return; }
  // En el asistente se sigue aunque el teléfono no pueda guardar, como hacía el cartel: el cambio queda en pantalla y el aviso lo da onSaveFail.
  // Frenar acá dejaba la pantalla sin responder (ese aviso no se repite antes de 15 s). En «Destinos», como siempre, la pantalla queda abierta.
  setTransfer(p.key, t); if (!save() && !wz) return;
  if (wz) { refresh(); trAskNext(); return; }   // refresh: lo que está detrás del asistente («Destinos», el mapa) queda al día aunque después se cierre con la ✕
  closeModal(); refresh({ fit: true });
  const n = clashingItems(p, t);
  toast(n ? `Traslado guardado. ${n} visita${n > 1 ? 's' : ''} con hora queda${n > 1 ? 'n' : ''} dentro del viaje.` : 'Traslado guardado');
}
// Visitas con hora fija (entradas o «hora indicada») que quedan dentro del traslado recién cargado
function clashingItems(p, t) {
  const x = { dep: p.from.end, depM: hm(t.depT), arr: arrDateOf(p, t), arrM: hm(t.arrT) };
  let n = 0;
  for (const tk of S.tickets) if (tk.placeId && BY_ID[tk.placeId] && (tk.date === x.dep || tk.date === x.arr)) { const f = hm(tk.time); if (clashOn(tk.date, f, f + slotMin(tk.placeId))) n++; }
  return n;
}
function trDelete() {
  const p = TR && pairByKey(TR.key); if (!p) return;
  setTransfer(p.key, null); if (!save()) return; closeModal(); refresh({ fit: true }); okToast('Traslado eliminado');
}
// «Omitir traslado» queda en el lugar donde estaba el «Continuar» que abrió la pantalla: en el asistente no responde hasta pasados 0,8 s, para que un
// segundo toque lento sobre «Continuar» no omita el traslado sin querer (los demás botones de abajo esperan 0,4 s: wzRebote)
const TR_OMITIR_MS = 800;
function trSkip() {
  const wz = wzSubIs('tr'); if (wz && (THINK || Date.now() - (WZ.t0 || 0) < TR_OMITIR_MS)) return;   // tampoco omite dos traslados seguidos con un doble toque
  const key = trKey(), p = key && pairByKey(key); if (!p) return;
  setTransfer(p.key, { skip: true }); if (!save() && !wz) return;   // en el asistente se sigue aunque no se pueda guardar (ver trSave)
  if (wz) { refresh(); trAskNext(); return; }
  closeModal(); refresh({ fit: true });
  toast(sharedDay(p) ? 'Traslado omitido: el día del cambio no se arma solo' : 'Traslado omitido: los días se arman completos');
}
// Al pedir el armado automático con dos o más ciudades: si falta el traslado de alguna, se pide acá, de a uno (o se omite: v58.13, solo el día compartido por
// dos ciudades queda sin armar; con cada ciudad en sus días, se arman completos). La flecha del encabezado vuelve al paso sin tocar el que está a la vista.
function trAsk(list, done) {
  if (!list.length) { done(); return; }
  const b = $('#modal .wzbody'); if (!WZ.sub) WZ.top = b ? b.scrollTop : 0;   // para volver al mismo lugar del paso
  WZ.sub = { name: 'tr', keys: list.map(p => p.key), done };
  wzRender();
}
// Se guardó o se omitió el traslado que estaba a la vista: el siguiente de la lista o, si era el último, lo que había quedado esperando
function trAskNext() {
  const s = WZ.sub, rest = s.keys.slice(1);
  if (rest.length) { WZ.sub = { ...s, keys: rest, borr: null }; wzRender(); return; }
  // Primero se vuelve a dibujar el paso (con los días al día: wzDays), por si `done` no avanza (por ejemplo, si los días elegidos quedaron sin armar).
  // Se conserva la marca de tiempo del doble toque: `done` es el «Continuar» que la persona ya tocó, no un toque nuevo sobre la pantalla recién dibujada.
  const t0 = WZ.t0;
  WZ.sub = null; wzDays(); wzRender(); WZ.t0 = t0;
  s.done();
}

/* ---------------- INICIO ---------------- */
// Primera pantalla: foto de la ciudad con el viaje, qué hacer ahora y un resumen
const joinNames = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
const heroImg = u => `<img class="heroimg" src="${esc(u)}" alt="" decoding="async" onerror="this.remove()">`;
function tripFacts() {
  const t = S.trip, legs = [...t.legs].sort((a, b) => a.start.localeCompare(b.start));
  const names = [...new Set(legs.map(l => cityName(l.city)))];
  const placed = new Set(S.assign.filter(a => a.day < t.days).map(a => a.id));
  const noHotel = legs.filter(l => !l.hotel).length;
  const needTk = placesNeedingTicket().length;
  const sp = tripSpan(legs);
  // head, rangeLong y spanDays (v58.62): el título de Inicio sin lugares («Roma, Italia», «Roma y 3 ciudades más»), las fechas en largo («5–9 de enero») y los días
  // del primero al último, contando los que quedaron sin destino entre dos ciudades (lo mismo que dice «Revisá tu viaje»). days son las jornadas del armado: el día
  // que comparten dos ciudades vale por dos y los días sin destino no cuentan, así que no sirve para decir cuánto dura el viaje. Inicio usa siempre spanDays.
  return { legs, names, title: joinNames(names), head: citiesTitle(names, getCity(legs[0].city).country), range: fmtRange({ start: legs[0].start, end: legs[legs.length - 1].end }), rangeLong: fmtRangeLong(sp), spanDays: sp.days, days: t.days, places: placed.size, noHotel, needTk };
}
// «Siguiente paso» de Inicio. Solo se muestra con lugares cargados (v58.48): con el viaje vacío repetía los botones de arriba
function nextStep(f) {
  if (f.noHotel) return { icon: 'bed-double', title: 'Cargá tu alojamiento', text: f.noHotel > 1 ? `Faltan ${f.noHotel} alojamientos. Con ellos, cada día sale y vuelve de donde dormís.` : 'Con tu hotel, la app calcula de dónde salís cada mañana y adónde volvés.', btn: 'Agregar alojamiento', act: 'App.hotelNext()' };
  if (f.needTk) return { icon: 'ticket', title: 'Comprá tus entradas', text: `${f.needTk} lugar${f.needTk === 1 ? '' : 'es'} de tu itinerario ${f.needTk === 1 ? 'necesita' : 'necesitan'} entrada. Reservá el horario y evitá las colas.`, btn: 'Ver entradas', act: "App.tab('tickets')" };
  return { icon: 'circle-check', title: 'Tu viaje está listo', text: 'Revisá el recorrido de tu primer día: horarios, traslados y paradas.', btn: 'Ver el Día 1', act: 'App.openDay(0)' };
}
// «Paso N de 3» (v58.62): crear un viaje es UN solo recorrido de 3 pasos: 1 destinos y fechas (termina en «Revisá tu viaje») · 2 elegir cómo planificar (Inicio) ·
// 3 organizar el itinerario. Reemplaza a la barra «Destino · Fechas · Planificación» y al «Paso N de 3» propio de «Planificación inteligente», que contaban otra cosa.
const pasoHtml = n => `<p class="paso">Paso ${n} de 3</p>`;
// Inicio cuando todavía no hay viaje. v58.62 (dibujo de Franco del 29/12/2026): el título, una foto real del Coliseo, un solo botón («Crear viaje») y «Tu viaje en 3 pasos».
// Se fueron los 4 atajos (eran las mismas secciones de la barra de abajo) y el dibujo de la brújula.
// La foto es un archivo de la app (public/inicio-coliseo.webp): se ve sin conexión. Es de Wikimedia Commons, recortada; el crédito completo está en «Acerca de».
const FOTO_INICIO = { src: 'inicio-coliseo.webp', alt: 'El Coliseo de Roma visto desde el Palatino', credito: 'Foto: Livioandronico2013 · CC BY-SA 4.0' };
function renderHomeEmpty() {
  // v58.62 (dibujo de Franco del 29/12/2026): título, foto real del Coliseo (guardada en la app: se ve sin conexión), un solo botón y los 3 pasos. Tocar la foto hace lo mismo que
  // el botón (hasta la v58.61 todo el recuadro era el botón); el crédito es un enlace aparte, por eso el toque va en la imagen y no en el recuadro.
  const b = borrador();   // v58.70: un viaje a medio armar (en el celular) se puede seguir desde acá
  const paso = (n, t) => `<li><span class="num" aria-hidden="true">${n}</span><span>${t}</span></li>`;
  $('#pbody').innerHTML = `
  <section class="hero none" id="hero">
    <div class="herotxt"><h2>Planificá tu viaje a tu manera y en menos tiempo.</h2>
      <p>${b ? `Quedó a medio armar: <b>${esc(borradorTxt(b))}</b>` : 'Elegí tus destinos y fechas para empezar.'}</p></div>
    <figure class="startfoto"><img src="${FOTO_INICIO.src}" alt="${FOTO_INICIO.alt}" width="1080" height="675" decoding="async" onclick="App.planTrip()" onerror="this.closest('figure').remove()">
      <figcaption><a href="legal/acerca.html#fotos" target="_blank" rel="noopener">${FOTO_INICIO.credito}</a></figcaption></figure>
    <button class="choice go startgo" data-go="define" onclick="App.planTrip()"><span class="chtx"><b>${b ? 'Seguir con tu viaje' : 'Crear viaje'}</b></span>${ic('arrow-right', 20, 'chch')}</button>
    ${b ? '<button type="button" class="link startnew" id="empezar" onclick="App.planNuevo()">Empezar de nuevo</button>' : ''}
  </section>
  <section class="whatnext" id="quesigue" aria-label="Tu viaje en 3 pasos"><h3>Tu viaje en 3 pasos</h3>
    <ol>${paso(1, 'Elegí destino y fechas')}${paso(2, 'Elegí cómo planificar')}${paso(3, 'Organizá tu itinerario')}</ol>
  </section>`;
}
function renderHome() {
  if (noTrip()) { renderHomeEmpty(); return; }
  // v58.48 (dibujo de Franco del 23/12/2026): con lugares cargados: primero «Ver mi itinerario», las dos opciones más chicas, «Resumen del viaje» en tres columnas y «Siguiente paso».
  // v58.62 (dibujo de Franco del 29/12/2026): con el viaje creado y todavía sin lugares es el «Paso 2 de 3»: el título son las ciudades («Roma, Italia»), la foto va limpia
  // (el título afuera, el crédito debajo) y solo se elige cómo planificar. Ahí no van «Resumen del viaje» (los días ya están arriba y lo demás está vacío) ni «Presupuesto»
  // (sigue en «Mi viaje»). Las dos opciones pasan a llamarse «Planificación inteligente» y «Planificación manual» en toda la app.
  const f = tripFacts(), c = S.trip.city, u = cityPhotoOf(c), has = f.places > 0, ns = has ? nextStep(f) : null;
  const stat = (key, cls, icon, txt, act) => `<button class="sumcol" data-sum="${key}" onclick="${act}"><span class="sumic ${cls}">${ic(icon, 20)}</span><b>${txt}</b></button>`;
  const varias = f.legs.length > 1, dias = diasTxt(f.spanDays);   // v58.62: los mismos días con el viaje vacío y con lugares (antes, con lugares, las jornadas: un día compartido contaba dos veces)
  // sin hotel no es una alerta (puede no estar reservado todavía): invita a cargarlo, sin color de aviso (v58.62; antes «Falta hotel» en naranja)
  const hotel = !f.noHotel ? (varias ? 'Hoteles cargados' : 'Hotel cargado') : f.noHotel === 1 ? 'Agregar hotel' : `Agregar ${f.noHotel} hoteles`;
  const choice = (cls, go, act, icon, title, sub) => `<button class="choice ${cls}" data-go="${go}" onclick="${act}"><span class="chic">${ic(icon, has ? 22 : 30)}</span><span class="chtx"><b>${title}</b>${has ? '' : `<small>${sub}</small>`}</span>${ic('chevron-right', 18, 'chch')}</button>`;
  const credito = '<span class="herocredit">Foto: Wikimedia Commons</span>';
  const hero = has ? `<section class="hero" id="hero">${u ? heroImg(u) : ''}<div class="herofade"></div>
    <div class="herotxt"><h2>Tu viaje a ${esc(f.title)}</h2>
      <p>${f.range} · ${dias} · ${f.places} lugar${f.places === 1 ? '' : 'es'}</p>
    </div>
    ${u ? credito : ''}</section>`
    : `<section class="hero clean" id="hero">
    <div class="herotxt"><h2>${esc(f.head)}</h2>
      <p>${f.rangeLong} · ${diasTxt(f.spanDays)}</p>
    </div>
    <div class="herofoto">${u ? heroImg(u) : ''}</div>${u ? credito : ''}</section>`;
  $('#pbody').innerHTML = `
  ${hero}
  <div id="livebar">${liveBarHtml()}</div>
  ${borradorHtml()}
  ${has ? `<button class="choice go seeplan" id="seeplan" data-go="see" onclick="App.tab('trip')"><span class="chic">${ic('briefcase', 30)}</span><span class="chtx"><b>Ver mi itinerario</b><small>Día por día, con horarios y recorridos.</small></span>${ic('chevron-right', 18, 'chch')}</button>` : ''}
  <section class="howplan${has ? ' mini' : ''}" id="howplan">${has ? '<h3>¿Cómo querés armar tu viaje?</h3>' : `${pasoHtml(2)}<h3>Elegí cómo planificar tu viaje</h3>`}
    <div class="herochoices">
      ${choice('smart', 'smart', 'App.wizard()', 'sparkles', 'Planificación inteligente', wzPausado() ? 'Seguí donde la dejaste.' : 'Generá un itinerario adaptado a tus preferencias.')}
      ${choice('manual', 'manual', 'App.organize()', 'calendar-days', 'Planificación manual', 'Elegí tus visitas y organizá cada día.')}
    </div></section>
  ${has ? `<div class="card sumcard"><h3>${ic('chart-no-axes-column-increasing', 18)} Resumen del viaje</h3>
    <div class="sumcols">
      ${stat('days', 'g', 'calendar-days', dias, "App.tab('dest')")}
      ${stat('places', 'n', 'map-pin', `${f.places} lugar${f.places === 1 ? '' : 'es'}`, "App.tab('trip')")}
      ${stat('hotel', 'o', 'bed-double', hotel, f.noHotel ? 'App.hotelNext()' : "App.tab('dest')")}
    </div>
  </div>
  ${budgetMini()}` : ''}
  <div id="nextbook">${nextBookHtml()}</div>
  ${ns ? `<button class="nextstrip" onclick="${ns.act}" aria-label="${esc(ns.btn)}"><span class="nxic">${ic(ns.icon, 22)}</span><span class="nxbody"><b>Siguiente paso</b><small>${ns.title}</small></span><span class="nxgo">${ic('arrow-right', 20)}</span></button>` : ''}`;
  budgetRates();   // también con el viaje vacío (sin la tarjeta de Presupuesto a la vista): la cotización del día la usan los precios de las fichas y «Mi viaje»
  if (!u) loadCityPhoto(c).then(url => { const h = $('#hero'); if (url && h && UI.tab === 'home' && S.trip.city === c && !h.querySelector('.heroimg')) { (h.querySelector('.herofoto') || h).insertAdjacentHTML('afterbegin', heroImg(url)); h.insertAdjacentHTML('beforeend', credito); } });
}

/* ---------------- PERFIL ---------------- */
// Lo personal: la cuenta, Mis viajes y el estilo de viaje. Se entra por la «F» de arriba (con sesión), por «Mi cuenta», «Mis viajes» y «Preferencias de viaje» de Ajustes, o por la tarjeta «Preferencias» de Inicio.
// Las preferencias que marcaste, una por fila. Tocá una fila para cambiarla.
const MOVE_SHORT = { publico: 'Transporte público', taxi: 'Taxi o app', auto: 'Auto' };   // v58.56; v58.57: el auto
function renderProfile() {
  const p = S.prefs, own = !!S.cityPrefs[S.trip.city];
  const chips = INTEREST_CATS.map(c => { const on = p.interests[c] > 0; return `<span class="ichip ${on ? 'on' : ''}">${on ? ic('check', 13) : ''}${INTEREST_LABEL[c]} · ${p.interests[c]}</span>`; }).join('');
  const row = (k, icon, label, val) => `<button class="prow" onclick="App.editPref('${k}')"><span class="pic">${ic(icon, 22)}</span><span class="ptx"><b>${label}</b></span><span class="vchip">${val}${ic('chevron-down', 14)}</span>${ic('chevron-right', 18, 'pch')}</button>`;
  $('#pbody').innerHTML = `
  ${UI.profBack === 'cuenta'
    ? `<div class="pagehead back"><button class="backbtn" onclick="App.profBack()" aria-label="Volver a Cuenta">${ic('chevron-left', 22)}</button><h2>Tu perfil de viaje</h2></div>`
    : '<div class="pagehead"><h2>Tu perfil de viaje</h2></div>'}
  ${auth.current() ? AUI.accountCard(auth.current()) : ''}
  ${tripsCard()}
  <h3 class="sech" id="estilo">Mi estilo de viaje</h3>
  <div class="pwelcome"><span class="pic">${ic('sliders-horizontal', 22)}</span><p>Personalizá tus preferencias para que el itinerario se adapte mejor a vos.</p></div>
  ${own ? `<div class="pfnote own">Para <b>${esc(city().name)}</b> usás preferencias propias. <button class="link" onclick="App.editTripPrefs()">Ver</button> · <button class="link" onclick="App.useGeneral()">Usar las generales</button></div>` : ''}
  <div class="plist">
    <button class="prow pint" onclick="App.editPref('int')"><span class="prowtop"><span class="pic">${ic('heart', 22)}</span><span class="ptx"><b>Tus intereses</b></span>${ic('chevron-right', 18, 'pch')}</span><span class="ichips">${chips}</span></button>
    ${row('pace', 'timer', 'Ritmo de viaje', PACE_TXT[p.pace])}
    ${row('fit', 'person-standing', 'Preferencia de caminata', fitnessText(p.fitness))}
    ${row('prio', 'train-front', 'Preferencia de movilidad', PRIO_TXT[p.priority])}
    ${row('move', MOVE_ICON[moveMode(p)], '¿Cómo te vas a mover?', MOVE_SHORT[moveMode(p)])}
  </div>
  <button class="prow pplan" onclick="App.wizard()"><span class="pic">${ic('sparkles', 22)}</span><span class="ptx"><b>Planificación inteligente</b><small>Usa estas preferencias para generar tu itinerario.</small></span>${ic('chevron-right', 18, 'pch')}</button>
  ${noTrip() ? '' : `<p style="text-align:center"><button class="link" onclick="App.editTripPrefs()">Preferencias distintas por ciudad</button></p>`}`;
  loadTripCovers();
}

/* ---------------- AJUSTES ---------------- */
// La app en sí (idioma, moneda, sin conexión, copia de seguridad, avisos) y la ayuda (diagnóstico, qué es Belanco, términos y privacidad).
// Lo personal (la cuenta, Mis viajes, el estilo de viaje) está en Perfil, detrás de la «F» de arriba. Las filas llevan data-row para encontrarlas.
const LEGAL = [['acerca', 'info', 'Acerca de Belanco', 'Qué es y cómo ganamos dinero'], ['terminos', 'file-text', 'Términos de uso', 'Reglas para usar la app'], ['privacidad', 'shield-check', 'Política de privacidad', 'Qué datos se guardan y dónde']];
function srow(key, icon, label, sub, act, chip = '', chipId = '') {
  return `<button class="prow" data-row="${key}" onclick="${act}"><span class="pic">${ic(icon, 22)}</span><span class="ptx"><b>${label}</b>${sub ? `<small>${sub}</small>` : ''}</span>${chip ? `<span class="vchip" ${chipId ? `id="${chipId}"` : ''}>${chip}</span>` : ''}${ic('chevron-right', 18, 'pch')}</button>`;
}
// v58.15: Ajustes en dos niveles. La primera pantalla tiene 4 botones y cada uno abre su tema (UI.setPage), con una flecha para volver.
// Al tocar «Ajustes» en la barra de abajo se vuelve siempre a la primera pantalla (App.tab). Desde Cuenta, «Mi cuenta», «Mis viajes» y
// «Preferencias de viaje» abren Perfil con una flecha que vuelve a Cuenta (UI.profBack); la «F» abre Perfil sin flecha.
const SET_PAGES = [
  ['cuenta', 'user-round', 'Cuenta', 'Tu perfil, viajes y preferencias'],
  ['app', 'smartphone', 'Aplicación', 'Idioma, sin conexión y notificaciones'],
  ['moneda', 'coins', 'Moneda y precios', 'Moneda, precios y presupuesto'],
  ['ayuda', 'life-buoy', 'Ayuda e información', 'Soporte, acerca de Belanco y más']];
function renderSettings() {
  const me = auth.current(), pg = SET_PAGES.find(x => x[0] === UI.setPage);
  const head = t => `<div class="pagehead back"><button class="backbtn" onclick="App.setPage(null)" aria-label="Volver a Ajustes">${ic('chevron-left', 22)}</button><h2>${t}</h2></div>`;
  let html;
  if (!pg) {
    html = `<div class="pagehead"><h2>Ajustes</h2></div>
  <div class="plist">
    ${SET_PAGES.map(([k, icon, t, sub]) => `<button class="prow" data-sub="${k}" onclick="App.setPage('${k}')"><span class="pic">${ic(icon, 22)}</span><span class="ptx"><b>${t}</b><small>${sub}</small></span>${ic('chevron-right', 18, 'pch')}</button>`).join('')}
  </div>`;
  } else if (pg[0] === 'cuenta') {
    html = `${head(pg[2])}
  <div class="plist">
    ${srow('account', 'user-round', 'Mi cuenta', me ? `<span class="trunc">${esc(me.name)} · ${esc(me.email)}</span>` : 'Sin cuenta · ingresá o creá una', "App.cuentaGo('account')")}
    ${srow('trips', 'briefcase', 'Mis viajes', 'Abrí, duplicá o eliminá tus viajes', "App.cuentaGo('misviajes')")}
    ${srow('travelprefs', 'sliders-horizontal', 'Preferencias de viaje', 'Caminar, ritmo, movilidad e intereses', "App.cuentaGo('estilo')")}
  </div>`;
  } else if (pg[0] === 'app') {
    html = `${head(pg[2])}
  <div class="plist">
    ${srow('lang', 'languages', 'Idioma', '', "App.appInfo('lang')", 'Español')}
    ${srow('offline', 'wifi-off', 'Sin conexión', 'Qué funciona sin internet', "App.appInfo('off')", offlineSupported() ? 'Revisando…' : 'No disponible', 'offchip')}
    ${srow('backup', 'download', 'Copia de seguridad', 'Guardá o restaurá tus viajes', "App.appInfo('bak')")}
    ${srow('notif', 'bell', 'Notificaciones', 'Avisos en tu teléfono', "App.appInfo('not')", 'Próximamente')}
  </div>`;
  } else if (pg[0] === 'moneda') {
    html = `${head(pg[2])}${currencyCard()}`;
  } else {
    html = `${head(pg[2])}
  <div class="plist">
    ${srow('diag', 'wrench', 'Diagnóstico técnico', 'Para pedir ayuda', "App.appInfo('diag')")}
    ${LEGAL.map(([k, icon, t, sub]) => `<a class="prow" href="legal/${k}.html" target="_blank" rel="noopener"><span class="pic">${ic(icon, 22)}</span><span class="ptx"><b>${t}</b><small>${sub}</small></span>${ic('chevron-right', 18, 'pch')}</a>`).join('')}
  </div>
  <p class="small" style="text-align:center;margin:6px 0 0">Belanco · versión ${APP_VERSION}</p>`;
  }
  $('#pbody').innerHTML = html;
  appCardLoad();
}

/* ---------------- MIS VIAJES (Perfil) ---------------- */
// Un viaje guardado (el abierto o cualquier otro) resumido para la lista
function tripInfo(e) {
  const st = tripState(e.id);
  if (!st || !st.trip || !Array.isArray(st.trip.legs) || !st.trip.legs.length) return null;
  const legs = [...st.trip.legs].sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end));
  const names = [...new Set(legs.map(l => cityName(l.city)))];
  const start = legs[0].start, end = legs.reduce((m, l) => (l.end > m ? l.end : m), legs[0].end);
  const days = buildJourneys(legs).length;     // los mismos «días» que se ven en Inicio
  const placed = new Set((st.assign || []).filter(a => a.day < days).map(a => a.id)).size;
  const t = todayIso();
  const status = end < t ? ['done', 'Viaje finalizado'] : start <= t ? ['live', 'Viaje en curso'] : placed ? ['next', 'Próximo viaje'] : ['prep', 'En preparación'];
  const d0 = new Date(start + 'T12:00:00'), mo = d0.toLocaleDateString('es', { month: 'long' });
  return { id: e.id, active: e.active, custom: !!e.name, name: e.name || joinNames(names), names, cities: legs.map(l => l.city),
    when: `${mo.charAt(0).toUpperCase() + mo.slice(1)} ${d0.getFullYear()}`, days, placed, status };
}
const tripCoverHtml = c => { const u = cityPhotoOf(c); return u ? `<img src="${esc(u)}" alt="" decoding="async" loading="lazy" onerror="this.remove()">` : ic('map-pin', 22); };
function tripsCard() {
  const rows = realTrips().map(tripInfo).filter(Boolean);
  return `<div class="card mytrips" id="misviajes"><h3>${ic('briefcase', 18)} Mis viajes</h3>
    ${rows.length ? '' : '<p class="small" style="margin:0 0 12px">Todavía no tenés ningún viaje. Creá el primero cuando quieras.</p>'}
    <div class="trips">${rows.map(r => `<button class="trow ${r.active ? 'on' : ''}" onclick="App.tripMenu('${r.id}')">
      <span class="tcover" data-city="${r.cities[0]}">${tripCoverHtml(r.cities[0])}</span>
      <span class="ttx"><b>${esc(r.name)}${r.active ? '<i class="tnow">Abierto</i>' : ''}</b><small>${r.when} · ${r.days} día${r.days === 1 ? '' : 's'}</small><em class="tst ${r.status[0]}">${r.status[1]}</em></span>
      ${ic('chevron-right', 18, 'pch')}</button>`).join('')}</div>
    <button class="btn block" onclick="App.newTrip()">${ic('plus', 16)} Crear nuevo viaje</button></div>`;
}
// Las portadas que todavía no están guardadas se piden una vez por ciudad y se ponen en todos los viajes que la usan
function loadTripCovers() {
  const pend = [...new Set([...document.querySelectorAll('.tcover[data-city]')].filter(el => !el.querySelector('img')).map(el => el.dataset.city))];
  pend.forEach(c => loadCityPhoto(c).then(url => {
    if (!url) return;
    document.querySelectorAll('.tcover[data-city="' + c + '"]').forEach(el => { if (!el.querySelector('img')) el.innerHTML = tripCoverHtml(c); });
  }));
}
// Lo que se hace al tocar un viaje de la lista: abrirlo, cambiarle el nombre, duplicarlo o eliminarlo
let TM = null;
function openTripMenu(id, mode = 'menu') {
  const e = tripEntries().find(x => x.id === id), r = e && tripInfo(e);
  if (!r) return;
  TM = { id, mode, name: r.name, custom: r.custom };
  const sub = `${r.custom ? esc(r.names.join(', ')) + ' · ' : ''}${r.when} · ${r.days} día${r.days === 1 ? '' : 's'}`;
  const only = realTrips().length < 2;
  let body;
  if (mode === 'rename') body = `<h2>Cambiar nombre</h2>
    <label class="field"><span>Nombre del viaje</span><input id="tname" type="text" maxlength="60" value="${esc(r.custom ? r.name : '')}" placeholder="${esc(joinNames(r.names))}" onkeydown="if(event.key==='Enter')App.tripRenameOk()"></label>
    <p class="small" style="margin-top:-4px">Si lo dejás vacío, se usa el nombre de las ciudades.</p>
    <div class="stack"><button class="btn block" onclick="App.tripRenameOk()">Guardar</button><button class="btn block line" onclick="App.tripMenu('${id}')">Cancelar</button></div>`;
  else if (mode === 'delete') body = `<h2>¿Eliminar este viaje?</h2>
    <p class="small"><b>${esc(r.name)}</b>: se borran sus lugares, alojamientos y entradas de prueba. No se puede deshacer.${only ? ' Es tu único viaje: después arrancás uno de cero.' : ''}</p>
    <div class="stack"><button class="btn block dng" onclick="App.tripDeleteOk()">Eliminar viaje</button><button class="btn block line" onclick="App.tripMenu('${id}')">Cancelar</button></div>`;
  else body = `<h2>${esc(r.name)}</h2><p class="small" style="margin-top:0">${sub}</p>
    <div class="stack">
      ${r.active ? `<button class="btn block" onclick="App.close();App.tab('home',true)">Ir a mi viaje</button>` : `<button class="btn block" onclick="App.tripOpen('${id}')">Abrir este viaje</button>`}
      <button class="btn block line" onclick="App.tripRename()">Cambiar nombre</button>
      <button class="btn block line" onclick="App.tripDup()">Duplicar</button>
    </div>
    <p style="text-align:center;margin:14px 0 0"><button class="link danger" onclick="App.tripDel()">Eliminar viaje</button></p>`;
  openModal(body, 'pop');
}
// Lo que cambia en la pantalla cuando se abre otro viaje (o se borra el abierto y pasa a abrirse otro)
function afterTripSwitch() {
  otroViaje();   // (v58.70: el viaje nuevo a medio armar, NT, no depende del que está abierto: mirar otro no lo borra)
  PF = null; PL = null; UI.pickPlace = false; UI.resumeWz = null; UI.xf = emptyX();
  syncTrip(); applyCity(S.trip.city); upgradeBudget();
  UI.view = 'all'; UI.ticketDay = 0; UI.tab = 'home'; UI.backTab = null; UI.sheet = false; UI.sel = null; UI.hover = null; UI.q = ''; UI.cityFilter = null; UI.hotelEditing = false; UI.pickHotel = false; cancelHotelSearch();
  if (fixClosed()) save();
  closeModal(true); goToCity(); refresh({ fit: S.assign.length > 0 });
  completeOrphans();
}
let SWITCHING = null, BUSY_DEL = false, EXPLORING = null;
async function switchToTrip(id) {
  if (SWITCHING === id) return;   // un segundo toque mientras baja la ciudad no abre dos veces
  SWITCHING = id;
  try {
    const st = tripState(id);
    const need = st ? await needCities(st, { retry: () => switchToTrip(id) }) : { ok: true, unknown: [] };   // v58.8: las ciudades del viaje, antes de abrirlo
    if (!need.ok) return;
    const prev = S.customWalks.slice(), prevMine = (S.myPlaces || []).slice();
    prev.forEach(c => unregisterCustomWalk(c.id)); unregMine(prevMine);
    if (!openTrip(id)) { prev.forEach(registerCustomWalk); prevMine.forEach(registerMyPlace); closeModal(true); toast('No se pudo abrir ese viaje'); return; }
    afterTripSwitch();
    const r = tripInfo(tripEntries().find(x => x.active));
    toast(`Abriste «${r ? r.name : 'tu viaje'}»`);
    if (need.unknown.length) setTimeout(unknownNotice, 500);
  } finally { SWITCHING = null; }
}
// Perfil → Preferencias distintas por ciudad (no cambia)
// Cambiar una sola preferencia desde el Perfil
let PE = null;
function openPrefEdit(kind) {
  const p = S.prefs; PE = kind;
  const T = { fit: ['Preferencia de caminata', 'Elegí cuánto te gusta caminar: con eso calculamos tramos y jornadas.'], pace: ['Ritmo de viaje', 'Cuántas visitas te conviene hacer por día.'], prio: ['Preferencia de movilidad', 'Cuándo preferís usar transporte público en vez de caminar.'], move: ['¿Cómo te vas a mover?', 'Lo que se camina lo sigue decidiendo tu preferencia de caminata.'], int: ['Tus intereses', 'Cuanto más te interese algo, más lugares así te sugerimos.'] }[kind];
  const body = kind === 'fit' ? fitBlockHtml(p)
    : kind === 'pace' ? tiles('pf_pace', PACE_TXT, p.pace, PACE_ICON)
    : kind === 'prio' ? tiles('pf_prio', PRIO_TXT, p.priority, {}, PRIO_HINT, 'onchange="App.fitInput()"')
    : kind === 'move' ? moveBlockHtml(p)
    : `${SCALE_HINT}<div class="irows">${INTEREST_CATS.map(c => `<div class="irow"><span class="il">${INTEREST_ICON[c]} ${INTEREST_LABEL[c]}</span>${seg6('int_' + c, p.interests[c])}</div>`).join('')}</div>`;
  openModal(`<h2>${T[0]}</h2><p class="small">${T[1]}</p>${body}<div class="stack" style="margin-top:16px"><button class="btn block" onclick="App.savePref()">Guardar</button><button class="btn block line" onclick="App.close()">Cancelar</button></div>`, 'wide');
  if (kind === 'fit') fitInput();
}
function savePref() {
  const p = clonePrefs(S.prefs), val = (n, d) => (document.querySelector(`input[name=${n}]:checked`) || {}).value || d;
  if (PE === 'fit') p.fitness = +$('#pf_fit').value || 6;
  else if (PE === 'pace') p.pace = val('pf_pace', p.pace);
  else if (PE === 'prio') p.priority = val('pf_prio', p.priority);
  else if (PE === 'move') { const m = val('pf_move', null); if (MOVE_TXT[m]) p.move = m; }   // la ventana es solo esta pregunta: «Guardar» es elegir lo que se ve
  else INTEREST_CATS.forEach(c => { p.interests[c] = level(val('int_' + c, p.interests[c]), p.interests[c]); });
  PE = null; S.prefs = p;
  applyInterestFilters(prof()); if (!save()) return; closeModal(true); refresh(); okToast('Preferencias guardadas');
}

/* ---------------- PRESUPUESTO (v38) ---------------- */
// Trae la cotización (como mucho una vez cada 12 horas) y, si llegó una nueva, corrige la tarjeta de presupuesto que se ve
function budgetRates() {
  const before = getRates().fetched;
  refreshRates().then(r => { if (r.fetched !== before) { const c = $('#budcard'); if (c) c.outerHTML = budgetMini(); } });
}
// Tres estados que nunca se mezclan: estimado, reservado y pagado
const BCOL = { pagado: '#0F766E', reservado: '#1971C2', estimado: '#E8A33D' };
const SNAME = Object.fromEntries(B_STATUS);
const bm = (v, cur) => fmtExact(v, cur);     // importes exactos, con centavos
// La cotización de cuando algo se pagó: se conserva si no cambió el pago; si recién ahora se marca como pagado, es la de hoy (si hay una real guardada)
const fxFor = (prev, next) => next.status !== 'pagado' ? null : prev && prev.status === 'pagado' && prev.fx && prev.amount === next.amount && prev.cur === next.cur ? prev.fx : fxNow();
// v58.56: a las líneas del presupuesto se suman los taxis del itinerario, una línea por día («Transporte · estimado», por vehículo). No entran en el tope de entradas.
const taxiLines = () => lineasDeTaxi(PLANS, jCity, S.budget.people || 1);
function bData() { const cur = getDisplayCur(), rates = getRates(), ls = [...budgetLines(), ...taxiLines()]; return { cur, rates, ls, sm: summarize(ls, cur, rates) }; }
const bAvail = (B, cur, rates) => (B.amount ? convert(B.amount, B.cur, cur, rates) : 0);
const bChips = (t, cur, approx) => ['pagado', 'reservado', 'estimado'].map(k => `<span class="bchip s-${k}"><i></i>${SNAME[k]} <b>${approx ? '≈ ' + fmtMoney(t[k], cur) : bm(t[k], cur)}</b></span>`).join('');
// Barra con las tres partes (pagado, reservado, estimado). Si hay presupuesto disponible, una marca muestra hasta dónde llega.
function bBar(t, limit) {
  const sc = Math.max(t.total, limit || 0) || 1;
  const seg = ['pagado', 'reservado', 'estimado'].map(k => (t[k] > 0 ? `<i class="s-${k}" style="width:${(t[k] / sc * 100).toFixed(2)}%"></i>` : '')).join('');
  const mark = limit && t.total > limit ? `<s style="left:${(limit / sc * 100).toFixed(2)}%"></s>` : '';
  return `<div class="bbar" role="img" aria-label="Pagado ${Math.round(t.pagado)}, reservado ${Math.round(t.reservado)}, estimado ${Math.round(t.estimado)}">${seg}${mark}</div>`;
}
// Resumen corto (Inicio y Mi viaje): total, los tres estados y cuánto queda
function budgetMini() {
  const { cur, rates, sm } = bData(), B = S.budget, t = sm.total, empty = !sm.n && !B.amount, av = bAvail(B, cur, rates);
  const sub = empty ? 'Sumá tus gastos y tu presupuesto.'
    : !B.amount ? 'Cargá tu presupuesto disponible.'
    : av >= t.total ? `Te quedan <b>${bm(av - t.total, cur)}</b> de ${bm(av, cur)}` : `<b class="warn">Te pasás por ${bm(t.total - av, cur)}</b> (tenés ${bm(av, cur)})`;
  return `<button class="card budcard" id="budcard" onclick="App.budget()">
    <span class="budtop"><span class="budic">${ic('wallet', 22)}</span><span class="budtx"><b>Presupuesto</b><small>${sub}</small></span>${empty ? '' : `<span class="budtot" title="Aproximado">≈ ${fmtMoney(t.total, cur)}</span>`}${ic('chevron-right', 14, 'qch')}</span>
    ${empty ? '' : `${bBar(t, av)}<span class="bchips">${bChips(t, cur, true)}</span>`}</button>`;
}
// Una línea de gasto dentro de un día
function bLine(l, cur, rates) {
  const v = convert(l.amount, l.cur, cur, rates), orig = l.cur !== cur ? fmtMoney(l.amount, l.cur) : '';
  const note = [l.orphan ? 'Fuera del itinerario: su día ya no existe' : '', l.src === 'place' ? `Visita${l.qty > 1 ? ' · ' + l.qty + ' personas' : ''}` : l.src === 'ticket' ? `Entrada${l.qty > 1 ? ' × ' + l.qty : ''}` : l.src === 'transfer' ? 'Traslado' : l.src === 'taxi' ? `${l.qty} ${l.qty === 1 ? 'tramo' : 'tramos'} del itinerario${l.veh > 1 ? ' · ' + l.veh + ' taxis' : ''}` : '', orig && `(${orig})`].filter(Boolean).join(' ');
  const edit = l.src === 'manual' ? `<button class="bledit" data-id="${esc(l.id)}" onclick="App.bItem(this.dataset.id)" aria-label="Editar gasto">${ic('pencil', 14)}</button>` : '';
  return `<li class="bln"><span class="blc">${ic(catOf(l.cat)[2], 15)}</span><span class="blt">${esc(l.title)}${note ? `<small>${esc(note)}</small>` : ''}</span><span class="blr"><b class="blv">${bm(v, cur)}</b><span class="bst s-${l.status}">${SNAME[l.status]}</span></span>${edit}</li>`;
}
// Qué cotización se usó para los pagos (costo del día de pago vs equivalente de hoy) y si el total es parcial por falta de precios
const noteFx = sm => (sm.hist || sm.eq ? `<p class="small" style="margin:6px 0 0">${ic('info', 13)} ${sm.hist ? `${sm.hist} pago${sm.hist === 1 ? '' : 's'} en otra moneda se muestra${sm.hist === 1 ? '' : 'n'} al cambio del día en que se marcó como pagado, así no cambia con la cotización.` : ''} ${sm.eq ? `${sm.eq} pago${sm.eq === 1 ? '' : 's'} se muestra${sm.eq === 1 ? '' : 'n'} como equivalente al cambio de hoy (no hay cotización del día del pago) y puede variar.` : ''}</p>` : '');
const noteUnknown = () => { const n = unknownPrices(); return n ? `<p class="small" style="margin:6px 0 0">${ic('triangle-alert', 13)} ${n} entrada${n === 1 ? '' : 's'} o lugar${n === 1 ? '' : 'es'} no tiene${n === 1 ? '' : 'n'} precio cargado: el total es parcial. Un importe de 0 significa gratis; un campo vacío, que no se sabe.</p>` : ''; };
function openBudget(keep) {
  if (noTrip()) { askTrip('Para llevar el presupuesto necesitás tu viaje: de ahí salen los días, las entradas y los traslados.'); return; }
  const sc = keep && $('#modal') ? $('#modal').scrollTop : 0;
  const { cur, rates, ls, sm } = bData(), B = S.budget, t = sm.total, av = bAvail(B, cur, rates), K = S.trip.days;
  const open = UI.bOpen || (UI.bOpen = new Set());
  const rnote = rates.approx ? 'Cotización aproximada: se actualiza cuando hay conexión.' : `Cotización de referencia del ${new Date(rates.date + 'T12:00:00').toLocaleDateString('es', { day: 'numeric', month: 'long' })}.`;
  const left = av - t.total;
  const catRows = B_CATS.map(([k, name, icon]) => { const c = sm.cat[k]; return `<div class="bcat ${c.total ? '' : 'nil'}"><span class="bci">${ic(icon, 18)}</span><span class="bct"><b>${name}</b>${c.total ? `<small>${['pagado', 'reservado', 'estimado'].filter(s => c[s] > 0).map(s => `${SNAME[s]} ${bm(c[s], cur)}`).join(' · ')}</small>` : '<small>Sin gastos todavía</small>'}</span><b class="bcv">${c.total ? bm(c.total, cur) : '—'}</b></div>`; }).join('');
  const dayRows = [...Array(K)].map((_, k) => {
    const d = sm.day[k], mine = ls.filter(l => l.day === k);
    const head = `<span class="swatch" style="background:${dayColor(k)}"></span><span class="bdt"><b>${dlab(k)}</b><small>${isMulti() ? esc(cityName(jCity(k))) + ' · ' : ''}${dayShort(k)}</small></span><b class="bcv">${d ? bm(d.total, cur) : '—'}</b>`;
    if (!d) return `<div class="bday nil">${head}</div>`;
    return `<details class="bday" ${open.has(k) ? 'open' : ''} ontoggle="App.bTog(${k}, this.open)"><summary>${head}</summary>
      <div class="bchips sm">${['pagado', 'reservado', 'estimado'].filter(s => d[s] > 0).map(s => `<span class="bchip s-${s}"><i></i>${SNAME[s]} <b>${bm(d[s], cur)}</b></span>`).join('')}</div>
      <ul class="blns">${mine.map(l => bLine(l, cur, rates)).join('')}</ul></details>`;
  }).join('');
  const free = ls.filter(l => l.day < 0);
  const freeRow = free.length ? `<details class="bday" ${open.has(-1) ? 'open' : ''} ontoggle="App.bTog(-1, this.open)"><summary><span class="swatch" style="background:#94A3B8"></span><span class="bdt"><b>Todo el viaje</b><small>Sin un día en particular</small></span><b class="bcv">${bm(sm.none.total, cur)}</b></summary>
      <div class="bchips sm">${['pagado', 'reservado', 'estimado'].filter(s => sm.none[s] > 0).map(s => `<span class="bchip s-${s}"><i></i>${SNAME[s]} <b>${bm(sm.none[s], cur)}</b></span>`).join('')}</div>
      <ul class="blns">${free.map(l => bLine(l, cur, rates)).join('')}</ul></details>` : '';
  openModal(`<h2>${ic('wallet', 22)} Presupuesto</h2>
    <p class="small">Todo en <b>${CUR_SYM[cur]}</b>. ${rnote} <button class="link" onclick="App.bRates()">${ic('refresh-cw', 12)} Actualizar</button></p>
    <div class="bcurseg"><span class="small">Mostrar en</span><div class="mini-seg" role="group" aria-label="Moneda">${DISPLAY.map(k => `<button class="${k === cur ? 'on' : ''}" onclick="App.setCur('${k}')">${CUR_SYM[k]} ${k === 'USD' ? 'Dólar' : 'Euro'}</button>`).join('')}</div></div>
    <div class="row bsetup">
      <label class="field">Presupuesto disponible<span class="bamt"><em>${CUR_SYM[cur]}</em><input id="bAmt" type="number" inputmode="decimal" min="0" step="any" placeholder="Opcional" value="${B.amount ? +av.toFixed(2) : ''}" onchange="App.bAmount()"></span></label>
      <div class="field"><span>Personas que viajan</span><div class="bstep"><button onclick="App.bPeople(-1)" aria-label="Menos personas" ${B.people <= 1 ? 'disabled' : ''}>${ic('minus', 16)}</button><b id="bPeople">${B.people}</b><button onclick="App.bPeople(1)" aria-label="Más personas" ${B.people >= 20 ? 'disabled' : ''}>${ic('plus', 16)}</button></div></div>
    </div>
    <div class="card bsum"><div class="bsumtop"><span class="small">Total del viaje</span><b class="btotal">${bm(t.total, cur)}</b></div>
      ${bBar(t, av)}
      <div class="bchips">${bChips(t, cur)}</div>
      ${B.amount ? `<p class="bleft ${left < 0 ? 'over' : ''}">${left >= 0 ? `${ic('circle-check', 16)} <span>Te quedan <b>${bm(left, cur)}</b> de tu presupuesto</span>` : `${ic('triangle-alert', 16)} <span>Te pasás por <b>${bm(-left, cur)}</b></span>`}</p>` : `<p class="small" style="margin:8px 0 0">Cargá cuánto tenés disponible y ves cuánto te queda.</p>`}
    </div>
    ${usaAuto(PLANS) ? `<p class="small bauto">${ic('car-front', 14)} <span>${esc(NOTA_PRESUPUESTO_AUTO)}</span></p>` : ''}
    <h3 class="sech">Por categoría</h3><div class="bcats">${catRows}</div>
    <h3 class="sech">Por día</h3><div class="bdays">${dayRows}${freeRow}</div>
    <p class="small" style="margin:8px 0 0">${ic('info', 13)} Se suma solo lo que cargás en tus entradas, tus visitas con precio (por persona × personas, sin las que hacés «solo por fuera»), tus traslados con costo y los tramos en taxi de tu itinerario (estimados, un taxi cada 4 personas). Lo demás lo agregás a mano.</p>
    ${noteFx(sm)}${noteUnknown()}
    <button class="btn block" style="margin-top:12px" onclick="App.bItem()">${ic('plus', 16)} Agregar gasto</button>
    <div class="paynote">${ic('info', 15)} <span>${NOTICE}</span></div>`, 'wide budmodal');
  UI.bud = true;
  if (sc) $('#modal').scrollTop = sc;
  if (!keep) refreshRates().then(r => { if (UI.bud && ($('#bAmt')) && (r.fetched !== rates.fetched)) openBudget(true); });
}
function bItem(id) {
  const it = id ? S.budget.items.find(x => x.id === id) : null, cur = getDisplayCur();
  UI.bud = false; UI.bf = it ? it.id : null;
  const dk = it ? expenseDay(it).k : -1;
  const days = [...Array(S.trip.days)].map((_, k) => `<option value="${k}" ${it && dk === k ? 'selected' : ''}>${esc(dlabC(k))} · ${dayShort(k)}</option>`).join('');
  openModal(`<h2>${ic('wallet', 22)} ${it ? 'Editar gasto' : 'Agregar gasto'}</h2>
    <label class="field">Qué es<input id="bfTitle" maxlength="60" placeholder="Hotel, cena, taxi…" value="${it ? esc(it.title) : ''}"></label>
    <div class="row"><label class="field">Categoría<select id="bfCat">${B_CATS.map(([k, n]) => `<option value="${k}" ${it && it.cat === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="field">Estado<select id="bfSt">${B_STATUS.map(([k, n]) => `<option value="${k}" ${(it ? it.status : 'estimado') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
    <div class="row"><label class="field">Importe<input id="bfAmt" type="number" inputmode="decimal" min="0" step="any" placeholder="0" value="${it ? it.amount : ''}"></label>
      <label class="field" style="max-width:130px">Moneda<select id="bfCur">${B_CURS.map(([k, n]) => `<option value="${k}" ${(it ? it.cur : cur) === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
    <label class="field">Día<select id="bfDay">${it && expenseDay(it).orphan ? '<option value="out" selected>Fuera del itinerario (su día ya no existe)</option>' : ''}<option value="">Todo el viaje</option>${days}</select></label>
    <p class="small" style="margin:0 0 10px"><b>Estimado</b>: lo que calculás gastar. <b>Reservado</b>: ya lo reservaste. <b>Pagado</b>: ya lo pagaste.</p>
    <div class="flag warn" id="bfErr" hidden></div>
    <div class="stack"><button class="btn block" onclick="App.bSave()">Guardar</button>
      ${it ? `<button class="btn block line dng" onclick="App.bDel()">Eliminar gasto</button>` : ''}
      <button class="btn block line" onclick="App.budget()">Volver al presupuesto</button></div>`, 'wide');
}
function bSave() {
  const amt = parseFloat(String($('#bfAmt').value || '').replace(',', '.'));
  if (!(amt > 0)) { const e = $('#bfErr'); e.hidden = false; e.innerHTML = ic('triangle-alert') + ' Poné un importe mayor a cero.'; return; }
  const dv = $('#bfDay').value, B = S.budget, prevIt = UI.bf ? B.items.find(x => x.id === UI.bf) : null;
  const rec = { id: UI.bf || 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4), cat: $('#bfCat').value, title: ($('#bfTitle').value || '').trim().slice(0, 60),
    amount: +amt.toFixed(2), cur: $('#bfCur').value, status: $('#bfSt').value, day: dv === '' || dv === 'out' ? null : +dv };
  // el día se guarda como tramo + posición + fecha (no como número, que cambia si se editan los tramos)
  const rf = rec.day != null ? refOfK(rec.day) : null;
  if (rf) { rec.ref = rf.ref; rec.date = rf.date; }
  else if (prevIt && dv === 'out') { if (prevIt.ref) rec.ref = prevIt.ref; if (prevIt.date) rec.date = prevIt.date; }   // sin tocar el día de un gasto que quedó fuera del itinerario
  const fx = fxFor(prevIt, rec); if (fx) rec.fx = fx;
  const isNew = !B.items.some(x => x.id === rec.id);
  if (isNew && B.items.length >= BUDGET_MAX) { const e = $('#bfErr'); e.hidden = false; e.innerHTML = ic('triangle-alert') + ` Llegaste al máximo de ${BUDGET_MAX} gastos por viaje. Podés editar o borrar los que ya cargaste.`; return; }
  const ok = tx(() => { const b = S.budget, i = b.items.findIndex(x => x.id === rec.id); if (i >= 0) b.items[i] = rec; else b.items.push(rec); });
  if (!ok) { const e = $('#bfErr'); e.hidden = false; e.innerHTML = ic('triangle-alert') + ' No se pudo guardar el gasto. Tus datos quedan acá para que lo vuelvas a intentar.'; return; }
  renderPanel(); openBudget(); toast('Gasto guardado');
}
function bDel() {
  const id = UI.bf; if (!id) return;
  openDialog({ icon: ic('trash-2', 24), title: '¿Eliminar este gasto?', text: 'Se saca del presupuesto.', yes: 'Eliminar', no: 'Cancelar', danger: true,
    onYes: () => { if (!tx(() => { S.budget.items = S.budget.items.filter(x => x.id !== id); })) return; renderPanel(); openBudget(); toast('Gasto eliminado'); } });
}
function bAmount() {
  const v = parseFloat(String($('#bAmt').value || '').replace(',', '.'));
  if (!tx(() => { const B = S.budget; B.amount = v > 0 ? +v.toFixed(2) : null; B.cur = getDisplayCur(); })) return;
  renderPanel(); openBudget(true);
}
function bPeople(n) { if (!tx(() => { const B = S.budget, antes = B.people; B.people = Math.max(1, Math.min(20, B.people + n)); S.autoPrefs.dayCap = rescaleCap(S.autoPrefs.dayCap, antes, B.people); })) return; renderPanel(); openBudget(true); }   // v58.49: el tope diario se guarda como total del grupo; se ajusta para que el valor POR PERSONA quede fijo
function setCur(c) { setDisplayCur(c); renderPanel(); if (UI.bud) openBudget(true); }
function bRates() { toast('Actualizando cotización…'); refreshRates(true).then(r => { if (UI.bud) openBudget(true); toast(r.approx ? 'Sin conexión: se usa una cotización aproximada' : 'Cotización actualizada'); }); }
function bTog(k, on) { const o = UI.bOpen || (UI.bOpen = new Set()); if (on) o.add(k); else o.delete(k); }
// Ajustes → Moneda y precios
function currencyCard() {
  const c = getDisplayCur();
  return `<div class="card pcur"><div class="pcurtx"><b>Mostrar precios y presupuesto en</b><small>${NOTICE}</small></div>
    <div class="mini-seg" role="group" aria-label="Moneda">${DISPLAY.map(k => `<button class="${k === c ? 'on' : ''}" onclick="App.setCur('${k}')">${CUR_SYM[k]} ${k === 'USD' ? 'Dólar' : 'Euro'}</button>`).join('')}</div></div>`;
}

/* ---------------- COMPARTIR, SIN CONEXIÓN Y COPIA DE SEGURIDAD (v39) ---------------- */
const MSG_LINK = { formato: 'Ese enlace está incompleto o dañado: pedile a quien te lo mandó que lo copie de nuevo.', navegador: 'Tu navegador es muy viejo para abrir este enlace: actualizalo, o pedile a quien te lo mandó el PDF.', grande: 'Ese enlace es demasiado grande para abrirlo.' };
const MSG_BAK = { formato: 'Ese archivo no es una copia de Belanco.', grande: 'El archivo es demasiado grande para ser una copia de Belanco.', vacio: 'La copia no tiene ningún viaje.' };
const tripTitle = () => { const e = tripEntries().find(x => x.active), r = e && tripInfo(e); return r ? r.name : 'Mi viaje'; };
const longDate = iso => new Date(iso + 'T12:00:00').toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
const hasStops = () => S.assign.some(a => a.day < S.trip.days);
let SH = { hotel: false, link: '' };

// El itinerario tal como se ve (días, paradas con hora, traslados): de acá salen el texto, el PDF y el enlace
function shareModel(withHotel) {
  const L = S.trip.legs, a = L[0].start, b = L.reduce((m, l) => (l.end > m ? l.end : m), L[0].end);
  const cities = [...new Set(L.map(l => cityName(l.city)))];
  const nDates = new Set(PLANS.map(p => jour(p.d).date)).size;
  const m = { title: tripTitle(), sub: `${longDate(a)}${b !== a ? ' al ' + longDate(b) : ''} · ${joinNames(cities)} · ${nDates} día${nDates === 1 ? '' : 's'}`, days: [] };
  PLANS.forEach(p => {
    const j = jour(p.d);
    const pzAt = new Map(dayPauses(p.d, p).filter(x => x.active).map(x => [x.i, x]));   // v58.52: la pausa de después de cada lugar (por el paso tras el que va)
    // las paradas (un tramo que continúa un paseo estira la anterior, salvo que haya una pausa entre los dos) las arma shareStops, en lib/share.js
    const stops = shareStops(p.sim.steps, pzAt, s => { const tk = S.tickets.find(t => t.placeId === s.id && dIdx(t.date, t.placeId) === p.d); return tk ? tk.time : null; });
    const cut = stops.length ? cutOf(p.d) : null;   // la pausa por horario de antes, si parte el recorrido de ese día
    const tr = activeTransfers().filter(x => x.dep === j.date && x.p.from.id === j.legId).map(x => {
      const same = x.arr === x.dep;
      return `Traslado a ${cityName(x.p.to.city)}: ${lineOf(x)}${same ? '' : ' (llegás el ' + fmtDay(new Date(x.arr + 'T12:00:00')) + ')'}`;
    });
    const hotel = withHotel ? hotelOf(p.d) : null;
    m.days.push({ label: dlab(p.d), date: j.date, cityId: j.city, city: cityName(j.city), dateTxt: dayTitle(p.d), hotel: hotel ? hotel.label : null, free: !stops.length, cut: cut && p.sim.cutAt > 0 ? `Pausa de ${fmt(cut.a)} a ${fmt(cut.b)}` : null, stops, transfers: tr });
  });
  return m;
}
const shareCore = withHotel => publicCore(S, (tripEntries().find(x => x.active) || {}).name || '', withHotel);

function openShare() {
  if (noTrip()) { askTrip('Cuando tengas tu itinerario armado vas a poder compartirlo como PDF, texto o enlace.'); return; }
  const any = hasStops(), hotels = S.trip.legs.some(l => l.hotel), off = any ? '' : 'disabled';
  const usedIds = new Set(S.assign.filter(a => a.day < S.trip.days).map(a => a.id)), ownUsed = (S.myPlaces || []).filter(p => usedIds.has(p.id)).length;
  openModal(`<h2>${ic('share-2', 20)} Compartir tu itinerario</h2>
    <p class="small" style="margin-top:0">Elegí cómo mandarlo. El PDF, el texto y el enlace muestran la hora de tus entradas y tus traslados, pero nunca códigos de reserva, importes, notas ni archivos.</p>
    ${hotels ? `<label class="wshops" style="margin-bottom:12px"><input type="checkbox" id="shHotel" ${SH.hotel ? 'checked' : ''} onchange="App.shHotel(this.checked)"><span><b>${ic('bed-double')} Incluir mi alojamiento</b><small>Por defecto no se comparte dónde dormís.</small></span></label>` : ''}
    ${any ? '' : `<div class="flag free" style="margin-bottom:12px">${ic('info')} Todavía no hay lugares en tu itinerario.</div>`}
    ${ownUsed ? `<div class="flag" style="margin-bottom:12px">${ic('info')} Tu itinerario incluye ${ownUsed} lugar${ownUsed === 1 ? '' : 'es'} que agregaste vos: se comparte${ownUsed === 1 ? '' : 'n'} su nombre y ubicación, nunca tus notas ni precios.</div>` : ''}
    <div class="stack">
      <button class="btn block" ${off} onclick="App.shPdf()">${ic('file-text', 17)} Guardar o enviar como PDF</button>
      <button class="btn block line" ${off} onclick="App.shText()">${ic('send', 17)} Enviar como texto</button>
      <button class="btn block line" ${off} onclick="App.shLink()">${ic('link', 17)} Enlace de solo lectura</button>
    </div>
    <p class="small" style="margin-bottom:0">El enlace lleva tu itinerario adentro y no pasa por ningún servidor: quien lo abra lo ve en Belanco y puede guardarse una copia. Si no le abre, mandale el PDF.</p>`, 'pop');
}
function saveBlob(file) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 5000);
}
// En el celular se abre la hoja de compartir (Guardar en Archivos, Mensajes, correo…); si no hay, se descarga.
// Devuelve qué pasó de verdad: 'shared' (la hoja se completó), 'saved' (la descarga YA se inició; un solo archivo),
// 'manual' (varios archivos sin hoja de compartir: se muestran uno por uno para que cada descarga la inicie un toque tuyo,
// que es lo único que Safari permite siempre) o 'cancelled' (la persona cerró la hoja).
async function deliverFiles(files, title) {
  try { if (navigator.share && navigator.canShare && navigator.canShare({ files })) { await navigator.share({ files, title }); return 'shared'; } }
  catch (e) { if (e && e.name === 'AbortError') return 'cancelled'; }
  if (files.length === 1) { saveBlob(files[0]); return 'saved'; }
  askDownloads(files, title); return 'manual';
}
let DLQ = [];
function askDownloads(files, title) {
  DLQ = files.map(f => ({ f, done: false }));
  openModal(`<h2>${ic('download', 20)} ${esc(title || 'Descargas')}</h2>
    <p class="small" style="margin-top:0">Son <b>${files.length} archivos</b>. Tocá cada botón para descargarlo y revisá que estén los ${files.length} en tus descargas.</p>
    <div class="stack" id="dlList">${DLQ.map((x, i) => `<button class="btn block line" id="dlb${i}" onclick="App.dlFile(${i})">${ic('download', 16)} ${esc(x.f.name)}</button>`).join('')}</div>
    <div class="stack" style="margin-top:12px"><button class="btn block" onclick="App.close()">Listo</button></div>`, 'pop');
}
function dlFile(i) {
  const x = DLQ[i]; if (!x) return;
  saveBlob(x.f); x.done = true;
  const b = $('#dlb' + i); if (b) { b.classList.add('done'); b.innerHTML = `${ic('circle-check', 16)} ${esc(x.f.name)} · descarga iniciada`; }
  if (DLQ.every(y => y.done)) toast('Se iniciaron las descargas: revisá que estén todas', 4200);
}
const deliverFile = (file, title) => deliverFiles([file], title);
// Lo que se le dice a la persona según lo que pasó ('manual' ya lo explica la propia ventana)
const doneMsg = (how, what) => how === 'cancelled' ? 'No se guardó nada: cerraste antes de terminar' : how === 'saved' ? `${what}: descarga iniciada. Revisá la carpeta de descargas` : how === 'manual' ? '' : `${what} listo`;
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) { /* sigue */ }
  const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0';
  document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* nada */ } ta.remove(); return ok;
}
async function sharePdf() {
  const m = shareModel(SH.hotel), bytes = buildPdf({ title: m.title, blocks: modelToBlocks(m) });
  const how = await deliverFile(new File([bytes], fileSafe('Itinerario ' + m.title) + '.pdf', { type: 'application/pdf' }), m.title);
  const lo = bytes.loss || { simplified: [], replaced: [] };
  if (how !== 'manual') toast(doneMsg(how, 'PDF') + (how !== 'cancelled' && lo.simplified.length ? `. Simplifiqué: ${lo.simplified.slice(0, 8).join(' ')}` : ''), lo.simplified.length ? 5200 : 2600);
  if (how !== 'cancelled' && lo.replaced.length) setTimeout(() => openDialog({ icon: ic('info', 26), title: 'Algunos caracteres no entraron en el PDF', text: `El PDF no puede dibujar <b>${esc(lo.replaced.slice(0, 12).join(' '))}</b>${lo.replaced.length > 12 ? ' y otros' : ''}: en su lugar quedó un «?». El texto y el enlace sí los conservan.`, yes: 'Entendido' }), 400);
}
async function shareText() {
  const m = shareModel(SH.hotel), text = modelToText(m);
  try { if (navigator.share) { await navigator.share({ title: m.title, text }); return; } } catch (e) { if (e && e.name === 'AbortError') { toast('No se envió nada'); return; } }
  toast(await copyText(text) ? 'Itinerario copiado: pegalo donde quieras' : 'No pude copiarlo', 3200);
}
async function shareLink() {
  const core = shareCore(SH.hotel), m = shareModel(SH.hotel);
  if (!core) { toast('No pude armar el enlace con este viaje'); return; }
  const r = await makeLink(core, m.days.map(d => ({ date: d.date, city: d.cityId, stops: d.stops, transfers: d.transfers, hotel: d.hotel })));
  if (!r.ok) {
    const why = r.reason === 'recortado' ? `Un enlace no alcanza para este viaje (quedarían afuera: ${esc(lostTxt(r.dropped))}), y no quiero mandarte uno incompleto.` : r.reason === 'navegador' ? MSG_LINK.navegador : r.reason === 'largo' ? 'El viaje es demasiado grande para un enlace.' : 'No pude comprobar que el enlace se abra completo.';
    openModal(`<h2>${ic('link', 20)} Enlace de solo lectura</h2><div class="flag" style="margin-bottom:12px">${ic('info')} <span>${why}</span></div>
      <p class="small" style="margin-top:0">Mandá el <b>PDF</b> o el <b>texto</b>: llevan el itinerario completo.</p>
      <div class="stack"><button class="btn block" onclick="App.shPdf()">${ic('file-text', 17)} Guardar o enviar como PDF</button><button class="btn block line" onclick="App.shText()">${ic('send', 17)} Enviar como texto</button><button class="btn block line" onclick="App.share()">Volver</button></div>`, 'pop');
    return;
  }
  SH.link = r.url;
  openModal(`<h2>${ic('link', 20)} Enlace de solo lectura</h2>
    <p class="small" style="margin-top:0">Quien lo abra ve tu itinerario en Belanco con sus horarios, traslados${SH.hotel ? ' y alojamiento' : ''}, y puede guardarse una copia. No ve códigos de reserva, importes, notas ni archivos.</p>
    <textarea id="shUrl" class="shurl" readonly rows="4" onclick="this.select()" aria-label="Enlace">${esc(SH.link)}</textarea>
    <p class="small">Comprobé que el enlace se abre completo. Si a quien lo recibe no le abre (algunas apps lo cortan o su navegador es viejo), mandale el PDF.</p>
    <div class="stack" style="margin-top:12px"><button class="btn block" onclick="App.shCopy()">${ic('copy', 17)} Copiar enlace</button>
      ${navigator.share ? `<button class="btn block line" onclick="App.shSend()">${ic('send', 17)} Compartir…</button>` : ''}
      <button class="btn block line" onclick="App.share()">Volver</button></div>`, 'pop');
}
// El que recibe el enlace: ve el itinerario y puede guardarlo como un viaje más
let VW = null;
async function openSharedFromHash() {
  if (location.hash.indexOf('#' + HASH + '=') !== 0) return;
  let faltan = [];
  const r = await decodeLink(location.hash, { prepare: async ids => { const p = await needCities({ trip: { legs: ids.map(city => ({ city })) } }, { quiet: true }); faltan = p.failed; return p.ok; } });   // v58.8: las ciudades del enlace, antes de validarlo
  if (r === 'ciudades') { cityFail(faltan, openSharedFromHash, ' El enlace no se perdió: sigue en la barra del navegador.'); return; }
  if (typeof r === 'string') { history.replaceState(null, '', location.pathname + location.search); toast(MSG_LINK[r] || MSG_LINK.formato, 6000); return; }
  if (pausar()) { closeModal(true); renderPanel(); }   // v58.70: llegó con una pantalla de crear el viaje o del asistente abierta: queda esperando
  VW = r; renderShared();
}
function renderShared() {
  const { core, shown } = VW, J = buildJourneys(core.legs), mine = new Map(core.myPlaces.map(p => [p.id, p]));
  const a = core.legs[0].start, b = core.legs.reduce((m, l) => (l.end > m ? l.end : m), core.legs[0].end);
  const names = joinNames([...new Set(core.legs.map(l => cityName(l.city)))]), nPlaces = new Set(core.assign.map(x => x.id)).size, nDates = new Set(J.map(j => j.date)).size;
  const days = J.map(j => {
    const d = shown.find(x => x.date === j.date && x.city === j.city), st = d ? d.stops : [];
    return `<div class="shday"><div class="shdh"><span class="swatch" style="background:${dayColor(j.k)}"></span><b>Día ${j.num}</b><span>${esc(cityName(j.city))} · ${esc(fmtDay(new Date(j.date + 'T12:00:00')))}</span></div>
      ${d && d.hotel ? `<div class="shfree">${ic('bed-double', 14)} ${esc(d.hotel)}</div>` : ''}
      ${st.length ? st.map(s => `<div class="shstop"><span class="shtm">${s.fromM == null ? '' : fmt(s.fromM)}${s.toM != null && s.fromM != null && s.toM > s.fromM ? '–' + fmt(s.toM) : ''}</span><span class="shnm">${esc(s.name)}${s.outside ? ' <small>(por fuera)</small>' : ''}</span></div>${s.pause ? `<div class="shstop shpz"><span class="shtm">${s.toM == null ? '' : fmt(s.toM) + '–' + fmt(s.toM + s.pause.m)}</span><span class="shnm">${ic('coffee', 14)} ${esc(pauseLabel(s.pause))}</span></div>` : ''}`).join('') : '<div class="shfree">Día libre</div>'}
      ${(d && d.tr ? d.tr : []).map(x => `<div class="shfree">${ic('route', 14)} ${esc(x)}</div>`).join('')}</div>`;
  }).join('');
  openModal(`<h2>${ic('luggage', 20)} Itinerario compartido</h2>
    <div class="shhead"><b>${esc(core.name || names)}</b><span>${esc(longDate(a))}${b !== a ? ' al ' + esc(longDate(b)) : ''}</span><span>${nDates} día${nDates === 1 ? '' : 's'} · ${nPlaces} lugar${nPlaces === 1 ? '' : 'es'}${mine.size ? ' · ' + mine.size + ' propio' + (mine.size === 1 ? '' : 's') : ''}</span></div>
    <p class="small">Es una copia de solo lectura. Si la guardás, queda como un viaje más en tu app y la podés cambiar sin afectar a quien te la mandó. Al guardarla, la app vuelve a acomodar los horarios con tus preferencias: las visitas con hora fija, las «por fuera» y las pausas se mantienen.</p>
    <div class="shdays">${days}</div>
    <div class="stack" style="margin-top:14px"><button class="btn block" onclick="App.shImport()">${ic('plus', 16)} Guardar en mis viajes</button><button class="btn block line" onclick="App.shClose()">Ahora no</button></div>`, 'wide');
}
function clearHash() { if (location.hash) history.replaceState(null, '', location.pathname + location.search); }
// Un viaje armado desde afuera (enlace o copia de seguridad): entra como viaje nuevo, sin tocar el que estaba abierto
function openImported(st, name) {
  const first = noTrip(), snap = begin();
  S.customWalks.forEach(c => unregisterCustomWalk(c.id)); unregMine(S.myPlaces);
  if (first) {
    S.onboarded = true; S.trip = st.trip; S.assign = st.assign; S.customWalks = st.customWalks; S.myPlaces = st.myPlaces; S.transfers = st.transfers; S.cuts = st.cuts;
    S.legPrefs = {}; S.tickets = []; S.autoPrefs = freshState().autoPrefs; S.budget = freshState().budget;
    if (!commit(snap)) {   // no se pudo guardar: queda todo como estaba
      S.customWalks.forEach(registerCustomWalk); S.myPlaces.forEach(registerMyPlace); closeModal(true);
      toast('No hay espacio para guardar el viaje en este dispositivo. No se guardó nada.', 4600); return false;
    }
    if (name) renameTrip(activeTripId(), name);
  } else if (!addTrip(st, name)) {
    S.customWalks.forEach(registerCustomWalk); S.myPlaces.forEach(registerMyPlace); closeModal(true); toast('No hay espacio para guardar otro viaje en este dispositivo.', 4200); return false;
  }
  syncTrip(); applyCity(S.trip.city); upgradeBudget();
  applyInterestFilters(profileFor(S));
  UI.view = 'all'; UI.tab = 'home'; UI.sheet = false; UI.ticketDay = 0; UI.sel = null; UI.hover = null; UI.cityFilter = null; otroViaje();
  save(); closeModal(true); goToCity(); refresh({ fit: S.assign.length > 0 });
  return true;
}
function importShared() {
  if (!VW) return;
  const core = VW.core, st = freshState();
  st.onboarded = true; st.prefs = clonePrefs(S.prefs); st.favs = [...S.favs]; st.notes = { ...S.notes };
  st.trip = { city: core.legs[0].city, legs: core.legs, start: core.legs[0].start, days: 0 };
  st.assign = core.assign.map(a => ({ uid: uid(), ...a })); st.customWalks = core.customWalks; st.myPlaces = core.myPlaces; st.transfers = core.transfers; st.cuts = core.cuts;
  const nm = core.name;
  VW = null;
  if (openImported(st, nm)) {
    clearHash();
    const bad = PLANS.reduce((x, q) => x + problemsOf(q.sim).length, 0);   // v58.5: con el viaje ya abierto, ¿algo no entra en su horario?
    toast('Guardé el viaje en «Mis viajes»' + (bad ? `. ${bad === 1 ? 'Una visita no entra' : bad + ' visitas no entran'} en su horario: lo marca cada día.` : ''), bad ? 6000 : 3600);
  }
}

/* ---- Ajustes → Aplicación ---- */
// El estado de «Sin conexión» se completa cuando se sabe (la fila la dibuja renderSettings)
function appCardLoad() {
  if (!$('#offchip')) return;
  offlineInfo().then(o => { const c = $('#offchip'); if (c) c.textContent = !o.supported ? 'No disponible' : o.ready ? 'Lista' : o.state === 'incompleto' || o.state === 'sin-respuesta' ? 'Incompleta' : o.state === 'otra-version' ? 'Actualizando' : 'Preparando'; });
}
function openAppInfo(kind) {
  const close = `<div class="stack" style="margin-top:14px"><button class="btn block line" onclick="App.close()">Cerrar</button></div>`;
  if (kind === 'lang') openModal(`<h2>${ic('languages', 20)} Idioma</h2><p class="small">Belanco está en <b>español</b>. Estamos preparando English, Français, Deutsch e Italiano; todavía no están disponibles.</p>${close}`, 'pop');
  else if (kind === 'not') openModal(`<h2>${ic('bell', 20)} Notificaciones</h2><p class="small">Todavía no podemos mandarte avisos al teléfono. Mientras tanto, <b>Inicio</b> te muestra tu próxima reserva y, desde <b>Entradas</b>, podés agregar cada reserva a tu calendario, que sí te avisa antes.</p>${close}`, 'pop');
  else if (kind === 'bak') {
    const n = realTrips().length;
    openModal(`<h2>${ic('download', 20)} Copia de seguridad</h2>
      <p class="small" style="margin-top:0">Tus viajes viven en este dispositivo. Guardá una copia por si cambiás de teléfono o borrás los datos del navegador.</p>
      <div class="flag free" style="margin-bottom:12px">${ic('info')} <span>La copia liviana (.json) no incluye los archivos adjuntos de tus entradas. La <b>completa (.zip)</b> sí: PDF, fotos y capturas de QR.</span></div>
      <div class="stack"><button class="btn block" ${n ? '' : 'disabled'} onclick="App.bkSave()">${ic('download', 17)} Guardar copia (${n} viaje${n === 1 ? '' : 's'})</button>
        <button class="btn block line" ${n ? '' : 'disabled'} onclick="App.bkSaveFull()">${ic('paperclip', 17)} Copia completa con adjuntos (.zip)</button>
        ${n > 1 ? `<button class="btn block line" onclick="App.bkChoose()">${ic('list', 17)} Elegir qué viajes guardar</button>` : ''}
        <button class="btn block line" onclick="document.getElementById('bkFile').click()">${ic('upload', 17)} Restaurar desde un archivo</button></div>
      <input type="file" id="bkFile" accept=".json,.zip,application/json,application/zip" multiple hidden onchange="App.bkPick(this)">
      <p class="small" style="margin-bottom:0">Al restaurar, los viajes del archivo se suman a los tuyos: no se borra ni se reemplaza nada.</p>`, 'pop');
  } else if (kind === 'off') {
    openModal(`<h2>${ic('wifi-off', 20)} Sin conexión</h2><div id="offbody"><p class="small">Revisando…</p></div>`, 'pop');
    drawOffline();
  } else if (kind === 'diag') {
    // v54: qué servicio calculó las caminatas y si alguno falló (sin coordenadas, claves ni datos de tus viajes)
    const txt = diagText({ ...diagnostics(), search: searchStatus() }, { version: APP_VERSION, online: typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean' ? navigator.onLine : null });
    openModal(`<h2>${ic('wrench', 20)} Diagnóstico técnico</h2>
      <p class="small" style="margin-top:0">Sirve para pedir ayuda si las caminatas no se calculan bien: dice qué servicio las calculó y si alguno falló. No incluye tus viajes, tus lugares ni datos personales.</p>
      <pre class="diagtxt" id="diagtxt" tabindex="0">${esc(txt)}</pre>
      <div class="stack" style="margin-top:12px"><button class="btn block" onclick="App.diagCopy()">${ic('copy', 17)} Copiar</button><button class="btn block line" onclick="App.close()">Cerrar</button></div>`, 'pop');
  }
}
async function drawOffline() {
  const o = await offlineInfo(), el = $('#offbody'); if (!el) return;
  const WAITMSG = { 'sin-sw': 'Todavía no se guardó la app: abrila una vez con conexión y esperá unos segundos', instalando: 'Se está guardando la app: esperá unos segundos con conexión', 'sin-control': 'Se está guardando la app: cerrala y volvé a abrirla con conexión', 'otra-version': 'Se está guardando una versión nueva. Hasta que termine, sin internet se usa la anterior', incompleto: 'Falta guardar algunos archivos de la app: tocá «Actualizar lo guardado» con conexión', 'sin-respuesta': 'No pude comprobar lo guardado: tocá «Actualizar lo guardado»' };
  const st = !o.supported ? ['no', 'No disponible en este navegador'] : o.ready ? ['ok', 'La app abre sin internet'] : ['wait', WAITMSG[o.state] || WAITMSG['sin-sw']];
  const mapWarn = o.supported && (!o.map || mapProblem() === 'lib') ? '<p class="small"><b>El mapa no está disponible ahora.</b> Inicio, tu itinerario, el presupuesto y tus entradas funcionan igual.</p>' : '';
  el.innerHTML = `<div class="offst ${st[0]}">${ic(st[0] === 'ok' ? 'circle-check' : st[0] === 'wait' ? 'hourglass' : 'circle-x', 20)}<b>${st[1]}</b></div>
    ${mapWarn}<p class="small">Sin internet podés ver tu itinerario, tus entradas, tu presupuesto y el Modo Viaje. El mapa, las fotos y las rutas a pie se guardan a medida que los abrís o los calculás con conexión: <b>no bajamos mapas enteros</b>. Antes de salir, recorré con conexión los días de tu viaje para que queden guardados en este dispositivo.</p>
    ${o.supported ? `<ul class="offlist"><li>La app: <b>${o.files}</b> archivos</li><li>Pedacitos de mapa que ya viste: <b>${o.tiles}</b></li><li>Fotos que ya viste: <b>${o.photos}</b></li>${o.bytes != null ? `<li>Ocupa en total: <b>${mb(o.bytes)}</b></li>` : ''}</ul>` : ''}
    <p class="small">Necesitan internet: la cotización del presupuesto, las rutas a pie nuevas, buscar direcciones, comprar entradas y las fotos que todavía no abriste.</p>
    <p class="small">Agregar Belanco a tu pantalla de inicio ayuda a que el teléfono conserve lo guardado, pero no lo garantiza: si necesita espacio, puede borrarlo. Tus viajes viven en este dispositivo, así que guardá una copia en Ajustes → Aplicación → Copia de seguridad.</p>
    <div class="stack" style="margin-top:12px">${o.supported ? `<button class="btn block" onclick="App.offRefresh()">${ic('refresh-cw', 16)} Actualizar lo guardado</button><button class="btn block line" onclick="App.offClear()">Borrar mapa y fotos guardados</button>` : ''}<button class="btn block line" onclick="App.close()">Cerrar</button></div>
    ${o.supported ? `<p style="text-align:center;margin:12px 0 0"><button class="link danger" onclick="App.offReset()">Si algo no anda: restablecer todo lo guardado</button></p>` : ''}`;
}
/* ---- copia de seguridad ---- */
// Nombres de lo que se puede perder al restaurar (para decirlo con palabras de la app)
const TIPO = { assign: 'visitas', mine: 'lugares propios', walks: 'paseos', transfers: 'traslados', cuts: 'pausas', legs: 'tramos', tickets: 'entradas', notes: 'notas', favs: 'favoritos', live: 'datos del Modo Viaje', files: 'archivos adjuntos' };
const lostTxt = lost => Object.entries(lost).filter(([, n]) => n).map(([k, n]) => `${n} ${TIPO[k] || k}`).join(', ');
function backupTrips(ids, full) {
  return realTrips().filter(e => !ids || ids.includes(e.id)).map(e => {
    const st = tripState(e.id); if (!st) return null;
    const c = JSON.parse(JSON.stringify(realView(st))); delete c.tid;     // si hay una simulación en curso, va el viaje de verdad (no lo simulado)
    c.tickets = (c.tickets || []).map(t => ({ ...t, files: full ? (t.files || []).filter(f => f && f.id).map(f => ({ id: f.id, name: f.name, type: f.type, size: f.size, k: f.k })) : [] }));   // la copia liviana no lleva adjuntos: quedan en el dispositivo
    if (c.live) c.live.sim = null;
    return { name: e.name, state: c };
  }).filter(Boolean);
}
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
async function saveBackup(ids, full, sinComprobar = false) {
  if (!realTrips().length) return;
  const sel = Array.isArray(ids) && ids.length ? ids : null;
  const trips = backupTrips(sel, full);
  if (!sinComprobar) {   // v58.8: para comprobar la copia hacen falta los lugares de todas las ciudades que usan estos viajes
    const p = await prepareState(trips.map(x => x.state), { orphans: true });
    if (!p.ok) {
      closeModal(true);
      openDialog({ icon: ic('info', 26), title: 'No puedo comprobar la copia ahora', text: `Me faltan los datos de ${esc(joinNames([...new Set(p.failed.map(cityName))]))} y no hay conexión para bajarlos, así que no puedo comprobar que la copia quede completa. La copia lleva todo lo que guardaste. ¿La guardo igual?`, yes: 'Guardar igual', no: 'Cancelar', onYes: () => saveBackup(ids, full, true) });
      return;
    }
  }
  const plan = planBackup(trips, { settings: { cur: getDisplayCur() }, version: APP_VERSION });
  if (!plan.ok) {
    closeModal(true);
    if (plan.reason === 'viaje-grande') openDialog({ icon: ic('info', 26), title: 'Un viaje no entra en una copia', text: `«${esc(plan.name)}» es demasiado grande para guardarlo en un archivo de copia. No borres nada: mandalo como <b>PDF</b>, <b>texto</b> o <b>enlace</b> desde «Compartir», y guardá los demás viajes con «Elegir viajes».`, yes: 'Entendido' });
    else toast(plan.reason === 'vacio' ? 'No hay viajes para guardar.' : 'No pude armar la copia con estos datos.', 5200);
    return;
  }
  if (full) { await saveFull(plan, trips, sinComprobar); return; }
  const v = sinComprobar ? { ok: true } : verifyBackup(plan, uid);
  if (!v.ok) {
    const why = [v.total ? `se perderían ${lostTxt(v.lost)} al restaurar` : '', v.unreadable ? plural(v.unreadable, 'viaje no se podría leer', 'viajes no se podrían leer') : '', v.rejected.length ? 'el archivo no pasó la comprobación' : ''].filter(Boolean).join('; ');
    openDialog({ icon: ic('info', 26), title: 'La copia no queda completa', text: `Comprobé la copia antes de guardarla: ${why}. Podés guardarla igual, pero no va a recuperar todo.`, yes: 'Guardar igual', no: 'Cancelar', onYes: () => deliverBackup(plan) });
    return;
  }
  if (plan.parts.length > 1) { openDialog({ icon: ic('download', 26), title: `Se guarda en ${plan.parts.length} archivos`, text: `Tus viajes no entran en un solo archivo. Guardá <b>los ${plan.parts.length}</b> juntos: al restaurar, elegilos todos a la vez.`, yes: 'Guardar', no: 'Cancelar', onYes: () => deliverBackup(plan) }); return; }
  await deliverBackup(plan);
}
// Copia completa: viajes + adjuntos en un .zip. Se arma, se vuelve a abrir como lo haría la restauración y recién entonces se entrega.
async function saveFull(plan, trips, sinComprobar = false) {
  closeModal(true);
  toast('Armando la copia completa con tus archivos…', 60000);
  let z; try { z = await buildBackupZip(plan, trips, getFile); } catch (e) { z = { ok: false, reason: 'error' }; }
  if (!z.ok) {
    toast('', 1);
    if (z.reason === 'grande') openDialog({ icon: ic('info', 26), title: 'La copia completa es demasiado grande', text: `Con los archivos adjuntos pasa de ${mb(MAX_ZIP)}. Probá con <b>«Elegir qué viajes guardar»</b> (menos viajes por copia) o guardá la copia liviana, que no lleva adjuntos. No se borró nada.`, yes: 'Entendido' });
    else openDialog({ icon: ic('info', 26), title: 'No pude armar la copia completa', text: 'Algo falló al juntar los archivos o al comprobar la copia, así que no la entrego (podría no recuperarse). Probá de nuevo; si sigue igual, guardá la copia liviana.', yes: 'Entendido' });
    return;
  }
  const v = sinComprobar ? { ok: true } : verifyBackup(plan, uid, {}, id => z.have.has(id));
  toast('', 1);
  if (!v.ok) {
    const why = [v.total ? `se perderían ${lostTxt(v.lost)} al restaurar` : '', v.unreadable ? plural(v.unreadable, 'viaje no se podría leer', 'viajes no se podrían leer') : '', v.rejected.length ? 'el archivo no pasó la comprobación' : ''].filter(Boolean).join('; ');
    const miss = z.missing.length ? ` No encontré en este dispositivo: ${z.missing.slice(0, 5).map(f => `«${esc(f.name)}»`).join(', ')}${z.missing.length > 5 ? ` y ${z.missing.length - 5} más` : ''}.` : '';
    openDialog({ icon: ic('info', 26), title: 'La copia no queda completa', text: `Comprobé la copia antes de guardarla: ${why}.${miss} Podés guardarla igual, pero no va a recuperar todo.`, yes: 'Guardar igual', no: 'Cancelar', onYes: () => deliverZip(z, plan) });
    return;
  }
  await deliverZip(z, plan);
}
async function deliverZip(z, plan) {
  const day = todayIso();
  const how = await deliverFiles([new File([z.blob], `Copia completa Belanco ${day}.zip`, { type: 'application/zip' })], 'Copia completa de Belanco');
  const what = `${plural(plan.trips, 'viaje', 'viajes')} y ${plural(z.files, 'archivo adjunto', 'archivos adjuntos')}`;
  toast(how === 'cancelled' ? 'No se guardó nada: cerraste antes de terminar' : `${how === 'saved' ? 'Copia completa: descarga iniciada' : 'Copia completa lista'}: ${what}${how === 'saved' ? '. Revisá la carpeta de descargas' : ''}`, 5600);
}
async function deliverBackup(plan) {
  const n = plan.parts.length, day = todayIso();
  const files = plan.parts.map((p, i) => new File([p.json], n === 1 ? `Copia Belanco ${day}.json` : `Copia Belanco ${day} parte ${i + 1} de ${n}.json`, { type: 'application/json' }));
  const how = await deliverFiles(files, 'Copia de seguridad de Belanco');
  if (how === 'manual') return;
  toast(how === 'cancelled' ? 'No se guardó nada: cerraste antes de terminar' : `${how === 'saved' ? 'Copia: descarga iniciada' : 'Copia lista'}: ${plural(plan.trips, 'viaje', 'viajes')}${how === 'saved' ? '. Revisá la carpeta de descargas' : ''}`, 5200);
}
function chooseBackup() {
  const L = realTrips();
  openModal(`<h2>${ic('download', 20)} Elegir viajes</h2>
    <p class="small" style="margin-top:0">Tildá los viajes que querés guardar en la copia.</p>
    <div class="stack" id="bkSel">${L.map(e => `<label class="wshops"><input type="checkbox" value="${esc(e.id)}" checked><span><b>${esc(e.name)}</b></span></label>`).join('')}</div>
    <div class="stack" style="margin-top:12px"><button class="btn block" onclick="App.bkSaveSel()">${ic('download', 17)} Guardar los elegidos</button><button class="btn block line" onclick="App.bkSaveSel(true)">${ic('paperclip', 17)} Guardar los elegidos con adjuntos (.zip)</button><button class="btn block line" onclick="App.appInfo('bak')">Volver</button></div>`, 'pop');
}
function saveBackupSel(full) {
  const ids = [...document.querySelectorAll('#bkSel input:checked')].map(i => i.value);
  if (!ids.length) { toast('Elegí al menos un viaje'); return; }
  saveBackup(ids, full === true);
}
const MSG_ZIP = { formato: 'Ese .zip no es una copia de Belanco.', grande: 'Ese .zip es demasiado grande para ser una copia de Belanco.', metodo: 'Ese .zip está comprimido de otra forma: usá el que guardó Belanco, sin volver a comprimirlo.', cifrado: 'Ese .zip tiene contraseña: no es una copia de Belanco.', zip64: 'Ese .zip es demasiado grande para ser una copia de Belanco.', nombre: 'Ese .zip tiene nombres de archivo que no son seguros: no lo restauré.', solapa: 'Ese .zip está dañado.', entradas: 'Ese .zip tiene demasiados archivos para ser una copia de Belanco.', crc: 'Ese .zip está dañado: no coincide lo guardado con lo que dice tener.' };
async function pickBackup(inp) {
  const files = [...(inp.files || [])]; inp.value = '';
  if (!files.length) return;
  const trips = []; let settings = null, parts = [], bad = '', nAtt = 0;
  for (const f of files) {
    const isZip = /\.zip$/i.test(f.name) || /zip/.test(f.type);
    const tag = files.length > 1 ? ` («${f.name}»)` : '';
    if (isZip) {
      const z = await readBackupZip(f);
      if (!z.ok) { bad = (MSG_ZIP[z.reason] || MSG_ZIP.formato) + tag; break; }
      const src = { att: z.att, memo: new Map() }; nAtt += z.att.size;
      for (const j of z.jsons) {
        const r = parseBackup(j.text);
        if (typeof r === 'string') { bad = MSG_BAK[r] + tag; break; }
        trips.push(...r.trips.map(t => ({ ...t, src }))); settings = settings || r.settings; if (r.part) parts.push(r.part);
      }
      if (bad) break;
      continue;
    }
    if (f.size > MAX_BACKUP) { bad = MSG_BAK.grande; break; }
    let r; try { r = parseBackup(await f.text()); } catch (e) { r = 'formato'; }
    if (typeof r === 'string') { bad = MSG_BAK[r] + tag; break; }
    trips.push(...r.trips); settings = settings || r.settings; if (r.part) parts.push(r.part);
  }
  if (bad) { toast(bad, 4600); return; }
  const n = trips.length, r = { trips, settings };
  const incompletas = missingParts(parts), copias = new Set(parts.map(p => p.set || '~' + p.of)).size;   // cada copia en partes se arma con las suyas: partes de copias distintas no se completan entre sí
  const falta = !incompletas.length ? ''
    : copias === 1 ? `<br><br>⚠ Esta copia viene en ${incompletas[0].of} partes y elegiste ${incompletas[0].got}: faltan ${incompletas[0].missing}. Podés restaurar estas ahora y las otras después.`
    : `<br><br>⚠ Elegiste partes de ${copias} copias distintas y ${incompletas.length === copias ? 'ninguna está completa' : incompletas.length === 1 ? 'una no está completa' : incompletas.length + ' no están completas'} (tenés ${incompletas.map(m => `${m.got} de ${m.of} partes`).join(' y ')}). Podés restaurar estas ahora y las otras después.`;
  const cur = settings && DISPLAY.includes(settings.cur) && settings.cur !== getDisplayCur() ? `<br><br>La copia se hizo viendo precios en ${settings.cur === 'USD' ? 'dólares' : 'euros'}; vos seguís viéndolos en ${getDisplayCur() === 'USD' ? 'dólares' : 'euros'}.` : '';
  const adj = nAtt ? ` y <b>${nAtt}</b> archivo${nAtt === 1 ? '' : 's'} adjunto${nAtt === 1 ? '' : 's'}` : '';
  openDialog({ icon: ic('upload', 26), title: '¿Restaurar esta copia?', text: `Tiene <b>${n}</b> viaje${n === 1 ? '' : 's'}${adj}. Se suman a tus viajes: no se borra ni se reemplaza nada.${cur}${falta}`, yes: 'Restaurar', no: 'Cancelar', onYes: () => applyBackup(r) });
}
// Los adjuntos de un viaje que viene de un .zip: cada uno se guarda en el dispositivo con un identificador NUEVO (nunca se pisa uno existente)
// y la entrada pasa a apuntar a él. Lo que no se pueda leer o guardar se cuenta como perdido. `made`: los que se crearon ahora (para deshacerlos si el viaje no entra).
async function restoreFiles(state, src, made) {
  let lost = 0;
  for (const tk of state.tickets) {
    const out = [];
    for (const m of tk.files || []) {
      if (src.memo.has(m.id)) { const nm = src.memo.get(m.id); if (nm) out.push(nm); else lost++; continue; }
      let nm = null;
      try { const a = src.att.get(m.id), b = a && await a.get(m.type); if (b) { nm = await putFile(new File([b], m.name, { type: m.type })); made.push(nm.id); } } catch (e) { nm = null; }
      src.memo.set(m.id, nm); if (nm) out.push(nm); else lost++;
    }
    tk.files = out;
  }
  return lost;
}
// Un lugar que venía dos veces el mismo día en la copia (v58.5): quedó una sola visita y se dice cuál
const dupLine = d => {
  const v = x => (x.time ? `la de las ${x.time}` : 'una sin hora fija'), nm = (BY_ID[d.id] && BY_ID[d.id].name) || 'Un lugar';
  return `<li><b>${esc(nm)}</b> <span class="small">(quedó ${v(d.kept)}; saqué ${d.lost.map(v).join(' y ')})</span></li>`;
};
async function applyBackup(r) {
  const wasBlank = noTrip();
  let n = 0, bad = 0, full = false, first = null; const lost = {}, dups = [], pend = [], pendCities = new Set();
  for (const t of r.trips) {
    const prep = await prepareState(t.state, { orphans: true });   // v58.8: las ciudades del viaje (y las de lugares sueltos) se bajan antes de comprobarlo
    if (!prep.ok) { pend.push(t); prep.failed.forEach(c => pendCities.add(c)); continue; }
    const res = restoreTrip(t.state, uid, t.src ? { have: id => t.src.att.has(id) } : {});
    if (!res) { bad++; continue; }
    const made = [];
    if (t.src) { const fl = await restoreFiles(res.state, t.src, made); if (fl) res.dropped.files = (res.dropped.files || 0) + fl; }
    const id = importTrip(res.state, t.name);
    if (!id) { full = true; if (made.length) { forgetUrls(made); delFiles(made).catch(() => {}); } break; }
    if (!first) first = id;
    for (const [k, c] of Object.entries(res.dropped)) if (c) lost[k] = (lost[k] || 0) + c;
    dups.push(...(res.dups || []));
    n++;
  }
  closeModal(true);
  if (n && wasBlank && first) switchToTrip(first);        // instalación nueva: se abre el primer viaje restaurado (el de ejemplo no cuenta)
  if (UI.tab === 'profile') renderProfile();
  if (UI.tab === 'tickets') renderTickets();
  const nl = Object.values(lost).reduce((a, b) => a + b, 0);
  const parts = [];
  if (bad) parts.push(bad === 1 ? '1 viaje no se pudo leer' : `${bad} viajes no se pudieron leer`);
  if (full) parts.push('no hubo lugar para más: probá de nuevo después de liberar espacio');
  if (nl) parts.push('hay datos que no se pudieron restaurar');
  if (pend.length) parts.push(pend.length === 1 ? '1 viaje quedó sin restaurar: faltan datos de ciudades' : `${pend.length} viajes quedaron sin restaurar: faltan datos de ciudades`);
  toast(n ? `Restauré ${n} viaje${n === 1 ? '' : 's'}${parts.length ? ' (' + parts.join('; ') + ')' : ''}` : full ? 'No hay espacio para guardar más viajes en este dispositivo.' : pend.length && !bad ? 'No pude restaurar: faltan datos de ciudades y no hay conexión.' : 'No pude leer ningún viaje de ese archivo.', parts.length ? 7000 : 4600);
  if (pend.length) setTimeout(() => cityFail([...pendCities], () => applyBackup({ ...r, trips: pend }), ` ${pend.length === 1 ? 'Un viaje de la copia no se restauró' : pend.length + ' viajes de la copia no se restauraron'}; tu archivo sigue igual y lo podés volver a usar.`), 400);
  const dupHtml = dups.length ? `${dups.length === 1 ? 'Un lugar estaba' : dups.length + ' lugares estaban'} <b>dos veces el mismo día</b>: dejé una sola visita de cada uno.<ul class="dlglist">${dups.map(dupLine).join('')}</ul>` : '';
  if (nl || dups.length) setTimeout(() => openDialog({ icon: ic('info', 26), title: nl ? 'Faltaron algunos datos' : 'Visitas repetidas', text: [nl ? `No se pudieron restaurar: <b>${esc(lostTxt(lost))}</b>. El resto del viaje quedó completo.` : '', dupHtml].filter(Boolean).join('<br><br>'), yes: 'Entendido' }), 300);
}
// Cartel de «sin conexión»
function netBar(on) {
  const b = $('#offbar'); if (!b) return;
  const was = b.classList.contains('show');
  b.classList.toggle('show', !on);
  if (on && was) { toast('Volviste a tener conexión'); if (UI.tab === 'home' || UI.tab === 'trip') budgetRates(); }
}

// v58.16: «¿Cómo optimizamos tu recorrido?» en Mi viaje es una tarjeta plegable: cerrada se ve el ícono, el título y una flechita; al tocarla se despliega el texto.
// Queda como la dejaste mientras usás la app (UI.optOpen); solo esta tarjeta se pliega: las otras tarjetas explicativas (infoCard) no cambian.
const OPT_TEXT = 'Belanco analiza distintas combinaciones de visitas, teniendo en cuenta los horarios de apertura, tus reservas y preferencias. Así reduce los desplazamientos innecesarios y te ayuda a aprovechar mejor el tiempo.';
const optCard = () => `<div class="infocard foldcard${UI.optOpen ? ' open' : ''}" id="optcard">
  <button class="foldhead" type="button" aria-expanded="${UI.optOpen ? 'true' : 'false'}" aria-controls="optbody" onclick="App.optToggle()"><span class="infoic">${ic('route', 20)}</span><b>¿Cómo optimizamos tu recorrido?</b>${ic('chevron-down', 20, 'foldch')}</button>
  <div class="foldbody" id="optbody"${UI.optOpen ? '' : ' hidden'}><p>${OPT_TEXT}</p><small>Los tiempos de transporte público son estimados.</small></div></div>`;
function renderTrip() {
  if (noTrip()) { $('#pbody').innerHTML = noTripCard('briefcase', 'Todavía no armaste tu viaje', 'Elegí tus destinos y fechas y acá vas a ver tu itinerario, día por día.'); return; }
  $('#pbody').innerHTML = `
  <div id="livebar">${liveBarHtml()}</div>
  <div id="timeline"></div>
  ${budgetMini()}
  ${optCard()}
  ${todayJourneys().length ? '' : `<p style="text-align:center"><button class="link" onclick="App.simStart()">Probar el Modo Viaje: simular que hoy es el ${esc(dlab(0))}</button></p>`}
  <p style="text-align:center"><button class="link danger" onclick="App.reset()">Eliminar este viaje</button></p>`;
  renderTimeline();
  budgetRates();
}
// Una tira de botones que se desliza de costado (los días): cada vez que se dibuja de nuevo (también cuando se rehace la pantalla entera) se
// queda donde estaba. Solo si se eligió OTRO botón y quedó fuera de la vista, se mueve lo justo para mostrarlo (por ejemplo, al llegar desde
// el mapa con otro día elegido); si el elegido es el mismo, no se toca lo que la persona deslizó.
const STRIP = {};   // clave de la tira → hasta dónde estaba deslizada (y, con «#on», qué botón estaba elegido)
function stripKeep(root, sel, activeSel, key) {
  const e = root && root.querySelector(sel); if (!e) return;
  if (STRIP[key] != null) e.scrollLeft = STRIP[key];
  const a = e.querySelector(activeSel), on = a ? [...e.children].indexOf(a) : -1;
  if (a && STRIP[key + '#on'] !== on) {
    const r = a.getBoundingClientRect(), t = e.getBoundingClientRect();
    if (r.left < t.left) e.scrollLeft -= t.left - r.left + 8;
    else if (r.right > t.right) e.scrollLeft += r.right - t.right + 8;
  }
  STRIP[key + '#on'] = on; STRIP[key] = e.scrollLeft;
  e.addEventListener('scroll', () => { STRIP[key] = e.scrollLeft; }, { passive: true });
}
function renderTimeline() {
  const el = $('#timeline'); if (!el) return;
  if (UI.walkOpen != null && UI.walkOpen !== UI.view) UI.walkOpen = null;   // el desglose de «A pie» se cierra al salir de su día
  const d = typeof UI.view === 'number' ? UI.view : 0;
  const nPlaces = new Set(S.assign.filter(a => a.day < S.trip.days).map(a => a.id)).size;
  const tw = nPlaces ? tripWalk() : null;   // v58.50: los km del viaje, al lado de «N lugares»; al tocarlos se abre el resumen
  el.innerHTML = `${nPlaces ? `<div class="tlhead"><div class="tlinfo"><h3>Tu itinerario</h3><span class="tlchip">${ic('map-pin', 14)} ${nPlaces} lugar${nPlaces === 1 ? '' : 'es'}</span>${tw.total > 0 ? `<button type="button" class="tlchip tlwalk" onclick="App.walkSummary()" aria-label="Caminata del viaje: ${fmtTotal(tw.total)}. Ver el resumen">${ic('footprints', 14)} ${fmtTotal(tw.total)}</button>` : ''}</div><button class="tlshare" onclick="App.share()" aria-label="Compartir itinerario" title="Compartir itinerario">${ic('share-2', 18)}</button></div>` : ''}${cityFilterHtml()}
    ${dayPickerHtml('trip')}
    ${UI.view === 'all' || UI.view === 'none' ? allDaysSummary() : dayTimeline(d)}`;
  flushThumbs();
}
// v58.71 · «Los restaurantes los elegís vos»: antes lo decía el último paso del asistente; ahora aparece arriba del itinerario que se armó solo, mientras no haya
// ninguno cargado. La ✕ lo cierra para siempre en este teléfono (es una preferencia de la pantalla, no un dato del viaje: no va en S).
const RTIP_KEY = 'belanco-aviso-restaurantes-v1';
let RTIP = false; try { RTIP = localStorage.getItem(RTIP_KEY) === '1'; } catch (e) { /* sin memoria: se ve otra vez al abrir la app */ }
function restipHtml() {
  const van = S.assign.filter(a => a.day < S.trip.days && BY_ID[a.id]);
  if (RTIP || !van.some(a => a.auto) || van.some(a => BY_ID[a.id].cat === 'restaurante') || !ITEMS.some(it => it.cat === 'restaurante')) return '';
  return `<div class="restip" id="restip">${ic('utensils', 20)}<div class="grow"><b>Los restaurantes los elegís vos</b><small>No se agregan solos.</small><button type="button" class="link restgo" onclick="App.restGo()">Buscar en Explorar</button></div>
    <button type="button" class="restx" onclick="App.restOk()" aria-label="Cerrar este aviso">${ic('x', 18)}</button></div>`;
}
function allDaysSummary() {
  if (!S.assign.length) return `<div class="card empty">Todavía no marcaste lugares. Tocá un punto gris en el <b>Mapa</b> y elegí el día, o dejá que la <b>Planificación inteligente</b> arme tu itinerario.<br><button class="btn sm plan" style="margin-top:12px" onclick="App.wizard()">${ic('sparkles', 16)} Crear mi itinerario</button></div>`;
  let lastLeg = null;
  return restipHtml() + listPlans().map(p => { const j = jour(p.d), head = isMulti() && j.legId !== lastLeg ? `<button class="sumcity" onclick="App.cityFilter('${j.city}')" title="Ver solo ${esc(cityName(j.city))}">${ic('map-pin')} ${esc(cityName(j.city))} <small>${fmtRange(legOf(p.d))}</small></button>` : ''; lastLeg = j.legId;
    const has = p.order.length, rep = has ? dayRep(p) : null;
    return head + `<div class="sumday" onclick="App.view(${p.d})">
    ${has ? thumbTile(rep) : `<span class="th">${ic('sun')}</span>`}
    <div class="grow">
      <div class="sumtop"><b class="sumttl"><span class="swatch" style="background:${dayColor(p.d)}"></span>${dlab(p.d)}</b><span class="sdate">· ${fmtDay(tripDate(p.d))}</span></div>
      <div class="route">${has ? p.order.filter(id => !isCont(BY_ID[id])).map(id => esc((BY_ID[id].virtual ? rootOf(BY_ID[id]) : BY_ID[id]).name)).join(' → ') : 'Día libre'}</div>
      ${has ? `<div class="sumwalk">${ic('footprints')} ${walkTxt(p.sim)}<span class="endpill">${ic('clock', 13)} Fin previsto ${fmt(p.sim.end)}</span></div>` : ''}
      ${has && problemsOf(p.sim).length ? `<div class="sumwarn">${ic('triangle-alert', 13)} ${problemsOf(p.sim).length === 1 ? 'Una visita no entra' : problemsOf(p.sim).length + ' visitas no entran'} en su horario</div>` : ''}</div>
    <span class="chev">${ic('chevron-right', 18)}</span></div>`; }).join('');
}
// Cómo te movés de un lugar al siguiente: una etiqueta con el ícono y los minutos (a pie / en transporte), y al costado lo que ayuda a decidir
// (cuánto serían a pie, o cuánto en transporte si te conviene). La guía del costado imita al mapa: punteada a pie, de guiones en transporte.
// v58.55 · Caminatas 4, parte B: un tramo en transporte dice además qué línea tomar (lib/lineas.js), si la ciudad tiene sus estaciones cargadas y hay una
// que sirva: el chip nombra la línea y debajo van las estaciones, la dirección y las paradas. Los minutos son los del armado: no cambian por la línea.
// v58.56 · El aviso de un día con tramos en taxi. Lo que dice del precio depende de dónde sale: de la tarifa oficial (de la ciudad o nacional), de
// la referencia del país (otras ciudades leídas, o una sola: no se la llama «tarifa oficial»), de la referencia general de Europa (se avisa que puede
// quedar lejos del precio real) o de ningún lado (no hay precio y se dice; hoy no le pasa a ninguna ciudad con taxi).
function notaTaxi(cid) {
  // (revisión independiente, 26/12/2026) la tarifa cargada es la del taxi tomado en la calle o en la parada: pedirlo por app o teléfono suele llevar
  // un recargo, y una app de viajes (que no es un taxi) pone su propio precio. Se dice, porque la opción se llama «Taxi o app».
  const o = origenPrecio(cid), sup = 'suplementos (pedido por app o teléfono, aeropuerto, equipaje, noche o festivos)', app = ' Una app de viajes puede cobrar otro precio.';
  return 'En zonas peatonales, el taxi te deja en el punto más cercano. ' + (
    o === 'general' ? `El tiempo y el precio son estimados: no tenemos la tarifa oficial de esta ciudad ni de su país, así que el precio es una referencia general, calculada con las tarifas oficiales de taxi de otras ciudades de Europa, y puede quedar lejos del precio real.${app}`
    : o === 'mediana' ? `El tiempo y el precio son estimados: no tenemos la tarifa oficial de esta ciudad, así que el precio es una referencia con ${ciudadesDeReferencia(cid) === 1 ? 'la tarifa oficial de taxi de otra ciudad del país' : 'las tarifas oficiales de taxi de otras ciudades del país'}, sin ${sup}.${app}`
    : o ? `El tiempo y el precio son estimados: el precio sale de la tarifa oficial de día del taxi y no incluye ${sup}.${app}`
    : 'El tiempo es estimado. Todavía no tenemos la tarifa oficial de esta ciudad: por eso no mostramos precio.');
}
// v58.57: ¿en esta ciudad los tramos que no se caminan van en el auto del viajero? (eligió «Auto propio o alquilado» y el auto entra)
const viajaEnAuto = cid => !!cid && hayAuto(cid) && moveMode(profileFor(S, cid)) === 'auto';
function legRow(l, fromHotel, back, tour, cid) {
  if (!l) return '';
  // v58.57: un tramo en auto que sin auto iría en tren (una excursión, o más de 10 km) no se cambia a mano ni dice cuánto sería a pie
  const auto = l.mode === 'auto', autoLargo = auto && (!!l.exc || l.straight > 10);
  // v58.61 · un tramo por una subida (funicular, teleférico o tren de montaña): el total y, debajo, sus partes. No se cambia a mano: es la única
  // forma de llegar. El precio no se suma en ningún lado: el aviso del día dice cuánto sale, si se leyó en el sitio oficial
  if (l.sub) {
    const donde = fromHotel ? '<span class="lh">desde el alojamiento</span> ' : back ? '<span class="lh">regreso al alojamiento</span> ' : '';
    return `<div class="legline mv transit subida">${donde}<span class="mvchip">${ic('cable-car', 15)} <b>~${fmtDur(l.min)}</b> en ${esc(l.label)}</span><span class="mvnote">${esc(partesDeSubida(l))} · se paga aparte</span></div>`;
  }
  if (tour && l.mode === 'train') return `<div class="legline">${ic('bus')} ~${fmtDur(l.min)} · traslado incluido en tu excursión organizada</div>`;
  const walk = l.mode === 'walk', taxi = l.mode === 'taxi', gente = S.budget.people || 1, lead = fromHotel ? '<span class="lh">desde el alojamiento</span> ' : back ? '<span class="lh">regreso al alojamiento</span> ' : '';
  const ruta = cid ? rutaDeTramo(l, cid, prof()) : null, linea = chipDeRuta(ruta, l.label);
  const ptx = taxi && cid ? precioTaxi(cid, l.straight, gente) : null;   // v58.56: el precio estimado de un tramo en taxi (null si la ciudad no tiene)
  const chip = walk ? `${ic('footprints', 15)} <b>${fmtDur(l.min)}</b> a pie · ${km(l.km)}${l.real ? '' : ' (aprox.)'}`
    : l.mode === 'train' ? `${ic('train-front', 15)} <b>~${fmtDur(l.min)}</b> en ${esc(l.label)}`
    : taxi ? `${ic('car', 15)} <b>~${fmtDur(l.min)}</b> en taxi o app${ptx ? ` · <span class="txp">${esc(textoRango(ptx))}</span>` : ''}`
    : auto ? `${ic('car-front', 15)} <b>~${fmtDur(l.min)}</b> en auto`
    : linea ? `${ic(iconoDeRuta(ruta), 15)} <b>~${fmtDur(l.min)}</b> en ${esc(linea)}`
    : `${ic(iconoDeTramo(l.label), 15)} <b>~${fmtDur(l.min)}</b> en ${esc(l.label || 'transporte público')}`;
  const notes = [];
  if (!walk && l.mode !== 'train') {
    if (l.walkMin && !autoLargo) notes.push(`a pie serían ${fmtDur(l.walkMin)}`);
    if (taxi) notes.push(!ptx ? 'tiempo estimado · sin precio de referencia en esta ciudad' : ptx.ref === 'mediana' ? 'tiempo y precio estimados · precio de referencia del país' : ptx.ref === 'general' ? 'tiempo y precio estimados · referencia general de Europa' : 'tiempo y precio estimados');
    else if (auto) notes.push('tiempo estimado');   // v58.57: sin precio: los gastos del auto no se suman
    else if (!l.boat) notes.push('estimado');
  }
  // v58.56: en los niveles 1 y 2 de caminata, un tramo en transporte público dice cuánto sería en taxi (tiempo y precio estimados)
  if (l.mode === 'transit' && !l.boat && !l.exc && cid && hayTaxi(cid) && walkLevel(profileFor(S, cid)) <= 2) {
    const pt = precioTaxi(cid, l.straight, gente);
    // revisión del 27/12/2026: una referencia (del país o general) se nombra también acá; en un día sin tramos en taxi no hay aviso que lo explique
    const de = !pt ? '' : pt.ref === 'mediana' ? ', referencia del país' : pt.ref === 'general' ? ', referencia general de Europa' : '';
    notes.push(`en taxi serían ~${fmtDur(taxiMinutes(l.straight))}${pt ? ` <span class="txp">(${esc(textoRango(pt))}${de})</span>` : ''}`);
  }
  if (l.arriba) notes.push('arriba no hay transporte');   // v58.61: entre dos lugares de arriba de una subida solo se camina
  if (walk && !l.arriba && l.transitMin != null && (l.forced || (l.min >= 20 && l.min - l.transitMin >= 8)) && l.transitMin < l.min) notes.push(`en transporte público serían ~${fmtDur(l.transitMin)}`);
  if (l.capped) notes.push('según tu límite de distancia a pie'); else if (l.forced) notes.push('selección manual');
  else if (porTopeDeTramo(l)) notes.push('según tu preferencia de caminata');   // v58.53: va en transporte por el máximo a pie por tramo, aunque a pie se llegue igual o antes
  // v58.56: las formas de hacer un tramo (a pie, transporte público, taxi y, desde la v58.57, auto para quien viaja en auto): se ofrecen las que
  // no están puestas. En Venecia no hay taxi; donde el auto no entra, no hay auto.
  const btn = (m, txt) => `<button class="link sm" onclick="App.legPref('${l.key}','${m}')">${txt}</button>`;
  // v58.57: «Ir en auto» se ofrece solo a quien viaja en auto en esta ciudad (y solo donde el auto entra)
  const enAuto = viajaEnAuto(cid);
  const sw = l.mode === 'train' || l.boat || autoLargo || l.arriba ? '' : [walk ? '' : btn('walk', 'Ir a pie'), l.mode === 'transit' ? '' : btn('transit', 'Usar transporte público'), taxi || !(cid && hayTaxi(cid)) ? '' : btn('taxi', 'Ir en taxi'), auto || !enAuto ? '' : btn('auto', 'Ir en auto')].filter(Boolean).join(' ')
    + (l.forced ? ` <button class="link sm" onclick="App.legPref('${l.key}',null)">Traslado recomendado</button>` : '');
  return `<div class="legline mv ${walk ? 'walk' : 'transit'}${taxi ? ' taxi' : ''}${auto ? ' auto' : ''}${linea ? ' conlinea' : ''}">${lead}<span class="mvchip">${chip}</span>${notes.length ? `<span class="mvnote">${notes.join(' · ')}</span>` : ''}${sw}${htmlRuta(ruta, l.label, l.min)}</div>`;
}
// Avisos de un día con traslado entre ciudades (llegada o salida), también cuando el día está libre
function trFlags(d) {
  const tw = windowOf(d); let h = '';
  if (tw.in) h += `<div class="flag free trflag">${ic(kindOf(tw.in.t.type)[2])} <span>Llegás de ${esc(cityName(tw.in.p.from.city))} a las <b>${fmt(tw.in.arrM)}</b>${tw.in.t.ref ? ' (' + esc(tw.in.t.ref) + ')' : ''}. Podés arrancar el recorrido desde las <b>${fmt(tw.from)}</b>, ${fmtDur(bufOf(tw.in.t.type).after)} después.</span></div>`;   // v58.64: «desde», no «arranca a las»: si el margen termina antes de tu hora de inicio (09:30 si no elegiste otra), el día arranca a esa hora
  if (tw.out) h += `<div class="flag free trflag">${ic(kindOf(tw.out.t.type)[2])} <span>Traslado a ${esc(cityName(tw.out.p.to.city))}: <b>${esc(lineOf(tw.out))}</b>${tw.out.t.ref ? ' (' + esc(tw.out.t.ref) + ')' : ''}. Terminá el recorrido a las <b>${fmt(Math.max(0, tw.until))}</b>, ${fmtDur(bufOf(tw.out.t.type).before)} antes.</span></div>`;
  return h;
}
// Horarios de una parada: «Llegada 11:34 · Comienzo 11:45 · Duración 45 min · Salida 12:30» (una caminata termina en «Fin»).
// El comienzo se muestra cuando difiere de la llegada: el respiro de 10 minutos (redondeado a múltiplo de 5), una hora fija o la apertura.
// Si sobra más de una hora hasta el comienzo, se agrega «Tiempo libre». Cada dato va en su propio tramo para que, si la línea se parte, no quede cortado a la mitad.
function whenLine(s) {
  const gap = s.start - s.arrive, nw = x => `<span class="nw">${x}</span>`;
  return [nw(`Llegada ${fmt(s.arrive)}`), gap >= 60 ? nw(`Tiempo libre ${fmtDur(gap)}`) : '', gap > 0 ? nw(`Comienzo ${fmt(s.start)}`) : '',
    nw(`Duración ${fmtDur(s.end - s.start)}`), nw(`${s.it.cat === 'paseo' ? 'Fin' : 'Salida'} ${fmt(s.end)}`)].filter(Boolean).join(' · ');
}
// Tarjeta del día (v58.5): lo que no entra en su horario, con el dato concreto y cómo arreglarlo, y un lugar que quedó dos veces el mismo día.
// «Mover al Día N» solo aparece si en ese día entra de verdad (la misma simulación del recorrido); lo que tiene entrada u horario fijado solo se puede cambiar de horario.
let FITC = { key: '', map: new Map() };
function fitTargets(d, id) {
  // la clave tiene todo lo que mueve el recorrido de un día (visitas y sus horas, entradas, «Desde/Hasta las», hotel y fechas, ritmo, pausas y traslados)
  const key = JSON.stringify([S.assign.map(a => [a.id, a.day, a.time, a.after, a.outside, pauseMin(a.pause)]), S.tickets.map(t => [t.placeId, t.date, t.time]), S.limits, S.starts, S.trip, S.legPrefs, S.prefs, S.cityPrefs, S.cuts, S.transfers, (S.myPlaces || []).length, (S.customWalks || []).length]);
  if (FITC.key !== key) FITC = { key, map: new Map() };
  const k = d + ':' + id;
  if (!FITC.map.has(k)) FITC.map.set(k, moveTargets(d, id, { max: 2 }));
  return FITC.map.get(k);
}
function dayCheck(d, p) {
  const pr = problemsOf(p.sim).filter(x => BY_ID[x.rootId]), dups = dupIds(d).filter(id => BY_ID[id]);
  if (!pr.length && !dups.length) return '';
  const rows = pr.map(x => {
    const id = x.rootId, it = BY_ID[id], a = getAssign(id, d);
    let acts;
    if (x.fixed || (a && a.time)) acts = `<button class="btn sm ghost" onclick="App.open('${id}', true)">${ic('clock', 15)} Modificar horario</button>`;
    else {
      const ts = fitTargets(d, id);
      acts = (ts.length ? ts.map(t => `<button class="btn sm" onclick="App.fitMove('${id}',${d},${t.k})">Mover al ${dlab(t.k)}</button>`).join('') : '')
        + (canOutside(it) ? `<button class="btn sm ghost" onclick="App.setOutside('${id}',${d},true)">Visita exterior</button>` : '')
        + `<button class="rmbtn" onclick="App.askRemove('${id}',${d})" title="Quitar del ${dlab(d)}">Quitar</button>`
        + (ts.length ? '' : `<div class="dcnote">No hay otro día de esta ciudad donde entre en su horario.</div>`);
    }
    return `<div class="dcrow"><div class="dctxt">${esc(problemText(x, d))}</div><div class="dcact">${acts}</div></div>`;
  }).join('') + dups.map(id => `<div class="dcrow"><div class="dctxt">«${esc(BY_ID[id].name)}» está dos veces el mismo día.</div><div class="dcact"><button class="btn sm" onclick="App.dedupe('${id}',${d})">Dejar una sola</button></div></div>`).join('');
  const head = pr.length ? `${pr.length === 1 ? 'Una visita no entra' : pr.length + ' visitas no entran'} en su horario` : 'Hay un lugar repetido en este día';
  return `<div class="daycheck" role="group" aria-label="${esc(head)}"><div class="dchead">${ic('triangle-alert')} <b>${head}</b></div>${rows}</div>`;
}
// v58.50 · Caminatas 1: de qué está hecho el «A pie» del día. Los renglones suman el total tal como se ven (tres, o cuatro si hay tramos con línea); los 200 m por lugar son un mínimo estimado
// (un piso: en un museo grande se camina más) y lo que no sale de una ruta real lleva «(aprox.)».
// v58.55: si algún tramo en transporte muestra su línea, un cuarto renglón dice cuánto se camina hasta las estaciones. Es estimado.
// v58.58 · Caminatas 5B (Franco, 27/12/2026): ese renglón SUMA al total, y con ese total se avisa si el día supera el máximo. El número lo anota el
// armado en cada tramo (w.estaciones: lo que simulate() guardó), sin cambiar ningún tramo: no hay una cuenta aparte.
function walkBreakdown(w, open, noHotel) {
  const row = (k, txt, v, aprox) => `<div class="wbrow" data-k="${k}"><span class="wbl">${txt}${aprox ? ' <i>(aprox.)</i>' : ''}</span><b>${fmtRenglon(v)}</b></div>`;
  const hayEst = visto(w.estaciones) > 0;
  const est = hayEst ? `<div class="wbrow wbest" data-k="estaciones"><span class="wbl">Hasta las estaciones <span class="wbnw">(estimado)</span></span><b>${fmtRenglon(w.estaciones)}</b></div>` : '';
  return `<div id="walkbd" class="walkbd"${open ? '' : ' hidden'}>${row('traslados', 'Traslados a pie', w.traslados, w.trasladosAprox)}${row('paseos', 'Paseos a pie', w.paseos, w.paseosAprox)}${row('visitas', 'Dentro de las visitas <span class="wbnw">(mínimo estimado)</span>', w.visitas)}${est}
    <p class="wbnote">Se cuentan 200 m por lugar. En museos grandes, parques y excursiones se camina más.</p>${hayEst ? '<p class="wbnote wbestn">Lo de las estaciones es una estimación: la distancia en línea recta hasta cada estación, más un 30 %.</p>' : ''}${noHotel ? '<p class="wbnote wbhotel">Sin alojamiento cargado: no cuenta la ida y la vuelta.</p>' : ''}</div>`;
}
function dayTimeline(d) {
  const p = PLANS[d], color = dayColor(d);
  if (!p || !p.order.length) return `${trFlags(d)}<div class="card empty">${dlabC(d)} libre. Tocá lugares en el mapa y elegí <b>${dlab(d)}</b>.</div>`;
  const r = p.sim, hotel = hotelOf(d), j = jour(d), cid = jCity(d), lineas = rutasDelDia(r, cid, prof());   // v58.55: las líneas de los tramos en transporte del día
  // v58.52: las pausas entre lugares del día. Si alguna cuenta, los avisos de «terminás tarde» proponen también acortar una pausa
  const pzs = dayPauses(d, p), pzAt = new Map(pzs.filter(x => x.active).map(x => [x.i, x]));
  const mover = pzAt.size ? 'Pasá alguna visita a otro día o acortá una pausa.' : 'Pasá alguna visita a otro día.';
  let h = '';
  if (j && j.shared) {
    const both = journeys().filter(x => x.date === j.date), first = both[0], second = both[both.length - 1];
    h += `<div class="flag free switchday">${ic('repeat')} Día de cambio de ciudad: primero <b>${esc(cityName(first.city))}</b> y después <b>${esc(cityName(second.city))}</b>.${first.k !== d && PLANS[first.k] && PLANS[first.k].order.length ? ` Acá empezás cuando terminás en ${esc(cityName(first.city))} (${fmt(PLANS[first.k].sim.end)}).` : ''} El traslado no se muestra.</div>`;
  }
  h += trFlags(d);
  const twOut = windowOf(d).out;   // v58.64: el aviso nombra el margen del medio de ese traslado
  if (r.overTransfer > 0) h += `<div class="flag warn">${ic('triangle-alert')} Con este recorrido terminás a las ${fmt(r.end)}, después de las ${fmt(Math.max(0, r.endMax))} (${twOut ? fmtDur(bufOf(twOut.t.type).before) + ' ' : ''}antes de tu traslado). ${mover}</div>`;
  h += dayCheck(d, p);
  const w = walkOf(r), wOpen = UI.walkOpen === d;
  const nTaxi = [...r.steps.map(x => x.leg), r.back].filter(x => x && x.mode === 'taxi').length;   // v58.56: tramos en taxi del día
  const nAuto = [...r.steps.map(x => x.leg), r.back].filter(x => x && x.mode === 'auto').length;   // v58.57: tramos en auto del día
  h += `<div class="statcard"><div class="sctitle">${esc(dayTitle(d))}</div><div class="scgrid"><button type="button" class="scwalk" aria-expanded="${wOpen}" aria-controls="walkbd" onclick="App.walkToggle(${d})">${ic('footprints', 20)}<b>${fmtTotal(totalDia(w))}</b><small>A pie ${ic('chevron-down', 13)}</small></button><div>${ic(nAuto && nAuto === r.transitLegs ? 'car-front' : nTaxi && nTaxi === r.transitLegs ? 'car' : 'tram-front', 20)}<b>${r.transitLegs} ${r.transitLegs === 1 ? 'tramo' : 'tramos'}</b><small>${medioDelDia(r.transitLegs, nTaxi, nAuto)}</small></div><div>${ic('clock', 20)}<b>${fmt(r.end)}</b><small>Fin previsto</small></div></div>${walkBreakdown(w, wOpen, !hotel)}<button class="btn line block seemapbtn" onclick="App.dayMap(${d})">${ic('map', 18)} Ver en el mapa</button></div>`;
  if (earlyDays([d], prof().pace).length && earlyCands(d).some(c => !c.over.length && c.it.cat !== 'restaurante' && c.it.cat !== 'tienda')) h += `<div class="flag free early">${ic('clock')} Terminás temprano (a las ${fmt(r.end)}). <button class="link sm" onclick="App.early(${d})">Añadir actividades</button></div>`;
  if (r.dayFrom != null && r.dayFrom !== INICIO_RECOMENDADO) h += `<div class="flag free">${ic('clock')} Elegiste empezar a las ${fmt(r.dayFrom)}. <button class="link sm" onclick="App.clearStart(${d})">Quitar</button></div>`;
  if (r.limitMax != null) {
    h += r.overLimit > 0
      ? `<div class="flag warn">${ic('triangle-alert')} Elegiste terminar a las ${fmt(r.limitMax)} y con este recorrido terminás a las ${fmt(r.end)}.${r.lateFixed ? ' Incluye una visita con hora o entrada fija, que no se mueve sola.' : ' ' + mover} <button class="link sm" onclick="App.clearLimit(${d})">Quitar el límite</button></div>`
      : `<div class="flag free">${ic('clock')} Elegiste terminar a las ${fmt(r.limitMax)}. <button class="link sm" onclick="App.clearLimit(${d})">Quitar</button></div>`;
  }
  if (r.end > 22 * 60) h += `<div class="flag warn">${ic('triangle-alert')} Jornada extensa: terminás después de las 22 h. ${mover}</div>`;
  const cut = cutOf(d);
  if (cut) {
    h += `<div class="flag free cutinfo">${ic('coffee')} <span><b>Jornada con pausa:</b> ${fmt(cut.s)} a ${fmt(cut.a)} y ${fmt(cut.b)} a ${fmt(cut.e)}</span> <button class="link sm" onclick="App.cutRemove(${d})">Eliminar pausa</button></div>`;
    if (r.cutAt < 0) h += `<div class="flag free">Con este recorrido terminás a las ${fmt(r.end)}, antes de la pausa de ${fmt(cut.a)}: la pausa no hace falta.</div>`;
    else if (r.cutAt === 0) h += `<div class="flag warn">${ic('triangle-alert')} Ninguna visita entra antes de la pausa de ${fmt(cut.a)}: el recorrido empieza recién a las ${fmt(cut.b)}. Pasá algo corto a este día o eliminá la pausa.</div>`;
    if (r.end > cut.e) h += `<div class="flag warn">${ic('triangle-alert')} Terminás a las ${fmt(r.end)}, después de las ${fmt(cut.e)} que elegiste. ${mover}</div>`;
    // v58.52: la pausa por horario ya no se crea ni se cambia (se conserva y se puede eliminar); las pausas nuevas van entre lugares
    h += `<div class="cutold small">Para poner pausas entre lugares, eliminá primero esta pausa por horario.</div>`;
  } else h += `<div class="cutbar"><button class="link sm" onclick="App.pauseAdd(${d})">${ic('coffee')} Agregar una pausa</button><span class="small">Entre dos lugares: un café, un almuerzo, un descanso.</span></div>`;
  // lo que se pierde por varias pausas juntas y ninguna explica sola (cada fila avisa lo que se pierde por ella): lo dice el día
  const pzJoint = jointLost(d, pzs, p);
  if (pzJoint.length) h += `<div class="flag warn pzday">${ic('triangle-alert')} ${esc(lostShort(pzJoint, true))} Acortá o quitá alguna.</div>`;
  // v58.61 · subidas del día: se pagan aparte; el precio solo si se leyó en el sitio oficial (con el sitio y la fecha), y qué conviene confirmar
  for (const x of subidasDelDia(r)) h += `<div class="flag free subida" data-subida="${x.id}">${ic('cable-car')} <span>${esc(avisoSubida(x, iso(tripDate(d))))}</span></div>`;
  h += `<div class="edge">${hotel ? ic('bed-double') + ' Salida del alojamiento' : ic('play') + ' Inicio del recorrido'} · ${fmt(r.dayStart)}</div>`;
  // ¿hay una excursión organizada comprada este día? (el tren de ida y vuelta va incluido)
  const tourDay = r.steps.some(s => s.it.cat === 'excursion' && S.tickets.some(t => t.placeId === s.id && dIdx(t.date, t.placeId) === d));
  r.steps.forEach((s, i) => {
    const it = s.it, root = rootOf(it);
    if (cut && i === r.cutAt) h += `<div class="cutrow"><span>${ic('coffee')}</span><div><b>Pausa de ${fmt(cut.a)} a ${fmt(cut.b)}</b><small>${fmtDur(cut.b - cut.a)} sin actividades · retomás ${fmt(cut.b)}</small></div></div>`;
    h += s.leg ? legRow(s.leg, i === 0 && hotel, false, tourDay, cid) : `<div class="legline short"></div>`;
    const tkSame = S.tickets.filter(t => t.placeId === s.id && dIdx(t.date, t.placeId) === d);
    const tkOther = S.tickets.filter(t => t.placeId === s.id && dIdx(t.date, t.placeId) !== d);
    const flags = [];
    if (s.sinSubida) flags.push(`<span class="flag warn">${ic('triangle-alert')} ${esc(textoCierre(it, iso(tripDate(d))) || 'No se puede subir ese día')}</span>`);   // v58.61: la subida no funciona ese día
    else if (s.closedDay) flags.push(`<span class="flag warn">${ic('triangle-alert')} Cerrado ese día (cierra los ${CLOSED_TXT[tripDate(d).getDay()]})</span>`);
    if (s.offSeason) flags.push(`<span class="flag warn">${ic('triangle-alert')} Abre solo de abril a octubre</span>`);
    if (s.late) flags.push(`<span class="flag warn">${ic('triangle-alert')} ${tkSame.length ? 'Conflicto con el horario de tu entrada' : 'Conflicto con el horario que fijaste'}</span>`);
    if (clashOn(iso(tripDate(d)), s.start, s.end)) flags.push(`<span class="flag warn">${ic('triangle-alert')} Cae dentro de tu traslado entre ciudades</span>`);
    if (s.lateClose && !s.closedDay) flags.push(`<span class="flag warn">${ic('triangle-alert')} Tiempo de visita limitado: llegás cerca del cierre</span>`);
    if (hoursState(it) === 'sinDato') flags.push(`<span class="flag free">${ic('clock')} Horario sin confirmar: se usó de ${it.open} a ${it.close}</span>`);
    tkOther.forEach(t => flags.push(`<span class="flag warn">${ic('triangle-alert')} Tu entrada es para ${dIdx(t.date, t.placeId) >= 0 ? 'el ' + dlab(dIdx(t.date, t.placeId)) : 'otra fecha'} (${fmtDay(new Date(t.date + 'T12:00:00'))})</span>`));
    const blkRow = hasEntry(it) && s.outside ? entryBlock(it, d, (getAssign(it.id, d) || {}).time) : '';
    if (s.outside) flags.push(`<span class="flag free">${ic('eye')} Visita exterior · ~${OUTSIDE_MIN} min</span>`);
    if (blkRow) flags.push(`<span class="flag warn">${ic('lock')} Para entrar: ${blkRow}</span>`);
    if (s.fixed != null && !tkSame.length) flags.push(`<span class="flag ok">${ic('clock')} Horario fijado: ${fmt(s.fixed)}</span>`);
    let status;
    if (tkSame.length) status = tkSame.map(t => `<div class="suggest"><span class="flag ok">${it.cat === 'excursion' ? `${ic('bus')} Tu excursión: salida ${t.time}` : `${ic('ticket')} Tu entrada: ${t.time}`} · ${esc(t.provider)}</span><button class="btn sm ghost" onclick="App.ticket('${t.id}')">Ver entrada</button></div>`).join('');
    // v58.57: a quien viaja en auto la excursión se le arma en auto (el tiempo está en el tramo); el tren u ómnibus queda como la otra forma de ir.
    // Antes decía «Por tu cuenta: ~35 min en tren» debajo de un tramo en auto, que parecían dos tiempos para lo mismo. Los barcos no cambian.
    // (Solo si algún tramo de este lugar va en auto ese día: sin alojamiento y con la excursión como único lugar no hay tramos, y decir «en auto»
    // sin un tiempo a la vista confundía.)
    else if (it.cat === 'excursion') status = `<div class="suggest"><span class="small">${[s.leg, (r.steps[i + 1] || {}).leg, i === r.steps.length - 1 ? r.back : null].some(l => l && l.mode === 'auto') ? `${ic('car-front')} Por tu cuenta, en auto · en ${esc(it.access.label)} serían ~${fmtDur(it.access.min)}` : `${ic('train-front')} Por tu cuenta: ~${fmtDur(it.access.min)} en ${esc(it.access.label)}`}</span><button class="btn sm" onclick="App.compare('${it.id}')">Excursiones organizadas</button></div>`;
    else if (s.outside) status = `<span class="small">Sin entrada: lo ves desde afuera.</span>`;
    else if (it.ticket) { const sg = suggestTime(it, s.start);   // v58.19 (AUD-02): un turno que se puede comprar; si llegás después del último, se dice
      status = `<div class="suggest"><span class="small">${sg.time ? `Horario recomendado: <b>${sg.time}</b>` : `Llegás después del último turno (${sg.last})`}</span><button class="btn sm" onclick="App.compare('${it.id}')">Comprar entrada</button></div>`; }
    else if (it.virtual) status = `<span class="flag free">${ic('footprints')} Parte de “${esc(root.name)}” (${km(it.km)}): los lugares que quedan en su camino se visitan durante el paseo a pie, sin volver sobre tus pasos</span>`;
    else if (it.cat === 'paseo') status = `<span class="flag free">${ic('footprints')} ${it.custom ? 'Paseo a pie creado por vos' : walkTag(it)} de ${km(it.km)}</span>`;
    else if (it.meal) status = `<span class="flag free">${ic('utensils')} Programado en horario de comida</span>`;
    else status = '';
    const left = it.cat === 'excursion' ? '' : `<button class="link sm" onclick="App.open('${root.id}', true)">${ic('clock')} ${s.fixed != null && !tkSame.length ? 'Modificar horario' : 'Fijar horario'}</button>${(canOutside(it) || s.outside) && !tkSame.length && !blkRow ? ` · <button class="link sm" onclick="App.setOutside('${it.id}',${d},${!s.outside})">${s.outside ? 'Visita interior' : 'Visita exterior'}</button>` : ''}`;
    const acts = isCont(it) ? '' : `<div class="stopact"><div class="stopleft">${left}</div><button class="rmbtn" onclick="App.askRemove('${root.id}',${d})" title="Quitar del ${dlab(d)}">Quitar</button></div>`;
    h += `<div class="stop ${UI.sel === root.id ? 'sel' : ''}" data-root="${root.id}">
      <div class="sthumb" onclick="App.select('${root.id}')" title="Mostrar en el mapa">${thumbTile(root)}<span class="num" style="background:${color}">${i + 1}</span></div>
      <div class="sbody"><h4 onclick="App.select('${root.id}')" title="Mostrar en el mapa">${esc(it.name)}</h4>
      ${it.cat === 'paseo' ? `<div class="tourtag">${ic('footprints', 13)} Paseo a pie · ${km(it.km)}</div>` : ''}
      <div class="when">${whenLine(s)}</div></div>
      <div class="sextra">${flags.join(' ')}${status}${acts}</div></div>`;
    if (pzAt.has(i)) h += pauseRow(d, pzAt.get(i));   // la pausa de después de este lugar
  });
  pzs.filter(x => !x.active).forEach(x => { h += pauseRow(d, x); });   // la del último lugar del día no cuenta: se muestra apagada
  if (r.back) h += legRow(r.back, false, true, tourDay, cid) + `<div class="edge">${ic('bed-double')} Llegada al alojamiento · ${fmt(r.end)}</div>`;
  if (lineas.conLinea) h += `<p class="lineasnota">${ic('info', 14)} ${NOTA_LINEAS}</p>`;   // v58.55: de dónde salen las líneas, y que no son horarios
  if (nTaxi) h += `<p class="lineasnota taxinota">${ic('car', 14)} ${notaTaxi(cid)}</p>`;   // v58.56: una vez por día
  // v58.57: el aviso del auto, una vez por día; y donde el auto del visitante no entra, por qué el día no tiene tramos en auto
  if (nAuto) h += `<p class="lineasnota autonota">${ic('car-front', 14)} ${esc(avisoAuto())}</p>`;
  else if (cid && !hayAuto(cid) && moveMode(profileFor(S, cid)) === 'auto') h += `<p class="lineasnota autonota sinauto">${ic('car-front', 14)} ${esc(avisoSinAuto(cid))}</p>`;
  return h;
}

/* ---------------- PAUSAS ENTRE LUGARES (v58.52 · Extensión Caminatas 2) ---------------- */
// «Agregar una pausa» pregunta entre qué lugares va, cuánto dura (de a 15 minutos, hasta 4 horas) y, si se quiere, un nombre. La pausa queda guardada
// en la visita del lugar de antes (a.pause = { m, n? }); corre las horas de lo que sigue y no reordena el día (eso lo hace el armado, en optimizer.js).
// La cuenta de «qué se pierde», la duración recomendada y los textos del aviso están en lib/pausadia.js; acá solo se dibuja y se guarda.
const placeName = id => (BY_ID[id] ? rootOf(BY_ID[id]).name : '');
const quoted = ids => joinNames(ids.map(id => `«${placeName(id)}»`));
const outsLabel = outs => outs.length === 1 ? `Ver ${quoted(outs)} solo por fuera` : `Ver solo por fuera: ${quoted(outs)}`;
// ¿Sirve «solo por fuera»? Solo si TODO lo que se pierde es por el cierre, esos lugares se pueden ver por fuera (la regla de siempre, exterior.js), no tienen
// hora fijada ni entrada ese día y, con el día vuelto a ordenar, la pausa sigue contando y ya no se pierde nada. Devuelve esos lugares, o null.
// Cada uno va con su jornada, [{ id, day }]: en un día de cambio de ciudad, lo que se pierde puede estar en la jornada siguiente (la otra ciudad).
function pauseOuts(d, id, m, lost) {
  if (!lost.length || lost.some(l => l.kind !== 'late')) return null;
  const outs = lost.map(l => ({ id: l.rootId, day: l.day == null ? d : l.day }));
  for (const o of outs) {
    const it = BY_ID[o.id], a = getAssign(o.id, o.day);
    if (!it || !a || a.time || !canOutside(it) || S.tickets.some(t => t.placeId === o.id && dIdx(t.date, t.placeId) === o.day)) return null;
  }
  const r = pauseTrial(d, id, m, outs);
  return r && r.active && !r.lost.length ? outs : null;
}
const outIds = outs => outs.map(o => o.id);
// La fila de una pausa en el recorrido del día (x viene de dayPauses). La del último lugar del día no cuenta: se ve apagada, con «Quitar».
function pauseRow(d, x) {
  const head = `<span class="pzic">${ic('coffee', 18)}</span><div class="pzbody"><b class="pzlabel">${esc(pauseLabel(x))}</b>`;
  if (!x.active) return `<div class="pauserow off" data-pz="${x.id}">${head}<small class="pzinfo">${fmtDur(x.m)} · no cuenta: no hay otro lugar después</small></div><button class="link sm" onclick="App.pauseSet(${d},'${x.id}',0)">Quitar</button></div>`;
  let warn = '';
  if (x.lost.length) {
    const outs = pauseOuts(d, x.id, x.m, x.lost);
    warn = `<div class="pzwarnbox"><span class="pzwarn">${ic('triangle-alert')} ${esc(lostShort(x.lost))}</span><div class="pzacts"><button class="btn sm pzbest" onclick="App.pauseSet(${d},'${x.id}',${x.best})">${x.best ? 'Dejarla en ' + fmtDur(x.best) : 'Quitar la pausa'}</button>${outs ? `<button class="btn sm ghost pzout" onclick="App.pauseOutside(${d},'${x.id}')">${esc(outsLabel(outIds(outs)))}</button>` : ''}</div></div>`;
  }
  return `<div class="pauserow${warn ? ' warn' : ''}" data-pz="${x.id}">${head}<small class="pzinfo">${fmtDur(x.m)} · de ${fmt(x.from)} a ${fmt(x.to)}</small></div><button class="link sm pzedit" onclick="App.pauseEdit(${d},'${x.id}')">Cambiar</button>${warn}</div>`;
}
const pzTag = txt => `<span class="tag" style="background:var(--accent-soft);color:var(--accent)">${ic('coffee')} <span id="pz_tag">${txt}</span></span>`;
function pauseOpen(d, id) {
  const has = groupPause(d, id);
  PZ = { d, id, m: has ? has.m : 30, n: has ? has.n || '' : '', fromPause: !!has, trial: null };
  pauseForm();
}
// Paso 1: entre qué lugares, cuánto dura y el nombre. (openModal no pasa por closeModal: PZ sigue siendo esta ventana)
function pauseForm() {
  const { d } = PZ, p = PLANS[d], gaps = p ? dayGaps(p.sim.steps) : [], cur = groupPause(d, PZ.id);
  const rows = gaps.map(g => {
    const has = groupPause(d, g.id);
    return `<label class="pzgap"><input type="radio" name="pz_gap" value="${g.id}" ${g.id === PZ.id ? 'checked' : ''} onchange="App.pausePick('${g.id}')"><span>Después de <b>${esc(placeName(g.id))}</b> · antes de <b>${esc(placeName(g.next))}</b>${has ? `<small>Ya tiene una pausa de ${fmtDur(has.m)}</small>` : ''}</span></label>`;
  }).join('');
  openModal(`${pzTag(cur ? 'Cambiar la pausa' : 'Agregar una pausa')}
    <h2>${dlab(d)} · Pausa entre lugares</h2>
    <p class="desc">La pausa corre el horario de lo que sigue. El orden del día no cambia.</p>
    <div class="pzq" id="pz_gapq">¿Entre qué lugares?</div>
    <div class="pzgaps" role="radiogroup" aria-labelledby="pz_gapq">${rows}</div>
    <div class="pzgrid">
      <label class="pzf"><span class="pzq">¿Cuánto dura?</span><select id="pz_min">${pauseOptions().map(m => `<option value="${m}" ${m === PZ.m ? 'selected' : ''}>${fmtDur(m)}</option>`).join('')}</select></label>
      <label class="pzf"><span class="pzq">Nombre (opcional)</span><input type="text" id="pz_name" maxlength="${PAUSE_NAME_MAX}" placeholder="Café, almuerzo, descanso…" value="${esc(PZ.n)}" autocomplete="off" enterkeyhint="done" onkeydown="if(event.key==='Enter')App.pauseApply()"></label>
    </div>
    <button class="btn block" id="pz_save" style="margin-top:14px" onclick="App.pauseApply()">Guardar pausa</button>
    <button class="btn block line" id="pz_del" style="margin-top:8px" ${cur ? '' : 'hidden'} onclick="App.pauseDel()">Quitar la pausa</button>`, 'pop pzmodal');
}
// Paso 2 (solo si con esa pausa se pierde algo): qué se pierde y las salidas. Lo pidió Franco el 25/12/2026: que avise y dé a elegir entre modificar la
// pausa (la app recomienda la duración más larga con la que entra todo) o ver ese lugar solo por fuera; se suma «dejarla así» (un museo no se ve por fuera).
function pauseWarn() {
  const { d, id, m, trial: r } = PZ, outs = pauseOuts(d, id, m, r.lost);
  openModal(`${pzTag(esc(pauseLabel({ m, n: PZ.n })) + ' · ' + fmtDur(m))}
    <h2>Con esta pausa te perdés algo</h2>
    <p class="desc">${dlab(d)}, después de <b>${esc(placeName(id))}</b>.</p>
    <div id="pz_lost">${r.lost.map(l => `<p class="pzlost">${ic('triangle-alert')} <span>${esc(lostLong(l, m))}</span></p>`).join('')}</div>
    <div class="stack" style="margin-top:14px">
      ${r.best ? `<button class="btn block" id="pz_best" onclick="App.pauseBest()">Dejar la pausa en ${fmtDur(r.best)}</button><p class="small pzhint">Es lo más largo sin perder ${r.lost.length === 1 ? 'esa visita' : 'esas visitas'}.</p>`
        : `<p class="small pzhint" id="pz_none">Acá no entra una pausa sin perder ${r.lost.length === 1 ? 'esa visita' : 'esas visitas'}.</p>`}
      ${outs ? `<button class="btn block line" id="pz_out" onclick="App.pauseOut()">${esc(outsLabel(outIds(outs)))}</button>` : ''}
      <button class="btn block line" id="pz_keep" onclick="App.pauseKeep()">Dejar la pausa de ${fmtDur(m)}</button>
      <button class="link quiet" id="pz_back" onclick="App.pauseBack()">Volver</button>
    </div>`, 'pop pzmodal');
}
// Guarda (p = null: la quita) como una sola operación: una pausa por lugar y, si se eligió, esos lugares pasan a «solo por fuera»
// (outs: [{ id, day }], como los devuelve pauseOuts: cada lugar, en su jornada)
function pauseSave(d, id, p, outs = []) {
  const a = getAssign(id, d);
  if (!a) { closeModal(); return false; }
  const ok = tx(() => {
    for (const x of S.assign) if (x.day === d && x.id === id) delete x.pause;   // una sola por lugar (también si el lugar quedó repetido ese día)
    if (p) a.pause = p;
    outs.forEach(o => { const v = getAssign(o.id, o.day); if (v) v.outside = true; });
  });
  if (!ok) return false;
  if (PZ) closeModal();
  refresh();
  const base = p ? `${dlab(d)}: pausa de ${fmtDur(p.m)} después de ${placeName(id)}` : `${dlab(d)}: pausa quitada`;
  toast(outs.length ? `${base}. ${quoted(outIds(outs))} ${outs.length === 1 ? 'queda' : 'quedan'} como visita exterior.` : base, outs.length ? 4600 : 2600);
  return true;
}

/* ---------------- ENTRADAS ---------------- */
const CURS = TOKENS;      // las 14 monedas (data/monedas.js): las de siempre primero (€ £ US$ Kč) y después las del catálogo (HUF, TRY…)
// La moneda de una entrada, como se escribe en pantalla y en los formularios. Una vieja que no trae la suya se lee en la de su ciudad de antes (euros en las 14 que pasaron a su moneda en la v58.7)
const curTok = t => tokenOf(ticketCur(t, BY_ID[t.placeId]));
const priceTxt = t => fmtLocal(t.price, curTok(t));
// Lo pagado en entradas, por moneda: «€ 64,00 · US$ 20,00 · HUF 12.000»
function paidTotals() {
  const m = {};
  for (const t of S.tickets) if (t.price > 0) { const c = curTok(t); m[c] = (m[c] || 0) + t.price; }
  return Object.entries(m).map(([c, v]) => fmtLocal(v, c));
}
function renderTickets() {
  if (noTrip()) { $('#pbody').innerHTML = noTripCard('ticket', 'Tus entradas, en un solo lugar', 'Cuando armes tu viaje vas a poder reservar y guardar tus entradas acá.'); return; }
  const k = S.trip.days;
  if (UI.ticketDay >= k) UI.ticketDay = 0;
  const F = UI.tkFilter || 'all', fOk = t => F === 'all' || (F === 'used') === !!t.used;
  const byDay = [...Array(k)].map((_, d) => S.tickets.filter(t => dIdx(t.date, t.placeId) === d).sort((a, b) => a.time.localeCompare(b.time)));
  const outside = S.tickets.filter(t => dIdx(t.date, t.placeId) < 0 && fOk(t)).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const d = UI.ticketDay, all = byDay[d], list = all.filter(fOk);
  const nUsed = S.tickets.filter(t => t.used).length, nAll = S.tickets.length, tot = paidTotals();
  let html = '';
  if (nAll) html += `<div class="tkfilters" role="tablist">${[['all', 'Todas', nAll], ['pend', 'Pendientes', nAll - nUsed], ['used', 'Utilizadas', nUsed]].map(([f, l, n]) => `<button role="tab" aria-selected="${F === f}" class="tkchip ${F === f ? 'on' : ''}" onclick="App.tkFilter('${f}')">${l} <i>${n}</i></button>`).join('')}</div>
    ${tot.length ? `<p class="tktot">${ic('wallet', 14)} Pagado en entradas: <b>${tot.join(' · ')}</b></p>` : ''}`;
  html += `<div class="strip">${byDay.map((l, i) => { const dt = tripDate(i); return `<button class="dcell ${i === d ? 'active' : ''} ${l.length ? 'has' : ''}" style="--c:${dayColor(i)}" onclick="App.ticketDay(${i})">
      <span class="wd">${dt.toLocaleDateString('es', { weekday: 'short' })}</span><span class="dn">${dt.getDate()}</span><span class="cnt">${l.length ? l.length + ' entr.' : isMulti() ? esc(cityName(jCity(i))) : dlab(i)}</span></button>`; }).join('')}</div>
    <h3 class="cap">${tripDate(d).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })}${isMulti() ? ' · ' + esc(cityName(jCity(d))) : ''}</h3>`;
  if (list.length) html += list.map(t => tkCard(t)).join('');
  else if (all.length) html += `<div class="card empty">Este día no tiene entradas ${F === 'used' ? 'utilizadas' : 'pendientes'}. <button class="link" onclick="App.tkFilter('all')">Ver todas</button></div>`;
  else html += `<div class="emptycard"><span class="emptyic">${ic('ticket', 28)}</span><h3>Tus entradas, en un solo lugar</h3><p>Todavía no tenés entradas registradas para este día.</p><button class="btn" onclick="App.manual()">＋ Registrar entrada</button></div>`;
  if (outside.length) html += `<h3 style="margin-top:18px">Fuera de las fechas del viaje</h3>` + outside.map(t => tkCard(t, true)).join('');
  if (all.length) html += `<button class="btn block line" style="margin-top:10px" onclick="App.manual()">＋ Registrar entrada</button>`;
  if (S.tickets.some(t => !t.used)) html += `<button class="btn block line" style="margin-top:8px" onclick="App.tkCalAll()">${ic('calendar-plus', 17)} Agregar las pendientes al calendario</button>`;
  html += `<div class="notice">Las compras de este prototipo son <b>simuladas</b>: no se cobra nada ni se emiten entradas reales. Tus propias entradas (con sus PDF, fotos o QR) se guardan solo en este dispositivo.</div>`;
  $('#pbody').innerHTML = html;
  stripKeep($('#pbody'), '.strip', '.dcell.active', 'tkstrip');
  flushThumbs();
}
const PDF_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#e5484d"/><path d="M14 2v5h5z" fill="#f7a6a8"/><text x="11.6" y="17.2" font-size="6.6" font-weight="800" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif">PDF</text></svg>`;
function tkCard(t, showDate) {
  const it = BY_ID[t.placeId], nf = (t.files || []).length;
  // foto chica del lugar (o el ícono de su categoría); si el lugar ya no existe, el ícono de entrada
  const th = it ? thumbTile(it) : `<span class="th">${ic('ticket', 22)}</span>`;
  return `<div class="tk ${t.used ? 'used' : ''}"><div class="tkl"><div class="time">${t.time}</div><span class="tkth">${th}</span></div><div class="grow">
    <h4>${it ? esc(it.name) : 'Lugar'}${t.used ? ` <span class="usedtag">${ic('check', 12)} Utilizada</span>` : ''}</h4>
    <div class="small">${showDate ? fmtDay(new Date(t.date + 'T12:00:00')) + ' · ' : ''}${esc(t.provider)}${t.option ? ' · ' + esc(t.option) : ''}</div>
    <div class="small">${t.qty} persona${t.qty > 1 ? 's' : ''}${t.price > 0 ? ' · Pagado ' + priceTxt(t) : t.price === 0 ? ' · Gratis' : ''}${t.holder ? ' · titular de la reserva: ' + esc(t.holder) : ''}</div>
    ${nf ? `<div class="small tkatt">${ic('paperclip', 13)} ${nf} archivo${nf > 1 ? 's' : ''} adjunto${nf > 1 ? 's' : ''}</div>` : ''}
    ${t.code ? `<div class="code">Código ${t.code} <span>(simulado)</span></div>` : ''}
    <div class="tkacts"><button class="pdfbtn" onclick="App.ticket('${t.id}')" title="Ver la entrada para mostrar en la puerta">${PDF_ICON}<span>Ver entrada</span></button><button class="link" onclick="App.tkUsed('${t.id}')">${t.used ? 'Marcar pendiente' : 'Marcar utilizada'}</button><button class="link danger" onclick="App.delTicket('${t.id}')">Eliminar</button></div>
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
  const dt = new Date(t.date + 'T12:00:00'), m = $('#modal'), keep = m.classList.contains('tkmodal') && m.classList.contains('open') ? m.scrollTop : 0;
  const cell = (k, v) => v ? `<div><small>${k}</small><b>${v}</b></div>` : '';
  openModal(`<div class="tkview">
    <div class="tkhead"><span class="prov" style="color:${pv ? pv.color : 'var(--ink)'}">${esc(t.provider)}</span>${t.code ? '<span class="tkdemo">ENTRADA DE EJEMPLO</span>' : t.used ? '<span class="tkdemo ok">UTILIZADA</span>' : ''}</div>
    <h2>${it ? esc(it.name) : 'Lugar'}</h2>
    <div class="tkgrid">${cell('Fecha', (s2 => s2.charAt(0).toUpperCase() + s2.slice(1))(dt.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })))}${cell('Hora', t.time)}${cell('Personas', t.qty)}${cell('Pagado', t.price ? priceTxt(t) : '')}${cell('Titular de la reserva', t.holder ? esc(t.holder) : '')}${cell('Opción', t.option ? esc(t.option) : '')}</div>
    <div class="tkfiles noprint"><h3>${ic('paperclip', 16)} Tus archivos</h3><div id="tkflist" class="tkflist"></div>
      <label class="btn line block tkattach">${ic('plus', 16)} Adjuntar PDF, foto o QR<input type="file" accept="application/pdf,image/*" multiple onchange="App.tkAttach('${t.id}', this)"></label>
      <p class="small">Se guardan solo en este dispositivo y los tenés también sin conexión.</p></div>
    ${t.code ? `<div class="qrbox"><div class="qr" onclick="App.qrOpen()" role="button" aria-label="Agrandar el código QR">${fakeQrSvg(t.code || t.id)}</div><div class="code">${esc(t.code || t.id)}</div><div class="small">Mostrá este código en la puerta · <b>tocá el QR para agrandarlo</b></div></div>
    <div class="notice noprint">Esto es una <b>simulación</b>: el QR es un dibujo de ejemplo y no se puede escanear. Cuando se conecte la compra real, acá va a aparecer la entrada verdadera del proveedor (el PDF o el QR que te envía), lista para mostrar en la entrada.</div>` : `<div class="tkpay noprint">
      <label class="field">Importe pagado<input type="number" inputmode="decimal" step="0.01" min="0" id="tkPrice" value="${t.price == null ? '' : t.price}" placeholder="Sin cargar"></label>
      <label class="field">Moneda<select id="tkCur">${CURS.map(c => `<option ${curTok(t) === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
      <button class="btn sm line" onclick="App.tkPay('${t.id}')">Guardar importe</button></div>`}
    <div class="stack tkbtns noprint">
      <button class="btn line" onclick="App.tkUsed('${t.id}', true)">${ic('circle-check', 17)} ${t.used ? 'Marcar como pendiente' : 'Marcar como utilizada'}</button>
      <button class="btn line" onclick="App.tkCal('${t.id}')">${ic('calendar-plus', 17)} Agregar al calendario</button>
      <button class="btn line" onclick="App.printTicket()">${ic('file-text', 17)} Guardar como PDF</button>
      <button class="btn" onclick="App.close()">Cerrar</button></div>
  </div>`, 'pop tkmodal');
  m.scrollTop = keep;
  renderFiles(t);
}
// Los archivos adjuntos de una entrada: las fotos se ven en miniatura y se agrandan a pantalla completa; los PDF se abren en el visor del teléfono
async function renderFiles(t) {
  const box = $('#tkflist'); if (!box) return;
  const fs = t.files || [];
  if (!fs.length) { box.innerHTML = '<p class="small tkempty">Todavía no adjuntaste nada. Sumá el PDF o la captura del QR que te mandó la plataforma.</p>'; return; }
  const us = await Promise.all(fs.map(f => urlOf(f.id).catch(() => null)));
  if ($('#tkflist') !== box) return;
  box.innerHTML = fs.map((f, i) => { const u = us[i]; return `<div class="tkf">
    ${f.k === 'img' && u ? `<button class="tkfth" onclick="App.imgFull('${f.id}')" aria-label="Mostrar a pantalla completa"><img src="${u}" alt=""></button>` : `<span class="tkfth pdf">${f.k === 'pdf' ? PDF_ICON : ic('image', 20)}</span>`}
    <div class="grow"><b>${esc(f.name)}</b><small>${f.k === 'pdf' ? 'PDF' : 'Imagen'} · ${sizeTxt(f.size)}${u ? '' : ' · no está en este dispositivo'}</small></div>
    ${u ? (f.k === 'pdf' ? `<a class="btn sm line" href="${u}" target="_blank" rel="noopener">Abrir</a>` : `<button class="btn sm line" onclick="App.imgFull('${f.id}')">Mostrar</button>`) : ''}
    <button class="link sm danger" onclick="App.tkFileDel('${t.id}','${f.id}')">Quitar</button></div>`; }).join('');
}
// Los archivos que ya no usa ninguna entrada (de ningún viaje) se borran del dispositivo
// Un archivo solo se borra cuando NINGUNA entrada de NINGÚN viaje lo usa, mirando lo que está guardado de verdad (no solo lo que hay en memoria)
// y también lo que hay en memoria (un cambio que no se pudo guardar todavía puede necesitarlo). Si algo no se puede leer, si hay cambios sin
// guardar o si no se puede estar seguro, no se borra nada. Tampoco se toca un archivo recién subido: todavía puede estar por anotarse.
function gcFiles(explicit = []) {
  if (isUnsaved()) return;
  const keep = new Set(), add = tk => (Array.isArray(tk) ? tk : []).forEach(t => ((t && t.files) || []).forEach(f => f && keep.add(f.id)));
  add(S.tickets);
  const st = storedTrips();
  if (!st.ok) return;
  st.trips.forEach(o => add(o.tickets));
  allKeys().then(ks => { const dead = ks.filter(k2 => !keep.has(k2) && (explicit.includes(k2) || fileAgeMs(k2) > 10 * 60e3)); if (dead.length) { forgetUrls(dead); return delFiles(dead); } }).catch(() => { /* sin almacenamiento: nada que limpiar */ });
}
const attachErr = (f, e) => (e && e.message === 'tamaño' ? `«${f.name}» pesa más de ${MAX_MB} MB` : e && e.message === 'tipo' ? `«${f.name}» no es un PDF ni una imagen` : 'No se pudo guardar el archivo en este dispositivo');
// Entradas → calendario (.ics)
function ticketEvent(t) {
  const it = BY_ID[t.placeId]; if (!it) return null;
  return { uid: t.id, date: t.date, min: hm(t.time), dur: it.visit || 60, title: `${it.name} (entrada)`, place: `${it.name}, ${cityName(it.city || S.trip.city)}`, lat: it.lat, lng: it.lng, city: it.city || S.trip.city, alarm: 60,
    desc: [t.provider && 'Plataforma: ' + t.provider, t.option && 'Opción: ' + t.option, `Personas: ${t.qty}`, t.holder && 'Titular: ' + t.holder, t.code && 'Código: ' + t.code].filter(Boolean).join('\n') };
}
const slug = x => norm(x).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/* ---------------- LUGAR PROPIO (v37) ---------------- */
let PL = null;   // formulario abierto: { id?, city, name, cat, lat, lng, visit, price, note }
const PL_CATS = [['monumento', 'Monumento'], ['museo', 'Museo'], ['parque', 'Parque'], ['restaurante', 'Café o restaurante'], ['tienda', 'Tienda']];
const PL_VIS = [[30, '30 min'], [45, '45 min'], [60, '1 h'], [90, '1 h 30'], [120, '2 h'], [180, '3 h']];
function syncPL() {
  if (!PL) return;
  const v = id => { const e = $('#' + id); return e ? e.value : null; };
  const n = v('plName'), t = v('plVis'), pr = v('plPrice'), nt = v('plNote');
  if (n != null) PL.name = n; if (t != null) PL.visit = +t; if (pr != null) PL.price = pr; if (nt != null) PL.note = nt;
}
function openPlaceForm() {
  if (!PL) return;
  const c = getCity(PL.city), center = { lat: c.center[1], lng: c.center[0] }, away = PL.lat != null ? distKm(center, PL) : 0;
  openModal(`<h2>${PL.id ? 'Editar lugar' : 'Agregar un lugar propio'}</h2>
    <p class="small plintro">Sumá algo que no está en la lista: un café, un amigo, una tienda, ese rincón que te recomendaron. Se arma el día como con cualquier lugar y se toma como siempre abierto.</p>
    <label class="field">Nombre<input id="plName" maxlength="60" value="${esc(PL.name)}" placeholder="Ej.: Café de la esquina" autocomplete="off"></label>
    <div class="field"><span class="lbl">Tipo</span><div class="plcats">${PL_CATS.map(([k, t]) => `<button type="button" class="plcat ${PL.cat === k ? 'on' : ''}" data-k="${k}" aria-pressed="${PL.cat === k}" onclick="App.plCat('${k}')">${CATS[k].icon} ${t}</button>`).join('')}</div></div>
    <div class="field"><span class="lbl">Dónde está</span>
      <div class="plloc ${PL.lat != null ? 'ok' : ''}">${PL.lat != null ? `${ic('check', 15)} Ubicación marcada${away > 25 ? ` · queda a unos ${Math.round(away)} km del centro de ${esc(cityName(PL.city))}` : ''}` : 'Todavía sin ubicación'}</div>
      <div class="plbtns"><button type="button" class="btn sm line" onclick="App.plPick()">${ic('map-pin', 15)} Marcar en el mapa</button><button type="button" class="btn sm line" onclick="App.plMe()">${ic('locate-fixed', 15)} Usar mi ubicación</button></div></div>
    <div class="row"><label class="field">Tiempo de visita<select id="plVis">${PL_VIS.map(([m, t]) => `<option value="${m}" ${PL.visit === m ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label class="field">Costo (opcional)<input id="plPrice" type="number" inputmode="decimal" step="0.01" min="0" value="${PL.price == null ? '' : PL.price}" placeholder="${esc(c.cur || '€')} por persona"></label></div>
    <label class="field">Nota (opcional)<textarea id="plNote" rows="2" maxlength="600" placeholder="Algo para acordarte de este lugar">${esc(PL.note || '')}</textarea></label>
    <button class="btn block" onclick="App.plSave()">${PL.id ? 'Guardar cambios' : 'Guardar lugar'}</button>
    <button class="btn block line" style="margin-top:8px" onclick="App.plCancel()">Cancelar</button>`, 'wide');
}

/* ---------------- DIÁLOGOS (confirmar / avisar) ---------------- */
// Una capa chica por encima de cualquier ventana. onYes / onNo se ejecutan al cerrarla.
let DLG = { yes: null, no: null, dismiss: null };
// close: true = suma una ✕ arriba a la derecha (v58.15, para los avisos largos). Cerrar con la ✕, con Esc o tocando afuera es lo mismo: onDismiss (o onNo).
function openDialog({ icon = '', title, text, yes, no = '', danger = false, cls = '', close = false, onYes = null, onNo = null, onDismiss = null }) {
  DLG = { yes: onYes, no: onNo, dismiss: onDismiss };
  $('#dlg').className = 'dlg' + (close ? ' withx' : '') + (cls ? ' ' + cls : '');   // cls: variante del cartel (v58.2: «center» = ícono y texto centrados y botones uno debajo del otro)
  $('#dlg').innerHTML = `${close ? `<button class="dlgx" onclick="App.dlg(null)" aria-label="Cerrar">${ic('x')}</button>` : ''}${icon ? `<div class="dlgicon ${danger ? 'danger' : ''}">${icon}</div>` : ''}<h3>${title}</h3><div class="dlgtext">${text}</div>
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
// v58.17 (A6): pregunta y devuelve una promesa: true si la persona acepta; false si elige «no», cierra con la ✕, con Esc o toca afuera.
// La usan los enlaces que hacen cosas (?nosw, ?revisar): sin un «sí» claro no pasa nada.
const preguntar = o => new Promise(res => openDialog({ ...o, onYes: () => res(true), onNo: () => res(false), onDismiss: () => res(false) }));

// v58.2 · «Solo visitas gratuitas» (hasta la v58.48, «Priorizar lo gratuito») → «¿Incluir visitas exteriores?» (lugares con entrada paga que se ven y se recorren desde afuera, sin pagar)
function wizFreeNote() {
  const el = $('#w_freenote'); if (!el) return;
  const sub = WZ.free ? notaGratis(...wzSubidaArgs()) : '';   // v58.61: la subida obligatoria va igual y se paga aparte
  el.innerHTML = WZ.free ? `Se mantienen tus imprescindibles y las entradas ya compradas. ${sub ? `<span id="w_freesub">${esc(sub)}</span> ` : ''}${WZ.outside ? `${ic('landmark', 15)} Incluye visitas exteriores a lugares con entrada o sin precio confirmado.` : 'Solo actividades gratuitas: lugares sin entrada y de aire libre.'} <button type="button" class="link" onclick="App.askOutside()">Cambiar</button>` : '';
}
function askOutside() {
  openDialog({ icon: ic('landmark'), cls: 'center', title: '¿Incluir visitas exteriores?',
    text: 'Incorporá lugares de interés turístico que requieren entrada paga, pero que también pueden disfrutarse desde el exterior, sin costo.',
    yes: 'Sí, incluir visitas exteriores', no: 'Solo actividades gratuitas',
    onYes: () => { WZ.outside = true; wizFreeNote(); },
    onNo: () => { WZ.outside = false; wizFreeNote(); } });   // cerrar el cartel sin elegir también es «Solo actividades gratuitas»
}

// Horarios ya fijados de una fecha: entradas y "hora indicada" (cada uno ocupa la duración de su visita)
const slotMin = (id, outside) => outside ? OUTSIDE_MIN : (BY_ID[id] ? BY_ID[id].visit : 60);
function fixedSlots(date, skipId) {
  const out = [], ks = journeys().filter(j => j.date === date).map(j => j.k);
  for (const t of S.tickets) {
    if (t.date !== date || t.placeId === skipId || !BY_ID[t.placeId]) continue;
    const f = hm(t.time); out.push({ id: t.placeId, name: BY_ID[t.placeId].name, from: f, to: f + slotMin(t.placeId), k: dIdx(date, t.placeId) });
  }
  for (const a of S.assign) {
    if (!ks.includes(a.day) || !a.time || a.id === skipId || !BY_ID[a.id]) continue;
    if (S.tickets.some(t => t.placeId === a.id && t.date === date)) continue;   // con entrada, la hora la marca la entrada
    const f = hm(a.time); out.push({ id: a.id, name: BY_ID[a.id].name, from: f, to: f + slotMin(a.id, a.outside), k: a.day });
  }
  return out;
}
// ¿El horario que se quiere fijar pisa a otro? Devuelve el que choca (o null).
// El día de cambio de ciudad, además, lo de la primera ciudad tiene que terminar antes de lo de la segunda.
function findOverlap(placeId, date, time, outside) {
  const f = hm(time), to = f + slotMin(placeId, outside), k = dIdx(date, placeId);
  const tb = clashOn(date, f, to);      // dentro de un traslado entre ciudades no se puede fijar una visita (los márgenes de antes y después sí)
  if (tb) return { transfer: tb, from: f, to };
  const hit = fixedSlots(date, placeId).find(sl => {
    if (k < 0 || sl.k < 0 || sl.k === k) return f < sl.to && sl.from < to;
    return sl.k < k ? f < sl.to : sl.from < to;      // otra ciudad ese mismo día: antes (termina antes de empezar acá) o después
  });
  return hit ? { hit, from: f, to, cross: k >= 0 && hit.k >= 0 && hit.k !== k ? { first: jCity(Math.min(k, hit.k)), second: jCity(Math.max(k, hit.k)) } : null } : null;
}
// Avisa del choque; al cerrar el aviso se ejecuta again() para que la persona elija otro horario
function warnOverlap(placeId, o, again) {
  const A = BY_ID[placeId];
  if (o.transfer) {
    const x = o.transfer.x;
    openDialog({ icon: ic('route', 22), title: 'Cae dentro de tu traslado',
      text: `<b>${esc(A.name)}</b> (${fmt(o.from)}–${fmt(o.to)}) queda dentro de tu traslado a ${esc(cityName(x.p.to.city))}: ${esc(lineOf(x))}.<br><span class="small">Podés usar el rato antes de la salida y el de después de la llegada.</span>`,
      yes: 'Elegir otro horario', onYes: again, onNo: again });
    return;
  }
  openDialog({ icon: ic('alarm-clock', 22), title: 'Horarios superpuestos',
    text: `Se superponen los horarios de <b>${esc(A.name)}</b> (${fmt(o.from)}–${fmt(o.to)}) y <b>${esc(o.hit.name)}</b> (${fmt(o.hit.from)}–${fmt(o.hit.to)}) ese mismo día.${o.cross ? `<br><span class="small">Ese día primero estás en ${esc(cityName(o.cross.first))} y después en ${esc(cityName(o.cross.second))}: lo de ${esc(cityName(o.cross.second))} tiene que ser después de lo de ${esc(cityName(o.cross.first))}.</span>` : ''}<br><span class="small">No se guardó el cambio. Elegí otro horario para ${esc(A.name)}.</span>`,
    yes: 'Elegir otro horario', onYes: again, onNo: again });
}

/* ---------------- VENTANAS ---------------- */
// Una ventana "locked" no se puede cerrar con la X, el fondo ni Esc (hoy no se usa ninguna: la bienvenida también se puede cerrar).
// v58.70: las pantallas completas (elegir destino, fechas, «Revisá tu viaje», el asistente y el traslado) dejan a la vista la barra de abajo en el celular
// (.conbarra en style.css). Ahí la página de atrás no queda bloqueada del todo: aria-modal va en falso para que un lector de pantalla también llegue a la barra.
// Lo que queda tapado sí se bloquea (inert): ni el teclado ni el lector de pantalla llegan a la portada de atrás. Se vuelve a mirar al girar una tableta (900 px).
const PANTALLA = /\b(pickmodal|wzfull)\b/;
function fondo() {
  const libre = document.body.classList.contains('conbarra') && isMobile(), m = $('#modal'); if (!m) return;
  m.setAttribute('aria-modal', String(!libre));
  document.querySelectorAll('.app > .panel, .app > .mapwrap').forEach(e => { e.inert = libre; });
}
function openModal(html, cls = '') {
  const m = $('#modal');
  m.className = 'modal open ' + cls;
  document.body.classList.toggle('conbarra', PANTALLA.test(cls)); fondo();
  m.innerHTML = `<button class="mclose" onclick="App.close()" aria-label="Cerrar">${ic('x')}</button>${html}`;
  m.scrollTop = 0;
  $('#mback').classList.add('open');
}
let PZ = null;   // v58.52: la ventana de pausas abierta: { d, id, m, n, fromPause, trial }
function closeModal(force) {
  const m = $('#modal');
  if (!force && m.classList.contains('locked')) return;
  m.classList.remove('open'); m.classList.remove('locked'); $('#mback').classList.remove('open'); document.body.classList.remove('conbarra'); fondo();
  OPEN_ID = null; UI.askTime = null; UI.arrive = null; UI.bud = false; TR = null; PZ = null; m.oninput = m.onchange = null;
  if (UI.mv) { UI.mv = null; maybeStopGeo(); }
  closeLightbox();
}
let OPEN_ID = null;
// Fotos de la ventana abierta (para verlas en grande)
let PHOTOS = { urls: [], name: '' };
// Versión más grande de una miniatura de Wikimedia (…/900px-Archivo.jpg → …/1280px-Archivo.jpg)
const bigPhoto = u => u.replace(/\/(\d+)px-([^/]+)$/, (m, w, f) => (+w < 1280 ? '/1280px-' + f : m));
function openLightbox(i) {
  const urls = PHOTOS.urls; if (!urls.length) return;
  let el = $('#lightbox');
  if (!el) { el = document.createElement('div'); el.id = 'lightbox'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Fotos'); document.body.appendChild(el); }
  el.innerHTML = `<button class="lbx" onclick="App.lbClose()" aria-label="Cerrar">${ic('x')}</button>
    <div class="lbtrack" id="lbtrack">${urls.map((u, k) => `<div class="lbslide"><img src="${esc(bigPhoto(u))}" data-orig="${esc(u)}" onerror="this.onerror=null;this.src=this.dataset.orig" alt="${esc(PHOTOS.name)} · foto ${k + 1}"></div>`).join('')}</div>
    ${urls.length > 1 ? `<button class="lbnav prev" onclick="App.lbGo(-1)" aria-label="Anterior">${ic('chevron-left', 26)}</button><button class="lbnav next" onclick="App.lbGo(1)" aria-label="Siguiente">${ic('chevron-right', 26)}</button>` : ''}
    <div class="lbcount" id="lbcount">${i + 1} / ${urls.length}</div><div class="lbcredit">Fotos: Wikimedia Commons</div>`;
  el.classList.add('open');
  const tr = $('#lbtrack');
  requestAnimationFrame(() => { tr.scrollLeft = i * tr.clientWidth; });
  tr.addEventListener('scroll', () => { const k = Math.round(tr.scrollLeft / tr.clientWidth); const c = $('#lbcount'); if (c) c.textContent = `${k + 1} / ${urls.length}`; }, { passive: true });
}
const lightboxOpen = () => { const el = $('#lightbox'); return !!(el && el.classList.contains('open')); };
function closeLightbox() { const el = $('#lightbox'); if (el) { el.classList.remove('open'); el.innerHTML = ''; } }
function lbGo(n) { const tr = $('#lbtrack'); if (!tr) return; const k = Math.round(tr.scrollLeft / tr.clientWidth) + n; tr.scrollTo({ left: Math.max(0, Math.min(PHOTOS.urls.length - 1, k)) * tr.clientWidth, behavior: 'smooth' }); }

function hoursLine(it) {
  if (it.open === '00:00' && it.close === '23:59') return 'Abierto siempre';
  return `${it.open}–${it.close}` + (it.closed.length ? ` · cierra los ${it.closed.map(d => CLOSED_TXT[d]).join(' y ')}` : '');
}
// El precio con su estado (v58.3): lo confirmado se muestra tal cual; lo armado a mano, «aprox.»; lo estimado, «estimado»; lo que no se sabe, «sin confirmar»
// v58.7: si el precio está en una moneda que no es el euro ni la que elegiste (Ajustes → Moneda y precios), se agrega lo que vale en esa: «HUF 2.650 ≈ US$ 7,78». En euros no se agrega nada.
function equivalente(it) {
  const from = isoOfSym(getCity(it.city).cur), to = getDisplayCur();
  return from === 'EUR' || from === to || !(it.price > 0) ? '' : ` ≈ ${fmtMoney(convert(it.price, from, to), to)}`;
}
function priceLine(it) {
  const k = it.mine ? null : priceKind(it);
  if (!k) return '';
  const man = /^wd-/.test(it.id) ? '' : ' <i>(aprox.)</i>';
  const txt = k === 'libre' ? `Gratis${man}` : k === 'pago' ? `Entrada ${money(it.price)}${equivalente(it)}${man}` : k === 'estLibre' ? 'Gratis <i>(estimado)</i>' : k === 'estPago' ? `Entrada ${money(it.price)}${equivalente(it)} <i>(estimado)</i>` : 'Precio sin confirmar';
  return `<span>${ic('credit-card')} ${txt}</span>`;
}
function metaLine(it) {
  if (it.cat === 'paseo') return `<span>${ic('ruler')} ${km(it.km)}</span><span>${ic('timer')} ${fmtDur(it.visit)} caminando</span>`;
  const hs = hoursSuffix(it);   // v58.6: lo confirmado va tal cual; «(estimado)», «(sin confirmar)» o «(aprox.)» (armado a mano) según el estado del horario
  const parts = [`<span>${ic('clock')} ${hoursLine(it)} ${hs ? `<i>${hs}</i>` : ''}</span>`, `<span>${ic('timer')} ${it.cat === 'excursion' ? 'Día completo' : 'Visita: ' + fmtDur(it.visit)}</span>`];
  if (it.mine && it.price > 0) parts.push(`<span>${ic('credit-card')} ${money(it.price)}${equivalente(it)} por persona</span>`);
  else parts.push(priceLine(it));
  if (it.access) parts.push(`<span>${ic('train-front')} ~${fmtDur(it.access.min)} desde ${esc(city().name)} en ${esc(it.access.label)}</span>`);
  return parts.join('');
}

// Ficha: web oficial, reserva, seguridad, accesibilidad y cómo llegar. Solo se muestra lo que tiene fuente (nunca se inventa).
const frow = (icon, k, v) => `<div class="frow2"><span class="fk">${ic(icon, 16)} ${k}</span><span class="fv">${v}</span></div>`;
// v58.21 · Paseos generados: de dónde sale el recorrido (trazado sobre datos de OpenStreetMap) y qué se consultó como referencia
function fuentesPaseo(it) {
  if (!it.traza) return '';
  const refs = (it.fuentes || []).filter(Boolean);
  return `<p class="small fuentes">${ic('route', 14)} Recorrido trazado sobre <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>.${refs.length ? ` Referencia${refs.length > 1 ? 's' : ''}: ${refs.map(esc).join(', ')}.` : ''}</p>`;
}
function fichaHtml(it) {
  if (it.cat === 'paseo') return '';
  const f = fichaOf(it.id), rows = [], links = mapsLinks(it);
  if (f) {
    if (f.web) rows.push(frow('globe', 'Web oficial', `<a href="${esc(f.web)}" target="_blank" rel="noopener">${esc(hostOf(f.web))} ${ic('external-link', 13)}</a>`));
    if (f.book) rows.push(frow('ticket', 'Reserva', `${BOOK_TXT[f.book]}${f.bookTxt ? '. ' + esc(f.bookTxt) : ''}`));
    if (f.sec) rows.push(frow('shield-check', 'Seguridad', esc(f.sec)));
    if (f.acc) rows.push(frow('accessibility', 'Accesibilidad', `<b class="acc-${f.acc.lvl}">${ACC_TXT[f.acc.lvl]}</b>${f.acc.txt ? ' · ' + esc(f.acc.txt) : ''}`));
  }
  const search = `https://www.google.com/search?q=${encodeURIComponent(it.name + ' ' + cityName(it.city || S.trip.city) + ' sitio oficial')}`;
  return `<div class="ficha"><h3>Ficha del lugar</h3>
    ${rows.join('') || `<p class="small fnone">${it.mine ? 'Es un lugar tuyo: acá van tus notas.' : 'Todavía no cargamos la reserva, la seguridad y la accesibilidad de este lugar.'}</p>`}
    ${f && f.web || it.mine ? '' : `<div class="frow2"><span class="fk">${ic('globe', 16)} Web oficial</span><span class="fv"><a href="${search}" target="_blank" rel="noopener">Buscar su sitio oficial ${ic('external-link', 13)}</a></span></div>`}
    <div class="frow2"><span class="fk">${ic('navigation', 16)} Cómo llegar</span><span class="fv fgo"><a class="btn sm line" href="${links[0].u}" target="_blank" rel="noopener">A pie · ${links[0].n}</a><a class="link sm" href="${links[1].u}" target="_blank" rel="noopener">${links[1].n}</a></span></div>
    ${f ? `<p class="fsrc">Fuente: ${esc(f.src || 'sitio oficial')}${f.rev ? ' · revisado en ' + revTxt(f.rev) : ''}. Puede cambiar: confirmalo en la web oficial antes de ir.</p>` : ''}
    ${datosLine(it) ? `<p class="fsrc fdatos">${esc(datosLine(it))}</p>` : ''}
  </div>`;
}
// v58.69 · Lugares repetidos: qué se ve en la misma visita, o con qué otro nombre figura. En un viaje que ya usaba el repetido, su ficha dice cuál es el otro.
function incluyeHtml(it) {
  const en = it.incluidoEn && BY_ID[it.incluidoEn.id], txt = textoIncluye(it) || (en ? textoIncluidoEn(it, en.name) : '');
  return txt ? `<p class="small incluye">${esc(txt)}</p>` : '';
}
function notesHtml(it) {
  return `<div class="notes"><label for="noteTx"><b>${ic('pen-line', 15)} Mis notas</b></label>
    <textarea id="noteTx" rows="3" maxlength="600" placeholder="Algo para recordar: a qué hora ir, qué pedir, con quién…" oninput="App.noteSave('${it.id}', this.value)">${esc(S.notes[it.id] || '')}</textarea>
    <div class="small">Quedan guardadas en este dispositivo.</div></div>`;
}
// Ventana de un lugar: fotos, recomendación y "¿Qué día vas a ir?"
function openItem(id, fly) {
  const it = BY_ID[id]; if (!it) return;
  OPEN_ID = id; UI.askTime = null;
  const c = CATS[it.cat];
  // el lugar queda marcado en el mapa (y una caminata apagada se dibuja) hasta que se desmarque
  if (UI.sel !== id) { UI.sel = id; syncRows(); highlight(); }
  pedirRutaPaseo(it);
  if (fly) focusItem(it);
  openModal(`
    ${it.wiki ? `<div class="photowrap"><div class="photos" id="photos"><div class="ph loading"></div><div class="ph loading"></div></div></div>
      <div class="credit">Fotos: <a href="https://en.wikipedia.org/wiki/${encodeURIComponent(it.wiki)}" target="_blank" rel="noopener">Wikimedia Commons</a></div>` : ''}
    <span class="tag" style="background:${c.color}1f;color:${c.color}">${c.icon} ${it.cat === 'paseo' && !it.custom ? walkTag(it) : c.label}</span>
    <div class="ttl"><h2>${esc(it.name)}</h2>${it.cat === 'paseo' ? '' : heartBtn(id, true)}</div>
    <div class="meta">${metaLine(it)}</div>
    ${badgesOf(it) ? `<div class="bdgs pop">${badgesOf(it)}</div>` : ''}
    ${it.tip ? `<div class="tip">${ic('lightbulb')} <b>${it.est ? 'Aviso' : 'Recomendación'}:</b> ${esc(it.tip)}</div>` : ''}
    ${notaDeLugar(it) ? `<div class="tip subida">${ic('cable-car')} ${esc(notaDeLugar(it))}</div>` : ''}
    <p class="desc">${escBr(it.desc)}</p>
    ${incluyeHtml(it)}
    ${fuentesPaseo(it)}
    ${fichaHtml(it)}
    <div id="popDays"></div>
    <div class="actions">
      ${(() => { const mine = S.tickets.filter(t => t.placeId === id).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
        if (mine.length && (it.ticket || it.cat === 'excursion')) return `<button class="btn" onclick="App.ticket('${mine[0].id}')">${ic('ticket')} Ver entrada</button>`;
        return it.cat === 'excursion' ? `<button class="btn" onclick="App.compare('${id}')">${ic('bus')} Ver excursiones organizadas</button>` : it.ticket ? `<button class="btn" onclick="App.compare('${id}')">${ic('ticket')} Comprar entrada</button>` : ''; })()}
      ${(() => { const d = it.cat === 'excursion' ? destinoDeExcursion(id) : null; return d ? `<button class="btn line" onclick="App.destino('${d.id}')">${ic('map-pin', 16)} Ver ${esc(d.name)} como destino</button>` : ''; })()}
      ${!it.path && !it.custom && it.cat !== 'excursion' ? `<button class="btn line" onclick="App.walkFrom('${id}')">${ic('footprints')} Crear paseo a pie</button>` : ''}
      ${it.custom ? `<button class="btn line danger" onclick="App.deleteWalk('${id}')">Eliminar paseo a pie</button>` : ''}
      ${it.mine ? `<button class="btn line" onclick="App.placeEdit('${id}')">${ic('pencil', 16)} Editar</button><button class="btn line danger" onclick="App.placeDel('${id}')">${ic('trash-2', 16)} Eliminar lugar</button>` : ''}
    </div>
    ${notesHtml(it)}
    <div class="popdone"><button class="btn block done" onclick="App.close()">Listo</button></div>`, 'pop');
  renderPopDays(id);
  if (it.wiki) loadPhotos(it).then(urls => {
    const el = $('#photos');
    if (!el || OPEN_ID !== id) return;
    PHOTOS = { urls, name: it.name };
    el.className = 'photos n' + Math.min(urls.length, 3);
    el.innerHTML = urls.length ? urls.map((u, i) => `<img src="${esc(u)}" alt="${esc(it.name)} · foto ${i + 1}" loading="lazy" onclick="App.lightbox(${i})" title="Ver en grande">`).join('') : `<div class="ph">${c.icon}<br>No se encontraron fotos</div>`;
    // más de 2 fotos: se desliza de costado (con flechas en la compu) y un contador
    if (urls.length > 2) el.insertAdjacentHTML('afterend', `<button class="phnav prev" onclick="App.phScroll(-1)" aria-label="Fotos anteriores">${ic('chevron-left', 20)}</button><button class="phnav next" onclick="App.phScroll(1)" aria-label="Más fotos">${ic('chevron-right', 20)}</button><span class="phcount">${ic('camera')} ${urls.length}</span>`);
    if (urls.length > 2) {   // las flechas se esconden en los extremos
      const nav = () => { const w = el.parentElement; if (!w) return; w.classList.toggle('atstart', el.scrollLeft < 8); w.classList.toggle('atend', el.scrollLeft + el.clientWidth > el.scrollWidth - 8); };
      el.addEventListener('scroll', nav, { passive: true }); nav();
    }
  });
}
// Para cada día marcado: indicar hora y (monumentos y museos) entrar o solo ver por fuera
function dayOpt(it, d) {
  const a = getAssign(it.id, d) || {}, color = dayColor(d);
  const tk = S.tickets.some(t => t.placeId === it.id && dIdx(t.date, t.placeId) === d);
  const asking = UI.askTime && UI.askTime.id === it.id && UI.askTime.d === d;
  const step = PLANS[d] && PLANS[d].sim.steps.find(s => s.id === it.id || (s.it.parent === it.id && s.it.first));
  const def = (asking && UI.askTime.value) || a.time || (step ? fmt(Math.round(step.start / 15) * 15) : '10:00');
  let timePart;
  if (tk) timePart = `<span class="small">${ic('ticket')} El horario lo marca tu entrada</span>`;
  else if (asking) timePart = `<input type="time" id="tm_${d}" class="${UI.askTime.err ? 'err' : ''}" value="${def}" step="300"><button class="btn sm" onclick="App.saveTime('${it.id}',${d})">Fijar horario</button><button class="link sm" onclick="App.askTime(null)">Cancelar</button>${UI.askTime.err ? `<div class="errhint">${UI.askTime.err === 'closed' ? 'Elegí otro horario: a esa hora el lugar está cerrado.' : 'Elegí otro horario: ese se superpone con otro lugar.'}</div>` : ''}`;
  else if (a.time) timePart = `<span class="tchip">${ic('clock')} ${a.time}</span><button class="link sm" onclick="App.askTime('${it.id}',${d})">Cambiar</button><button class="link sm danger" onclick="App.clearTime('${it.id}',${d})">Quitar</button>`;
  else {
    // sin hora fija: a qué hora te toca según el recorrido (una caminata con paradas: de cuando empieza a cuando termina)
    const ss = PLANS[d] ? PLANS[d].sim.steps.filter(x => x.id === it.id || x.it.parent === it.id) : [];
    const when = ss.length ? `<span class="tchip plan">${ic('clock')} ${fmt(Math.min(...ss.map(x => x.start)))} a ${fmt(Math.max(...ss.map(x => x.end)))}</span><span class="small muted">según tu recorrido</span>` : '';
    timePart = when + (a.after ? `<span class="tchip after" title="Lo sumó el planificador para después de tus visitas">No antes de las ${a.after}</span><button class="link sm danger" onclick="App.clearAfter('${it.id}',${d})">Quitar límite</button>` : '')
      + (when ? `<button class="link sm" onclick="App.askTime('${it.id}',${d})">Fijar otro horario</button>` : `<button class="btn sm line" onclick="App.askTime('${it.id}',${d})">${ic('clock')} Fijar horario</button>`);
  }
  const blk = hasEntry(it) && !tk ? entryBlock(it, d, a.time) : '';
  const canVis = canOutside(it) || !!a.outside;   // lo que ya quedó como visita exterior siempre se puede volver a «interior», aunque hoy no se ofrezca
  const vis = canVis && !tk
    ? `<div class="mini-seg" role="group"><button class="${a.outside ? '' : 'on'} ${blk ? 'blocked' : ''}" ${blk ? 'aria-disabled="true"' : ''} onclick="App.setOutside('${it.id}',${d},false)">${blk ? ic('lock', 13) + ' ' : ''}Visita interior</button><button class="${a.outside ? 'on' : ''}" onclick="App.setOutside('${it.id}',${d},true)">Visita exterior</button></div>` : '';
  return `<div class="dayopt" style="--c:${color}"><div class="dohead"><span class="dchip" style="--c:${color}">${dlab(d)}</span><span class="small">${dayShort(d)}</span>${a.outside ? `<span class="small">· ~${OUTSIDE_MIN} min, sin entrada</span>` : ''}</div><div class="dorow">${timePart}${vis}</div>${blk ? `<div class="blockhint">${ic('lock')} No se puede entrar: ${blk}. ${canVis ? 'Podés hacer una visita exterior, o elegir otro horario u otro día.' : 'Elegí otro horario u otro día.'}</div>` : ''}</div>`;
}
function renderPopDays(id, pending) {
  const el = $('#popDays'); if (!el) return;
  if (noTrip()) { el.innerHTML = `<div class="ask">¿Querés sumarlo a tu viaje?</div><div class="popnote small">Primero elegí tus destinos y fechas.</div><button class="btn sm plan" onclick="App.planTrip()">${ic('map-pin', 16)} Planificar mi viaje</button>`; return; }
  const it = BY_ID[id], days = daysOf(id);
  const tks = S.tickets.filter(t => t.placeId === id);
  let html = '';
  // recién llegado caminando desde otro lugar: la hora de llegada como sugerencia de hora de inicio
  if (UI.arrive && UI.arrive.id === id && BY_ID[UI.arrive.from]) {
    const A = UI.arrive, onDay = days.includes(A.d);
    html += `<div class="arrive">${ic('footprints')} Caminando desde <b>${esc(BY_ID[A.from].name)}</b> llegás el <b>${dlab(A.d)}</b> a las <b>${A.time}</b> (aprox.).
      <div class="row"><button class="btn sm" onclick="App.useArrival()">${onDay ? `Usar ${A.time} como hora de inicio` : `Agregar al ${dlab(A.d)} con inicio ${A.time}`}</button>
      <button class="link sm" onclick="App.arriveDismiss()">Ahora no</button></div></div>`;
  }
  html += `<div class="ask">¿Qué día vas a ir?</div>
    <div class="daygrid">${daysOfCity(it.city).map(d => {
      const on = days.includes(d), closed = isClosed(it, d) || sinSubidaEl(it, d);   // (v58.61: o su subida no funciona ese día)
      return `<button class="dbtn ${on ? 'on' : ''} ${closed ? 'closed' : ''}" style="--c:${dayColor(d)}" onclick="App.pickDay('${id}',${d})" title="${closed ? 'Cerrado ese día' : ''}">
        <b>${dlab(d)}</b><small>${dayShort(d)}</small>${closed ? '<i>cerrado</i>' : ''}</button>`;
    }).join('')}</div>`;
  if (pending) {
    const prev = days.map(d => dlab(d)).join(' y ');
    html += `<div class="confirm">${ic('triangle-alert')} Ya tenés <b>${esc(it.name)}</b> marcado el <b>${prev}</b>. ¿Qué querés hacer?
      <div class="row"><button class="btn sm" onclick="App.confirmDup('${id}',${pending.d},'add')">Agregar también al ${dlab(pending.d)}</button>
      <button class="btn sm line" onclick="App.confirmDup('${id}',${pending.d},'move')">Moverlo al ${dlab(pending.d)}</button>
      <button class="btn sm line" onclick="App.renderPop('${id}')">Cancelar</button></div></div>`;
  }
  if (days.length) html += `<div class="popnote">Marcado: ${days.map(d => `<span class="dchip" style="--c:${dayColor(d)}">${dlab(d)}</span>`).join(' ')} <button class="link danger" onclick="App.unassignAll('${id}')">Quitar de todos</button></div>`;
  else html += `<div class="popnote small">Tocá un día para marcarlo; tocalo de nuevo para desmarcarlo.</div>`;
  if (days.length && it.cat !== 'excursion') html += `<div class="dayopts">${days.map(d => dayOpt(it, d)).join('')}</div>`;
  // v58.61: los días marcados en los que la subida de este lugar no funciona (verlo «por fuera» tampoco se puede: no se llega)
  for (const d of days.filter(d => sinSubidaEl(it, d))) html += `<div class="flag warn">${ic('triangle-alert')} ${dlabC(d)}: ${esc(textoCierre(it, iso(tripDate(d))) || 'no se puede subir ese día')}</div>`;
  const closedMarked = days.filter(d => isClosed(it, d) && !sinSubidaEl(it, d) && !(getAssign(id, d) || {}).outside);
  if (closedMarked.length) html += `<div class="flag warn">${ic('triangle-alert')} ${it.months ? 'No abre' : 'Está cerrado'} el ${closedMarked.map(d => dlab(d)).join(' y ')}.${canOutside(it) ? ' Si solo lo vas a ver por fuera, elegí “Visita exterior”.' : ''}</div>`;
  tks.forEach(t => {
    const td = dIdx(t.date, t.placeId);
    if (!days.includes(td)) html += `<div class="flag warn">${ic('triangle-alert')} Tenés entrada para el ${td >= 0 ? dlab(td) : fmtDay(new Date(t.date + 'T12:00:00'))} a las ${t.time}${days.length ? ', pero lo marcaste otro día' : ''}.</div>`;
    else html += `<div class="flag ok">${ic('ticket')} Entrada: ${dlab(td)} a las ${t.time} · ${esc(t.provider)}</div>`;
  });
  el.innerHTML = html;
}
function afterAssignChange(id, d) {
  const fixed = fixClosed();
  save(); refresh();
  if (BY_ID[id] && OPEN_ID === id) renderPopDays(id);
  if (fixed && d != null) { toast(`${BY_ID[id].name} → ${dlab(d)}. Ese día está cerrado: quedó como «Visita exterior»`, 4200); return; }
  if (d != null) {
    const tk = S.tickets.find(t => t.placeId === id && dIdx(t.date, t.placeId) !== d && !S.tickets.some(x => x.placeId === id && dIdx(x.date, x.placeId) === d));
    toast(tk ? `Marcado el ${dlab(d)}, pero tu entrada es para otra fecha` : `${BY_ID[id].name} → ${dlab(d)}`);
  }
}
function afterOptChange(id) { save(); refresh(); if (OPEN_ID === id) renderPopDays(id); }

/* --- caminata propia --- */
function openNewWalk(fromId, toId) {
  const A = BY_ID[fromId], B = BY_ID[toId], k = distKm(A, B) * 1.3, min = Math.round(k / 4 * 60) + 5;
  const pre = new Set([...daysOf(fromId), ...daysOf(toId)]);
  openModal(`<span class="tag" style="background:${CATS.paseo.color}1f;color:${CATS.paseo.color}">${ic('footprints')} Nuevo paseo a pie</span>
    <h2>${esc(A.name)} → ${esc(B.name)}</h2>
    <div class="meta"><span>${ic('ruler')} ≈ ${km(k)}</span><span>${ic('timer')} ≈ ${fmtDur(min)}</span></div>
    ${k > 6 ? `<div class="flag warn">${ic('triangle-alert')} Es un paseo a pie largo. Verificá que la distancia se adapte a tu capacidad para caminar.</div>` : ''}
    <p class="desc">Se marca como paseo a pie con el color del día. Si los dos lugares están marcados ese día, el recorrido queda: visitás ${esc(A.name)} → caminás → visitás ${esc(B.name)}.</p>
    <div class="ask">¿Qué día lo vas a hacer?</div>
    <div class="daygrid">${daysOfCity(A.city).map(d => `<button class="dbtn ${pre.has(d) ? 'hint' : ''}" style="--c:${dayColor(d)}" onclick="App.createWalk('${fromId}','${toId}',${d})"><b>${dlab(d)}</b><small>${dayShort(d)}</small></button>`).join('')}</div>`, 'pop');
}

/* --- preferencias: formulario compartido (bienvenida, ajustes y por ciudad) --- */
const radios = (name, opts, val, extra = '') => Object.entries(opts).map(([k, v]) => `<label class="pill-r"><input type="radio" name="${name}" value="${k}" ${val === k ? 'checked' : ''} ${extra}><span>${v}</span></label>`).join('');
// selector de tres opciones en una sola barra (nivel de interés)
// v58.2: una escala de 0 a 5 (0 = no me interesa, 5 = me encantaría) en una sola fila
const seg6 = (name, val) => `<div class="seg3 seg6" role="radiogroup">${SCALE.map(n => `<label><input type="radio" name="${name}" value="${n}" ${+val === n ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div>`;
const SCALE_HINT = '<p class="small ihint">Elegí del <b>0</b> (no me interesa) al <b>5</b> (me encantaría).</p>';
const seg3 = (name, opts, val) => `<div class="seg3">${Object.entries(opts).map(([k, v]) => `<label><input type="radio" name="${name}" value="${k}" ${val === k ? 'checked' : ''}><span>${v}</span></label>`).join('')}</div>`;
// tres tarjetas para elegir una (ritmo, prioridad): ícono opcional y una frase corta debajo
const tiles = (name, opts, val, icons = {}, hints = {}, extra = '') => `<div class="tiles">${Object.entries(opts).map(([k, v]) => `<label class="tile-r"><input type="radio" name="${name}" value="${k}" ${val === k ? 'checked' : ''} ${extra}><span>${icons[k] ? ic(icons[k], 22) : ''}<b>${v}</b>${hints[k] ? `<small>${hints[k]}</small>` : ''}</span></label>`).join('')}</div>`;
// v58.51 · Caminatas 2: el valor se lee «6/10 · Moderada» y debajo de la barra va «Hasta X km al día, aprox.» (walkHint, src/lib/prefs.js)
const fitValHtml = f => `<div class="fitval"><b class="fitnum"><span id="pf_fitv">${f}</span>/10</b><i class="fitsep" aria-hidden="true">·</i><em id="pf_fitt"></em></div>`;
const fitBlockHtml = p => `<div class="fitbox">${fitValHtml(p.fitness)}
      <input type="range" id="pf_fit" min="1" max="10" step="1" value="${p.fitness}" oninput="App.fitInput()" aria-label="Preferencia de caminata">
      <div class="fitscale"><span>Muy baja</span><span>Muy alta</span></div>
      <div class="small" id="pf_fitl"></div></div>`;
function prefsFormHtml(p) {
  return `<h3 class="ph3">Tus intereses</h3>
    ${SCALE_HINT}<div class="irows">${INTEREST_CATS.map(c => `<div class="irow"><span class="il">${INTEREST_ICON[c]} ${INTEREST_LABEL[c]}</span>${seg6('int_' + c, p.interests[c])}</div>`).join('')}</div>
    <h3 class="ph3">Ritmo de viaje</h3>
    ${tiles('pf_pace', PACE_TXT, p.pace, PACE_ICON)}
    <h3 class="ph3">¿Cuánto preferís caminar por día?</h3>
    ${fitBlockHtml(p)}
    <h3 class="ph3">Preferencia de movilidad</h3>
    ${tiles('pf_prio', PRIO_TXT, p.priority, {}, PRIO_HINT, 'onchange="App.fitInput()"')}
    <h3 class="ph3">¿Cómo te vas a mover?</h3>
    ${moveBlockHtml(p)}`;
}
// v58.56 · Caminatas 5A: «¿Cómo te vas a mover?». Tres tarjetas: transporte público, taxi o (v58.57) auto. Mientras nadie la toque (data-auto) sigue a la barra
// de caminata (nivel 1 → taxi) y al guardar no se escribe nada: queda en automático. Al tocarla, lo elegido prevalece. Tocar la tarjeta que ya
// está marcada también es elegir (un radio marcado no avisa «change»: por eso se escucha además el clic). En la ventana de Perfil, que solo tiene
// esta pregunta, «Guardar» guarda siempre lo que se ve (savePref).
function moveBlockHtml(p) {
  return `<div class="movebox" id="pf_movebox" data-auto="${MOVE_TXT[p.move] ? '' : '1'}">${tiles('pf_move', MOVE_TXT, moveMode(p), MOVE_ICON, MOVE_HINT, 'onchange="App.moveInput()" onclick="App.moveInput()"')}
      <p class="small movehint">Vale para los tramos que no caminás. El precio del taxi es una estimación y los gastos del auto no entran en el presupuesto.</p></div>`;
}
function readMove() {
  const b = $('#pf_movebox'); if (!b || b.dataset.auto) return undefined;
  const v = (b.querySelector('input[name=pf_move]:checked') || {}).value;
  return MOVE_TXT[v] ? v : undefined;
}
function moveInput() { const b = $('#pf_movebox'); if (b) b.dataset.auto = ''; if (PF) PF.dirty = true; wzMovResumen(); }
// En el asistente («Planificación inteligente») la pregunta va dentro del desplegable «Movilidad», al final del paso 1. Plegado, el renglón dice
// «Equilibrado · Transporte» (v58.71; antes, solo «Balanceado»: cómo se va a mover se nombraba nada más que con el taxi o el auto).
const wzMovTxt = (prio, move) => [PRIO_TXT[prio] || '', move === 'publico' ? 'Transporte' : MOVE_SHORT[move] || ''].filter(Boolean).join(' · ');
function wzMovResumen() {
  const mv = $('#wzmovv'); if (!mv) return;
  const v = n => (document.querySelector(`input[name=${n}]:checked`) || {}).value;
  mv.textContent = wzMovTxt(v('pf_prio'), v('pf_move'));
}
function readPrefsForm() {
  const val = (n, d) => (document.querySelector(`input[name=${n}]:checked`) || {}).value || d;
  const out = {
    fitness: +$('#pf_fit').value || 6,
    priority: val('pf_prio', 'equilibrado'),
    pace: val('pf_pace', 'normal'),
    interests: Object.fromEntries(INTEREST_CATS.map(c => [c, level(val('int_' + c, null), defaultPrefs().interests[c])])),
  };
  const mv = readMove(); if (mv) out.move = mv;   // v58.56: solo si se eligió
  return out;
}
function fitInput() {
  const el = $('#pf_fit'); if (!el) return;
  const f = +el.value;
  $('#pf_fitv').textContent = f; $('#pf_fitt').textContent = fitnessText(f);
  const l = $('#pf_fitl');
  l.textContent = walkHint(f, !!l.dataset.short);   // la movilidad ya no cambia este número (v58.51); en «Planificación inteligente» va la línea corta
  // v58.56: «¿Cómo te vas a mover?» sin tocar sigue al nivel de caminata (nivel 1 → taxi)
  const mb = $('#pf_movebox'); if (mb && mb.dataset.auto) { const r = mb.querySelector(`input[name=pf_move][value=${moveMode({ fitness: f })}]`); if (r) r.checked = true; }
  wzMovResumen();
}

// Preferencias con pestañas: "Todas" (las generales) y una por cada ciudad del viaje.
// Una ciudad sin preferencias propias usa las de "Todas"; si cambiás algo en su pestaña, queda solo para esa ciudad.
// PF guarda los borradores mientras el formulario está abierto. Modos: 'edit' (desde Mi viaje o Perfil) y 'wz' (el paso 1 de «Planificación inteligente»,
// que se dibuja dentro del asistente). Hasta la v58.48 había un modo 'wizard', la ventana «Personalizá tu experiencia» de la primera vez: desde la v58.49
// la primera vez se entra directo al paso 1. (Y hasta la v58.14, un 'settings', el de las 3 rayitas: se sacó en la v58.15; todo lo que abría está en Perfil.)
let PF = null;
const clonePrefs = p => JSON.parse(JSON.stringify(p));
function openPrefs(o) {
  const cities = [...new Set(S.trip.legs.map(l => l.city))];
  PF = { mode: o.mode, tab: o.tab && cities.includes(o.tab) ? o.tab : 'all', cities, dirty: false, drafts: { all: clonePrefs(S.prefs) } };
  for (const c of cities) PF.drafts[c] = S.cityPrefs[c] ? clonePrefs(S.cityPrefs[c]) : null;
  UI.prefsCtx = o;
  renderPrefs();
}
// Las pestañas «Todas / ciudad» y su aclaración (las comparten Perfil y el paso 1 de «Planificación inteligente»)
function prefsTabsHtml(P) {
  const tab = P.tab, isCity = tab !== 'all';
  return `<div class="pftabs" role="tablist">
      <button type="button" class="pftab ${tab === 'all' ? 'on' : ''}" onclick="App.pfTab('all')">Todas</button>
      ${P.cities.map(c => `<button type="button" class="pftab ${tab === c ? 'on' : ''}" onclick="App.pfTab('${c}')">${esc(cityName(c))}${P.drafts[c] ? '<i title="Preferencias propias">•</i>' : ''}</button>`).join('')}</div>
    ${isCity
    ? (P.drafts[tab]
      ? `<div class="pfnote own">Preferencias propias para <b>${esc(cityName(tab))}</b>. <button type="button" class="link" onclick="App.pfReset()">Usar las mismas que en Todas</button></div>`
      : `<div class="pfnote">Igual que en <b>Todas</b>. Si cambiás algo acá, vale solo para ${esc(cityName(tab))}.</div>`)
    : `<div class="pfnote">Valen para todas las ciudades${P.cities.some(c => P.drafts[c]) ? `, salvo ${P.cities.filter(c => P.drafts[c]).map(c => esc(cityName(c))).join(' y ')}, que tiene${P.cities.filter(c => P.drafts[c]).length > 1 ? 'n' : ''} las suyas` : ''}. Tocá una ciudad para cambiarlas solo ahí.</div>`}`;
}
function renderPrefs() {
  const P = PF;
  if (P.mode === 'wz') { wzRender(true); return; }   // el paso 1 del asistente: se redibuja ahí (cambio de pestaña, «Usar las mismas que en Todas»)
  const tab = P.tab, isCity = tab !== 'all';
  const showTabs = P.cities.length > 1 || isCity;
  const cur = isCity ? (P.drafts[tab] || P.drafts.all) : P.drafts.all;
  openModal(`<h2>Tu estilo de viaje</h2>${showTabs ? prefsTabsHtml(P) : ''}<div id="pfform" onchange="App.pfDirty()" oninput="App.pfDirty()">${prefsFormHtml(cur)}</div>
    <div class="stack" style="margin-top:16px"><button class="btn block" onclick="App.savePrefs()">Guardar</button><button class="btn block line" onclick="App.close()">Cancelar</button></div>`, 'wide');
  fitInput();
}
// guarda lo que está en el formulario en el borrador de la pestaña abierta
function pfCapture() {
  const P = PF; if (!P || !$('#pf_fit')) return;
  if (P.tab === 'all') P.drafts.all = readPrefsForm();
  else if (P.drafts[P.tab] || P.dirty) P.drafts[P.tab] = readPrefsForm();
  P.dirty = false;
}
function pfSave() {
  pfCapture();
  const P = PF;
  S.prefs = P.drafts.all; S.prefsDone = true;
  for (const c of P.cities) { if (P.drafts[c]) S.cityPrefs[c] = P.drafts[c]; else delete S.cityPrefs[c]; }
  PF = null;
  const own = P.cities.filter(c => S.cityPrefs[c]).map(cityName);
  applyInterestFilters(prof());
  if (!save()) return; closeModal(true); refresh();
  toast(own.length ? `Preferencias guardadas (propias para ${own.join(' y ')})` : 'Preferencias guardadas');
}

/* --- v58.70 · la barra de abajo mientras se crea el viaje y en «Planificación inteligente» --- */
// Pedido de Franco del 31/12/2026: esas pantallas «sigan dentro de Inicio». En el celular, tocar otra sección lleva ahí; volver a «Inicio» deja todo donde estaba,
// y otro toque en «Inicio» lleva a la portada. Hay dos cosas que pueden quedar esperando, cada una con lo suyo:
//   · NT, el viaje nuevo a medio armar: NT.vista es la pantalla en la que se dejó (país, lo escrito, las fechas a medio elegir, a qué altura de la lista)
//   · WZ, el asistente: WZ.pausa es lo que no está en el modelo (las preferencias sin guardar del paso 1, el calendario abierto) y cómo era el viaje al dejarlo
// Las pantallas se vuelven a dibujar desde esos datos. Nada de esto se guarda en el teléfono: al cerrar la app del todo se pierde, como siempre.
// UI.volver: cuál se retoma al tocar «Inicio» ('new', 'wiz' o null si lo último que se vio de Inicio fue la portada). UI.origen: desde qué sección se entró.
// En la computadora no hay barra ni se puede ir a otra sección con una ventana abierta: todo queda como estaba.
function recorrido() {   // ¿qué hay a la vista?: 'new' (creando un viaje), 'wiz' (el asistente, o el calendario que abrió) o null
  const m = $('#modal'); if (!m.classList.contains('open')) return null;
  if (wzOpen()) return 'wiz';
  if (!m.classList.contains('pickmodal')) return null;
  if (UI.resumeWz === 'cal' && m.classList.contains('calmodal') && CAL && CAL.ctx === 'trip') return 'wiz';
  return (m.classList.contains('calmodal') ? CAL && CAL.ctx === 'new' : m.classList.contains('rvmodal') || (PICK.ctx === 'new' && !PICK.explore)) ? 'new' : null;
}
// El recorrido vive en Inicio: si se entra desde otra sección, se pasa a Inicio y se anota de dónde se venía, por si se sale sin elegir nada
function entrarAInicio() {
  UI.volver = null; UI.origen = null;
  if (!isMobile() || UI.tab === 'home') return;
  UI.origen = { tab: UI.tab, sheet: !!UI.sheet, top: $('#pbody').scrollTop };
  UI.tab = 'home'; UI.sheet = false; UI.backTab = null; renderBadges(); renderPanel(); $('#pbody').scrollTop = 0;
}
// Se salió del recorrido con la flecha (o con Esc): con un viaje a medio armar, a la portada, donde se ve; si no, a la sección de la que se venía
function salirDeInicio(f) {
  const o = UI.origen; UI.origen = null;
  if (!f || !isMobile()) return;
  const va = o && !(f === 'new' && borrador()) ? o : { tab: 'home', sheet: false, top: 0 };
  UI.tab = va.tab; UI.sheet = va.sheet; renderBadges(); renderPanel(); $('#pbody').scrollTop = va.top;
  if (va.tab === 'map') [60, 320].forEach(ms => setTimeout(resizeMap, ms));
}
// Se abrió, se creó o se borró un viaje: el asistente que esperaba era del anterior
function otroViaje() {
  WZ.pausa = null; UI.volver = null; UI.origen = null; UI.resumeWz = null;
  if (UI.pickHotel) { UI.pickHotel = false; renderBanner(); }   // se estaba señalando el alojamiento del anterior
}
// El viaje nuevo que se puede seguir. En la computadora «Crear viaje» empieza siempre de cero, como hasta ahora; pero lo que quedó esperando en el celular (NT.espera)
// no se pierde por girar una tableta y pasar de 900 px.
const borrador = () => (NT && NT.espera && hayBorrador(NT) ? NT : null);
const borradorTxt = b => resumenBorrador(b, cityName);
const preguntaDescartar = (b, title, yes, onYes) => openDialog({ icon: ic('triangle-alert', 22), title, text: `Se pierde lo que elegiste: <b>${esc(borradorTxt(b))}</b>.`, yes, no: 'Cancelar', danger: true, onYes, onNo: () => {}, onDismiss: () => {} });
function borradorHtml() {   // en Inicio, con otro viaje ya creado
  const b = borrador(); if (!b) return '';
  return `<section class="card borrador" id="borrador" aria-label="Viaje nuevo a medio armar"><div><b>Viaje nuevo a medio armar</b><small>${esc(borradorTxt(b))}</small></div>
    <div class="borrbtns"><button type="button" class="btn sm" onclick="App.planTrip()">Seguir</button><button type="button" class="link" onclick="App.planDescartar()">Descartar</button></div></section>`;
}
// Lo que está a la vista queda esperando (si es una de esas pantallas). Devuelve cuál era.
function pausar() {
  const f = !isMobile() ? null : recorrido() || (UI.resumeWz === 'map' && !noTrip() ? 'wiz' : null);
  if (f === 'wiz') wzPausar(); else if (f) ntPausar();
  if (f) { UI.resumeWz = null; if (UI.pickHotel) { UI.pickHotel = false; renderBanner(); } }
  return f;
}
function ntPausar() {
  NT.espera = true;
  const m = $('#modal'), pant = m.classList.contains('calmodal') ? 'cal' : m.classList.contains('rvmodal') ? 'rv' : 'pick';
  NT.vista = { pant, top: m.scrollTop, pais: CCTRY, q: PKQ, pick: PICK, cal: pant === 'cal' ? CAL : null };
}
function ntSeguir() {
  const v = NT.vista; NT.vista = null; NT.first = noTrip();   // mientras esperaba pudo entrar otro viaje (un enlace, una copia) o borrarse el que había
  if (v && v.pant === 'cal') { PICK = v.pick; CCTRY = v.pais; CAL = v.cal; renderCalendar(); focusTitle('.caltitle'); }
  else if (v && v.pant === 'pick') {
    CCTRY = v.pais; openCityPicker(NT.first, 'new', true, false, { ref: v.pick.ref, replace: v.pick.replace }); PICK.abrio = v.pick.abrio;
    if (v.q) { PKQ = v.q; $('#citysearch').value = v.q; pkRender(); }
  } else openNewTripLegs();
  if (v) $('#modal').scrollTop = v.top;
}
// La flecha de las pantallas de elegir destino, fechas y «Revisá tu viaje» (el asistente tiene la suya: wzBack)
function volverAtras() {
  const c = $('#modal').classList, pant = c.contains('calmodal') ? 'cal' : c.contains('rvmodal') ? 'rv' : 'pick';
  const a = atras({ pant, pais: CCTRY, abrio: PICK.abrio, sumando: PICK.adding, tramo: pant === 'cal' && CAL ? CAL.legId : null });
  if (a === 'cancelar') App.calBack();
  else if (a === 'ciudad') App.calChange();
  else if (a === 'paises') App.cityCountry(null);
  else if (a === 'revisar' && PICK.ctx === 'new') openNewTripLegs();
  else App.close();
}

/* --- ciudades del viaje: elegir país y ciudad → fechas → lista de ciudades --- */
// NT: el viaje nuevo que se está armando (todavía no reemplaza al actual). PICK: para qué se elige la ciudad.
let NT = null, PICK = { ctx: 'new' };
const legsFor = ctx => ctx === 'new' ? (NT ? NT.legs : []) : S.trip.legs;
// v58.16 · Elegir país y ciudad: una sola pantalla para armar un viaje nuevo, sumar una ciudad y explorar desde el Mapa (solo cambian el título y qué pasa al tocar la ciudad).
// Primera pantalla: «Destinos destacados» y «Todos los países» de la A a la Z. Con texto en el buscador salen primero las ciudades y después los países (ver lib/countries.js).
// Con un país abierto se ven sus ciudades, cada una con su foto. Al escribir se dibuja de nuevo solo la lista (el buscador no, para que no se cierre el teclado).
let CCTRY = null;   // país abierto (null: la primera pantalla)
let PKQ = '';       // lo escrito en el buscador
let COUNTRIES = null;
const countriesOf = () => COUNTRIES || (COUNTRIES = countryEntries(CITIES).filter(e => e.ready > 0));
const pkFlag = cc => `<span class="pkflag" aria-hidden="true">${flagSvg(cc)}</span>`;   // v58.62: la bandera recta (un dibujo), no el emoji
const pkTx = (name, sub) => `<span class="pktx"><b>${esc(name)}</b>${sub ? `<small>${sub}</small>` : ''}</span>`;
// v58.62 (dibujo de Franco del 29/12/2026): los destacados son 6 en 3 columnas, solo la bandera y el nombre; en «Todos los países», «N ciudades» va a la derecha, antes de la flecha
const countryTile = e => `<button class="pkfeat" data-country="${esc(e.name)}" onclick="App.cityCountry(this.dataset.country)">${pkFlag(e.cc)}<b>${esc(e.name)}</b></button>`;
const countryRow = (e, sub) => `<button class="pkrow" data-country="${esc(e.name)}" onclick="App.cityCountry(this.dataset.country)">${pkFlag(e.cc)}${pkTx(e.name)}<small class="pkn">${sub || countLabel(e.ready)}</small>${ic('chevron-right', 16, 'pkch')}</button>`;
// La miniatura de una ciudad: el ícono del mapa y, encima, su foto cuando ya se conoce (si no carga, se ve el ícono)
const thumbNow = id => cityThumbOf(getCity(id));   // la foto guardada, si vale para los títulos de hoy de esa ciudad
const thumbHtml = id => { const u = thumbNow(id); return `<span class="pkthumb" data-id="${esc(id)}">${ic('map-pin', 22)}${u ? `<img src="${esc(u)}" alt="" decoding="async" onerror="this.remove()">` : ''}</span>`; };
function paintCityThumbs() {
  document.querySelectorAll('#modal .pkthumb[data-id]').forEach(el => {
    const u = thumbNow(el.dataset.id);
    if (u && !el.querySelector('img')) { const im = new Image(); im.alt = ''; im.decoding = 'async'; im.onerror = () => im.remove(); im.src = u; el.appendChild(im); }
  });
  pkCredit();
}
// Las fotos de las ciudades salen de Wikimedia Commons: donde se muestran, se dice (igual que en la foto grande de cada ciudad y de cada lugar)
function pkCredit() {
  const el = $('#pkcredit'); if (!el) return;
  const e = CCTRY && countriesOf().find(c => c.name === CCTRY);
  el.innerHTML = e && e.cities.some(c => c.ready && cityThumbOf(c)) ? '<p class="pkcredit">Fotos: Wikimedia Commons</p>' : '';
}
const wantThumbs = list => { const falta = list.filter(c => cityThumbOf(c) === undefined); if (falta.length) loadCityThumbs(falta).then(paintCityThumbs); };
// Una ciudad de la lista. En la pantalla de su país (v58.62): la foto ancha y solo el nombre (el país ya está arriba). Entre los resultados de una búsqueda
// (y en «En otros países»): un pin, el nombre y su país con la bandera. La que ya está en el viaje dice «En tu viaje» (se puede volver a elegir: otra visita, otras fechas);
// al explorar, la que está en el mapa dice «En el mapa».
const pkInTrip = id => !PICK.explore && legsFor(PICK.ctx).some(l => l.city === id);
const cityRow = (c, photo) => {
  const here = PICK.explore && c.id === S.trip.city, mine = !here && pkInTrip(c.id);
  return `<button class="pkcity${photo ? ' foto' : ''}${here ? ' on' : ''}" data-id="${esc(c.id)}" onclick="App.${PICK.explore ? 'exploreCity' : 'pickCity'}('${c.id}')">${photo ? thumbHtml(c.id) : `<span class="pkpin">${ic('map-pin', 20)}</span>`}${pkTx(c.name, photo ? '' : `${pkFlag(c.cc)} ${esc(c.country)}`)}${here ? '<span class="pkon">En el mapa</span>' : `${mine ? '<span class="pkon">En tu viaje</span>' : ''}${ic('chevron-right', 16, 'pkch')}`}</button>`;
};
// «Paso 1 de 3» solo al crear un viaje (no al sumar una ciudad a un viaje ya creado ni al explorar desde el mapa)
const pkPaso = () => (PICK.ctx === 'new' && !PICK.explore ? pasoHtml(1) : '');
function pkTopHtml() {
  if (CCTRY) {
    const e = countriesOf().find(x => x.name === CCTRY);
    return `<div class="countrybar" id="countrybar"><div class="cbtop"><button class="link" onclick="App.cityCountry(null)">← Países</button>${pkPaso()}</div>
      <div class="pkcountry">${pkFlag(e ? e.cc : '')}<h2 id="countryname" tabindex="-1">${esc(CCTRY)}</h2></div>
      ${e ? `<p class="pkcount" id="countrycount">${countLabel(e.ready)}</p>` : ''}</div>`;
  }
  const hasTrip = S.assign.length || S.tickets.length;
  return `${pkPaso()}<h2 class="pktitle" id="cityask" tabindex="-1">${pickTitle({ adding: PICK.adding, explore: PICK.explore })}</h2>
    ${hasTrip && !PICK.first && PICK.ctx === 'new' && !PICK.adding && !PICK.explore ? `<div class="flag free">${ic('info')} Tu viaje actual queda guardado en Ajustes → Cuenta → Mis viajes.</div>` : ''}`;
}
function pkListHtml() {
  const q = PKQ.trim(), all = countriesOf(), nada = t => `<p class="small cityempty" id="cityempty">${t}</p>`;
  if (CCTRY) {
    // v58.62: «Agregar otra ciudad» abre directo en un país, así que su buscador también encuentra las ciudades de los demás países (aparte, debajo)
    const r = searchCitiesAll(q, CCTRY, CITIES);
    const otras = r.otras.length ? `<section id="pk_otras"><h4 class="pkhd pkgrp">En otros países</h4><div class="pklist">${r.otras.map(c => cityRow(c, false)).join('')}</div></section>` : '';
    // …y los países que coinciden con lo escrito («francia» con Italia abierta): es la forma de cambiar de país sin volver atrás
    const ps = q ? searchPlaces(q, all.filter(e => e.name !== CCTRY), []).countries : [];
    const paises = ps.length ? `<section id="pk_paises"><h4 class="pkhd pkgrp">Países</h4><div class="pklist">${ps.map(e => countryRow(e)).join('')}</div></section>` : '';
    if (!r.propias.length) return (paises ? '' : nada(otras ? `No encontramos esa ciudad en ${esc(CCTRY)}.` : 'No encontramos esa ciudad. Probá con otro nombre.')) + paises + otras;
    return `<div class="pklist flat" id="pk_citylist">${r.propias.map(c => cityRow(c, true)).join('')}</div>${paises}${otras}`;
  }
  if (q) {
    const hit = searchPlaces(q, all, CITIES.filter(c => c.ready));
    if (!hit.countries.length && !hit.cities.length) return nada('No encontramos ese país ni esa ciudad. Probá con otro nombre.');
    return `${hit.cities.length ? `<section id="pk_cities"><h4 class="pkhd pkgrp">Ciudades</h4><div class="pklist">${hit.cities.map(c => cityRow(c, false)).join('')}</div></section>` : ''}
      ${hit.countries.length ? `<section id="pk_countries"><h4 class="pkhd pkgrp">Países</h4><div class="pklist">${hit.countries.map(e => countryRow(e, 'Explorar ciudades')).join('')}</div></section>` : ''}`;
  }
  return `<section id="pk_feat"><h4 class="pkhd">Destinos destacados</h4><div class="pkfeats">${featuredCountries(all).map(countryTile).join('')}</div></section>
    <section id="pk_all"><div class="pkhd2"><h4>Todos los países</h4><span>${all.length} países · A–Z</span></div><div class="pklist flat">${alphaCountries(all).map(e => countryRow(e)).join('')}</div></section>`;
}
// Dibuja la parte de arriba y la lista según el país abierto y lo escrito; el buscador queda como está
function pkRender() {
  const top = $('#pktop'), list = $('#pklist'); if (!top || !list) return;
  top.innerHTML = pkTopHtml(); list.innerHTML = pkListHtml();
  const i = $('#citysearch'); if (i) { i.placeholder = CCTRY ? 'Buscar ciudad' : 'Buscar país o ciudad'; i.setAttribute('aria-label', i.placeholder); }
  const x = $('#pkclear'); if (x) x.hidden = !PKQ.trim();
  pkCredit();
}
// Al cambiar de pantalla el botón que se tocó ya no existe y el foco se perdía al principio de la página: pasa al título de la pantalla nueva (sin recuadro)
const focusTitle = sel => { const e = $(sel); if (e && e.focus) e.focus({ preventScroll: true }); };
const pkFocus = () => focusTitle(CCTRY ? '#countryname' : '#cityask');
const pkCountryThumbs = () => { const e = CCTRY && countriesOf().find(c => c.name === CCTRY); if (e) wantThumbs(e.cities.filter(c => c.ready)); };   // las fotos se piden solo al abrir un país (nunca en la primera pantalla ni al buscar)
// El encabezado de las tres pantallas (elegir destino, fechas y «Tu viaje»): el logo chico y «Belanco»; la ✕ de cerrar la pone openModal. El logo es decorativo (al lado ya dice «Belanco»).
// v58.70: en el celular, en lugar de la ✕ va la flecha de volver (las dos están en la página; style.css muestra una según el ancho)
const pkHead = () => `<div class="pkhead"><button type="button" class="pkback" onclick="App.atras()" aria-label="Volver">${ic('arrow-left', 22)}</button><img src="logo-96.png" alt="" width="28" height="28"><b>Belanco</b></div>`;
const pkSearchBox = () => `<div class="pksearch">${ic('search', 18, 'pksi')}<input id="citysearch" type="text" inputmode="search" enterkeyhint="search" placeholder="Buscar país o ciudad" aria-label="Buscar país o ciudad" autocomplete="off" autocapitalize="off" spellcheck="false" oninput="App.cityFind(this.value)"><button class="pkclear" id="pkclear" type="button" aria-label="Borrar lo escrito" onclick="App.cityClear()" hidden>${ic('x', 16)}</button></div>`;
// extra (v58.62): { ref } el día en que tiene que abrir el calendario (el primero de unos «días sin destino»); { replace } el id de la ciudad que se está cambiando
// («Cambiar ciudad» en «Revisá tu viaje»: al elegir otra, queda con las mismas fechas)
function openCityPicker(first, ctx = 'new', keepCountry = false, explore = false, extra = {}) {
  if (!keepCountry) CCTRY = null;
  PKQ = '';
  if (!explore && ctx === 'new' && !NT) NT = { legs: [], first };
  const adding = !explore && (ctx === 'trip' || !!(NT && NT.legs.length));
  PICK = { ctx, first, explore, adding, ref: extra.ref || null, replace: extra.replace || null, abrio: CCTRY };   // abrio: el país en el que se abrió (lo usa la flecha)
  openModal(`${pkHead()}
    <div id="pktop"></div>
    ${pkSearchBox()}
    <div id="pklist"></div><div id="pkcredit"></div>
    ${explore ? `<div class="stack pkend"><button class="btn block" onclick="App.planTrip()">${ic('map-pin', 16)} Planificar mi viaje</button></div>` : ''}
    ${adding && ctx === 'new' ? `<p class="pkend"><button class="link" onclick="App.newTripLegs()">← Volver a tu viaje</button></p>` : ''}`,
    'wide pickmodal');
  pkRender(); pkCountryThumbs(); pkFocus();
}

// Calendario para elegir desde / hasta. Muestra pintados los días de las otras ciudades del viaje, con su nombre.
let CAL = null;
const WD = ['lu', 'ma', 'mi', 'ju', 'vi', 'sá', 'do'];
const todayIso = () => isoOf(new Date());
function openCalendar(o) {
  const legs = legsFor(o.ctx);
  // v58.2: abre en el mes de hoy (antes, 30 días después); con otras ciudades, en el mes en que termina la última; v58.62: desde «N días sin destino», en el mes de esos días (o.ref)
  const ref = calendarRef({ s: o.s, legs, today: todayIso(), ref: o.ref || null });
  CAL = { ctx: o.ctx, legId: o.legId || null, city: o.city, s: o.s || null, e: o.e || null, month: ref.slice(0, 7), err: '', ref: o.ref || null };
  renderCalendar(); focusTitle('.caltitle');
  if (thumbNow(o.city) === undefined) wantThumbs([getCity(o.city)]);   // si se llegó buscando, la foto de la ciudad todavía no se pidió
}
function renderCalendar() {
  const c = CAL, legs = legsFor(c.ctx), others = legs.filter(l => l.id !== c.legId), city = getCity(c.city);
  const [Y, M] = c.month.split('-').map(Number), first = new Date(Y, M - 1, 1), lead = (first.getDay() + 6) % 7, nDays = new Date(Y, M, 0).getDate();
  const today = todayIso();
  let cells = '';
  for (let i = 0; i < lead; i++) cells += '<span class="cd empty"></span>';
  for (let n = 1; n <= nDays; n++) {
    const iso = `${c.month}-${String(n).padStart(2, '0')}`;
    const on = others.map((l, i) => ({ l, i: legs.indexOf(l) })).filter(x => x.l.start <= iso && iso <= x.l.end);
    const inSel = c.s && (c.e ? c.s <= iso && iso <= c.e : iso === c.s), edge = iso === c.s || iso === c.e;
    const bg = on.length === 1 ? `background:${legColor(on[0].i)}2b` : on.length > 1 ? `background:linear-gradient(135deg, ${legColor(on[0].i)}33 50%, ${legColor(on[1].i)}33 50%)` : '';
    const past = iso < today;
    cells += `<button class="cd ${inSel ? 'in' : ''} ${edge ? 'edge' : ''} ${on.length ? 'other' : ''} ${past ? 'past' : ''}" style="${bg}" ${past ? 'disabled' : ''} onclick="App.calPick('${iso}')">
      <b>${n}</b>${on.map(x => `<i style="color:${legColor(x.i)}">${esc(cityName(x.l.city))}</i>`).join('')}</button>`;
  }
  const monthName = (m => m.charAt(0).toUpperCase() + m.slice(1))(first.toLocaleDateString('es', { month: 'long', year: 'numeric' }));
  const both = c.s && c.e, nights = both ? daysBetween(c.s, c.e) : 0, day = iso => fmtDay(new Date(iso + 'T12:00:00'));
  const box = (label, iso) => `<div class="datebox${iso ? ' set' : ''}">${ic('calendar-days', 18)}<span class="dbt"><small>${label}</small><b>${iso ? day(iso) : 'Elegí un día'}</b></span></div>`;
  const sum = both ? `${ic('bed-double', 18)}<span>${nights + 1} día${nights ? 's' : ''} · ${nights} noche${nights === 1 ? '' : 's'}</span>` : `<i>${c.s ? 'Tocá el día de salida' : 'Tocá el día de llegada'}</i>`;
  const cancel = !(c.ctx === 'new' && !NT.legs.length);   // el primer destino de un viaje nuevo no se cancela: se cambia con «Cambiar»
  const m0 = $('#modal'), keep = m0 && m0.classList.contains('open') && m0.classList.contains('calmodal') ? m0.scrollTop : 0;   // al tocar un día se redibuja todo: que no salte al principio
  openModal(`${pkHead()}
    ${c.ctx === 'new' ? pasoHtml(1) : ''}
    <div class="cityplate">${thumbHtml(c.city)}<span class="pktx"><b>${esc(city.name)}</b><small>${pkFlag(city.cc)} ${esc(city.country)}</small></span>${c.legId ? '' : `<button class="btn sm line" onclick="App.calChange()">Cambiar</button>`}</div>
    <h2 class="caltitle" tabindex="-1">¿Cuándo viajás?</h2>
    <p class="small calhint">Tocá el día que llegás y después el día que te vas.</p>
    <div class="dateboxes">${box('Llegada', c.s)}${box('Salida', c.e)}</div>
    <div class="cal">
      <div class="calnav"><button class="btn sm line" ${canGoBack(c.month, today) ? '' : 'disabled'} onclick="App.calMonth(-1)" aria-label="Mes anterior">${ic('chevron-left', 18)}</button><b>${monthName}</b><button class="btn sm line" onclick="App.calMonth(1)" aria-label="Mes siguiente">${ic('chevron-right', 18)}</button></div>
      <div class="calgrid">${WD.map(w => `<span class="cw">${w}</span>`).join('')}${cells}</div>
    </div>
    ${others.length ? `<div class="callegend">${others.map(l => `<span><i style="background:${legColor(legs.indexOf(l))}"></i>${esc(cityName(l.city))} · ${fmtRange(l)}</span>`).join('')}</div>` : ''}
    <div class="calfoot">
      <div class="calsum">${sum}</div>
      ${c.err ? `<div class="flag warn">${ic('triangle-alert')} ${c.err}</div>` : ''}
      <button class="btn block" ${both ? '' : 'disabled'} onclick="App.calOk()">Confirmar fechas</button>
      ${cancel ? `<button class="link quiet" onclick="App.calBack()">Cancelar</button>` : ''}
    </div>`, 'wide pickmodal calmodal');   // «Cancelar» va dentro del pie fijo: siempre a la vista, y la franja segura de abajo (iPhone) queda por debajo de los dos botones
  if (keep) $('#modal').scrollTop = keep;
}
async function calOk() {
  const c = CAL; if (!c || !c.s || !c.e) return;
  const legs = legsFor(c.ctx), hit = legConflict(legs, { start: c.s, end: c.e }, c.legId);
  if (hit) { c.err = `Con ${cityName(hit.city)} (${fmtRange(hit)}) solo podés compartir un día: el del cambio de ciudad.`; renderCalendar(); return; }
  if (daysBetween(c.s, c.e) > 59) { c.err = 'Elegí como mucho 60 días por ciudad.'; renderCalendar(); return; }
  if (c.ctx === 'new') {
    if (c.legId) { const l = NT.legs.find(x => x.id === c.legId); l.start = c.s; l.end = c.e; }
    else { const id = newLegId(); NT.legs.push({ id, city: c.city, start: c.s, end: c.e, hotel: null }); NT.last = id; }   // NT.last: la última ciudad elegida («Agregar otro destino» abre en su país)
    NT.legs.sort((a, b) => a.start.localeCompare(b.start));
    CAL = null; openNewTripLegs(); return;
  }
  if (!isLoaded(c.city)) {   // v58.8: una ciudad nueva en el viaje: primero se bajan sus datos
    if (c.busy) return;
    c.busy = true; const ok = (await needCities({ trip: { legs: [{ city: c.city }] } }, { retry: () => App.calOk() })).ok; c.busy = false;
    if (!ok || CAL !== c) return;
  }
  // viaje actual: los lugares ya marcados quedan en el mismo día de su ciudad
  const adding = !c.legId, cityId = c.city, tkIn = ticketsInTrip();
  const r = editLegs(legs2 => {
    if (adding) legs2.push({ id: newLegId(), city: cityId, start: c.s, end: c.e, hotel: null });
    else { const l = legs2.find(x => x.id === c.legId); l.start = c.s; l.end = c.e; }
  });
  CAL = null;
  afterLegsChange();
  closeModal(true);
  if (adding) { switchCity(cityId); UI.view = 'all'; goToCity(); }
  const alAsistente = UI.resumeWz === 'cal' && !adding;   // «Cambiar fechas» desde «Planificación inteligente»: se vuelve al paso 2, sin cambiar de sección
  if (UI.tab !== 'dest' && !alAsistente) UI.tab = 'trip';
  refresh({ fit: adding });
  if (alAsistente) resumeWizard();
  toast(adding ? `${cityName(cityId)} agregada a tu viaje (${fmtRange({ start: c.s, end: c.e })})` : `Fechas de ${cityName(cityId)} actualizadas${r.out ? ` · ${r.out} lugar(es) quedaron fuera de las fechas` : ''}`, 3800);
  tkOutNote(tkIn);
}
// v58.19: al cambiar fechas, las entradas compradas NO se mueven (son para su fecha): si alguna quedó fuera del viaje, se avisa
function tkOutNote(before) {
  const out = ticketsLeftOut(before);
  if (!out.length) return;
  openDialog({ icon: ic('ticket', 22), title: out.length === 1 ? 'Una entrada quedó fuera del viaje' : `${out.length} entradas quedaron fuera del viaje`,
    text: `Tus entradas son para su fecha y no se mueven solas: ${out.map(t => `<b>${esc((BY_ID[t.placeId] || {}).name || 'Entrada')}</b> (${fmtDay(new Date(t.date + 'T12:00:00'))} a las ${esc(t.time)})`).join(', ')}.<br><span class="small">Siguen en Entradas, en «Fuera de las fechas del viaje». Si el cambio está bien, cambiá o cancelá la reserva con la plataforma.</span>`,
    yes: 'Entendido' });
}
// después de cambiar las ciudades o fechas del viaje
function afterLegsChange() {
  syncTrip();
  if (!S.trip.legs.some(l => l.city === S.trip.city)) S.trip.city = S.trip.legs[0].city;
  applyCity(S.trip.city);
  if (typeof UI.view === 'number' && (UI.view >= S.trip.days || jCity(UI.view) !== S.trip.city)) UI.view = 'all';
  if (UI.ticketDay >= S.trip.days) UI.ticketDay = 0;
  fixClosed(); save();
}
// Viaje nuevo: «Revisá tu viaje» (v58.62, dibujo de Franco del 29/12/2026; antes «Tu viaje»). Cierra el paso 1: las ciudades en orden, cada una con sus fechas,
// y entre una y otra los días que quedaron sin destino (no es un error: puede ir a un pueblo que la app no tiene; solo se muestran, con «Agregar destino»).
// Tocar una ciudad abre sus fechas; el menú de tres puntos trae «Cambiar ciudad» y, si hay más de una, «Quitar».
const diasTxt = n => `${n} día${n === 1 ? '' : 's'}`;
// En un celular angosto estos textos ocupan dos renglones: se cortan entre una fecha y la otra o antes de «N días», nunca en el medio («9–» arriba y «10 de febrero» abajo)
const nw = t => `<span class="nw">${t}</span>`;
const rangeHtml = l => fmtRangeLong(l).split(' – ').map((x, i, a) => nw(x + (i < a.length - 1 ? ' –' : ''))).join(' ');
function openNewTripLegs() {
  const hasTrip = S.assign.length || S.tickets.length, legs = NT.legs, sp = tripSpan(legs), gaps = tripGaps(legs);
  const fila = (l, i) => {
    const c = getCity(l.city), cuando = `${fmtRangeLong(l)} · ${diasTxt(legLen(l))}`, g = gaps.find(x => x.after === l.id);
    const cuandoHtml = `${rangeHtml(l).replace(/<\/span>$/, ' ·</span>')} ${nw(diasTxt(legLen(l)))}`;
    return `<div class="rvrow" data-leg="${l.id}"><span class="rvdot" style="background:${legColor(i)}" aria-hidden="true"></span>
      <button class="rvmain" onclick="App.legDates('new','${l.id}')" aria-label="${esc(c.name)}, ${cuando}. Cambiar fechas">${pkFlag(c.cc)}<span class="pktx"><b>${esc(c.name)}</b><small>${cuandoHtml}</small></span><span class="rvedit">${ic('calendar-pen', 20)}</span></button>
      <button class="rvmore" id="rvmore_${l.id}" aria-label="Más opciones para ${esc(c.name)}" aria-expanded="false" aria-controls="rvmenu_${l.id}" onclick="App.legMenu('${l.id}')">${ic('ellipsis-vertical', 20)}</button>
      <div class="rvmenu" id="rvmenu_${l.id}" hidden><button onclick="App.legChange('${l.id}')">${ic('repeat', 18)} Cambiar ciudad</button>${legs.length > 1 ? `<button class="danger" onclick="App.legRemove('new','${l.id}')">${ic('trash-2', 18)} Quitar</button>` : ''}</div></div>
      ${g ? `<div class="rvgap" data-gap="${g.after}"><span class="rvdot hollow" aria-hidden="true"></span><span class="rvgaptx"><span class="nw">${diasTxt(g.days)} sin destino</span><span class="rvsep"> · </span>${rangeHtml(g)}</span><button class="link" onclick="App.legAdd('new','${g.after}')">Agregar destino</button></div>` : ''}`;
  };
  openModal(`${pkHead()}
    ${pasoHtml(1)}
    <h2 id="tripttl" tabindex="-1">Revisá tu viaje</h2>
    ${legs.length ? `<p class="rvsum">${fmtRangeLong(sp)} · ${diasTxt(sp.days)} · ${sp.cities} ciudad${sp.cities === 1 ? '' : 'es'}</p>` : ''}
    <div class="rv">${legs.map(fila).join('')}</div>
    <button class="link rvadd" onclick="App.legAdd('new')">+ Agregar otro destino</button>
    ${hasTrip && !NT.first ? `<div class="flag free" style="margin-top:12px">${ic('info')} Tu viaje actual queda guardado en Ajustes → Cuenta → Mis viajes.</div>` : ''}
    <div class="calfoot"><button class="btn block" onclick="App.startTrip()" ${legs.length ? '' : 'disabled'}>Continuar a la planificación ${ic('arrow-right', 18)}</button></div>`, 'wide pickmodal rvmodal');
  focusTitle('#tripttl');
}
// El menú de tres puntos de una ciudad de «Revisá tu viaje»: se abre debajo de su botón; otro toque, o tocar afuera, lo cierra
function rvMenu(id) {
  const m = id && $('#rvmenu_' + id), abrir = !!m && m.hidden;
  document.querySelectorAll('#modal .rvmenu').forEach(x => { x.hidden = true; });
  document.querySelectorAll('#modal .rvmore').forEach(x => x.setAttribute('aria-expanded', 'false'));
  if (abrir) { m.hidden = false; $('#rvmore_' + id).setAttribute('aria-expanded', 'true'); m.querySelector('button').focus({ preventScroll: true }); }
}
document.addEventListener('click', e => { if (document.querySelector('#modal .rvmenu:not([hidden])') && !e.target.closest('.rvmore, .rvmenu')) rvMenu(null); });
function finishNewTrip(legs, p) {
  S.customWalks.forEach(c => unregisterCustomWalk(c.id)); unregMine(S.myPlaces);
  const sorted = legs.map(l => ({ ...l, hotel: null })).sort((a, b) => a.start.localeCompare(b.start));
  const trip = { city: sorted[0].city, legs: sorted, start: sorted[0].start, days: 0 };
  if (NT && NT.first) {
    // el primer viaje reemplaza al de ejemplo con el que arranca la app
    S.trip = trip;
    S.assign = []; S.customWalks = []; S.myPlaces = []; S.legPrefs = {}; S.tickets = []; S.autoPrefs = freshState().autoPrefs; S.budget = freshState().budget;
  } else {
    // un viaje más: el que estaba abierto queda guardado en «Mis viajes» y el estilo de viaje se mantiene
    const st = freshState();
    st.onboarded = true; st.prefs = clonePrefs(S.prefs); st.prefsDone = S.prefsDone; st.trip = trip; st.favs = [...S.favs]; st.notes = { ...S.notes };   // los favoritos y las notas son tuyos: pasan al viaje nuevo
    if (!addTrip(st)) {
      S.customWalks.forEach(registerCustomWalk); S.myPlaces.forEach(registerMyPlace);
      if (isMobile()) ntPausar();   // v58.70: lo elegido queda a medio armar en Inicio, para seguirlo cuando haya lugar
      closeModal(true); renderPanel(); toast('No hay espacio para guardar otro viaje en este dispositivo.', 4200); return;
    }
  }
  syncTrip();
  applyCity(S.trip.city);
  if (p) S.cityPrefs[S.trip.city] = p;
  applyInterestFilters(profileFor(S));
  UI.view = 'all'; UI.tab = 'home'; UI.sheet = false; UI.ticketDay = 0; UI.sel = null; UI.hover = null; UI.cityFilter = null;
  const wz = !!(NT && NT.wizard);
  NT = null; otroViaje();
  if (!save()) return; closeModal(true); goToCity(); refresh();
  if (wz) { openWizard(); return; }
  const names = sorted.map(l => cityName(l.city));
  toast(`Nuevo viaje: ${names.join(', ')}.`, 3200);   // y queda en Inicio, con «¿Cómo querés armar tu viaje?» a la vista
}
// Botón de la ciudad (arriba): ver otra ciudad del viaje, editar fechas o empezar otro viaje
function openCityMenu() {
  if (noTrip()) { openCityPicker(false, 'new', false, true); return; }   // v58.16: explorar usa la misma pantalla de elegir país y ciudad
  const legs = S.trip.legs;
  openModal(`<div class="menuhead"><img src="logo-192.png" alt="Belanco"><h2>Tu viaje</h2></div>
    <div class="legs">${legs.map((l, i) => `<button class="legrow pick ${l.city === S.trip.city ? 'on' : ''}" onclick="App.showCity('${l.city}')">
      <span class="legdot" style="background:${legColor(i)}"></span>
      <div class="grow"><b>${esc(cityName(l.city))}</b><small>${fmtRange(l)} · ${legLen(l)} día${legLen(l) > 1 ? 's' : ''}</small></div>
      <span class="small">${l.city === S.trip.city ? 'En el mapa' : 'Ver en el mapa ' + ic('chevron-right', 14)}</span></button>`).join('')}</div>
    <div class="stack" style="margin-top:14px">
      <button class="btn block line" onclick="App.legAdd('trip')">＋ Agregar otra ciudad</button>
      <button class="btn block line" onclick="App.close();App.tab('dest')">Cambiar fechas</button>
      <button class="btn block line" onclick="App.newTrip()">Empezar un viaje nuevo</button>
    </div>`, 'pop');
}

/* --- armado automático: «Planificación inteligente» en 3 pasos (v58.49) --- */
// El asistente ocupa toda la pantalla y tiene tres pasos: 1 «Tu estilo de viaje» (las mismas preferencias de Perfil), 2 «Días y horarios» y 3 «Últimos detalles».
// v58.71 (láminas aprobadas por Franco el 1/1/2027): el avance se lee «Preferencias · Horarios · Visitas», también en las subpantallas.
// Todo lo que se elige vive en WZ (el modelo) y la pantalla se dibuja desde ahí: por eso se puede ir al calendario, al mapa o a cargar un traslado
// y volver al mismo paso sin perder nada. El armado (buildWizard) lee de WZ y recibe lo mismo que con el asistente de una sola pantalla (lo cuida t67).
// Imprescindibles: lo que se marca entra sí o sí en el viaje. Lugares a excluir: no se agregan solos (lo que ya armaste a mano o tiene entrada no se toca).
// Un lugar no puede estar en las dos listas.
let WZ = { step: 0, sub: null, must: new Set(), excl: new Set(), exc: new Set(), days: {}, abre: new Set(), gen: horarioRecomendado(), saved: null, city: null };
// v58.50: las tiendas salieron de «Planificación inteligente» (decisión de Franco del 23/12/2026): no se ofrecen como imprescindibles ni como «Compras»
// y el armado nunca las agrega. Siguen en el mapa y en «Añadir actividades», para sumarlas a mano.
const MUST_CATS = ['monumento', 'museo', 'parque'];             // sin restaurantes, tiendas ni caminatas: no se arman solos
const EXCL_CATS = [...MUST_CATS, 'paseo'];                      // los paseos a pie sí se pueden excluir (se arman solos si se piden)
const AUTO_CATS = ['monumento', 'museo', 'parque'];             // lo que arma el automático (los paseos, solo si se piden; los restaurantes y las tiendas, nunca)
const LIM_CATS = ['monumento', 'museo', 'parque'];              // los máximos por día que se ajustan en «Límites de visitas por día»
const tripCities = () => [...new Set(S.trip.legs.map(l => l.city))];
const PICKS_UI = {
  must: { title: 'Imprescindibles', sub: 'Elegí los lugares que no querés perderte.', cats: MUST_CATS, icon: 'star' },
  excl: { title: 'Lugares a excluir', sub: 'Elegí qué lugares dejar afuera del plan.', cats: EXCL_CATS, icon: 'circle-minus' },
};
const otherKind = kind => (kind === 'must' ? 'excl' : 'must');
const wzOpen = () => !!document.querySelector('#modal.open.wzfull:not(.trfull) .wz');   // v58.63: la pantalla del traslado de «Destinos» usa el mismo marco (.trfull) y no es el asistente
const wzSubIs = n => !!(WZ.sub && WZ.sub.name === n && wzOpen());
const WZ_WD = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const wzDayName = k => { const d = tripDate(k); return `${WZ_WD[d.getDay()]} ${d.getDate()}`; };
// Un día nombrado en un aviso: «Mié 20», como se ve en la lista. El día que se cambia de ciudad está dos veces: ahí se aclara de cuál es.
const wzDiaTxt = k => { const js = journeys(), f = (js[k] || {}).date; return wzDayName(k) + (js.filter(j => j.date === f).length > 1 ? ` (${cityName(jCity(k))})` : ''); };
// «Roma · 14–17 ene» o «2 ciudades · 14–19 ene»
const wzViajeTxt = () => { const cs = tripCities(); return `${cs.length > 1 ? cs.length + ' ciudades' : esc(cityName(cs[0]))} · ${fmtRange(tripSpan(S.trip.legs))}`; };
const numTxt = n => String(+(+n).toFixed(2)).replace('.', ',');
const listTxt = l => (l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : l[0] || '');

function openWizard() {
  if (noTrip()) { planTrip(true); return; }   // primero destino y fechas; al terminar sigue «Planificación inteligente»
  if (!stateCities(S).every(isLoaded)) { reloadCities().then(ok => { if (ok) openWizard(); }); return; }   // v58.8: sin los lugares de la ciudad no se puede planificar (se vaciaría el itinerario)
  if (UI.resumeWz === 'map') pausar();   // «Planificar», en el Mapa, mientras se señalaba el alojamiento: es el mismo asistente
  entrarAInicio();
  if (wzPausado()) { wzSeguir(); return; }   // v58.70: quedó esperando (se fue a otra sección o a la portada): se sigue donde estaba
  UI.resumeWz = null;   // se abre de nuevo: ya no hay un asistente anterior al que volver
  if (UI.pickHotel) { UI.pickHotel = false; renderBanner(); backFromMap(); }   // ni un «Señalar en el mapa» pendiente de ese asistente
  wzInit();
  wzStep(1);
}
// Tope de gasto por día que quedó guardado (el total del grupo), en la moneda que se muestra ahora
function capShown() {
  const c = S.autoPrefs.dayCap; if (!c || !(c.amount > 0)) return '';
  const cur = getDisplayCur(); return +convert(c.amount, c.cur, cur).toFixed(2);
}
// El modelo con el que abre el asistente: lo que quedó guardado con el viaje (imprescindibles, excluidos, excursiones, tope, horarios) y lo de siempre para el resto
function wzInit() {
  const cs = tripCities(), ap = S.autoPrefs || {}, enViaje = id => BY_ID[id] && cs.includes(BY_ID[id].city);
  const must0 = new Set((ap.must || []).filter(id => enViaje(id) && !['restaurante', 'paseo', 'tienda'].includes(BY_ID[id].cat)));   // v58.50: una tienda guardada como imprescindible con una versión anterior ya no cuenta
  const excl0 = new Set((ap.exclude || []).filter(id => enViaje(id) && EXCL_CATS.includes(BY_ID[id].cat) && !must0.has(id)));
  const saved = cleanHours(ap.hours), cap = capShown();
  WZ = { step: 1, sub: null, city: S.trip.city, must: must0, excl: excl0,
    exc: new Set((ap.excursions || []).filter(id => enViaje(id) && BY_ID[id].cat === 'excursion')),
    free: !!ap.freeFirst, outside: !!(ap.freeFirst && ap.outsideFree), strict: !!ap.strict,
    walks: typeof ap.walks === 'boolean' ? ap.walks : null, walkN: 1, per: null, perBase: '',   // walks (v58.72): null = según los intereses (wzPasea); true o false = lo que se eligió a mano
    capTotal: cap === '' ? null : cap,   // el total del grupo, como se guarda; en pantalla se ve y se carga por persona
    saved, gen: horarioInicial(saved, prof().pace), days: {}, abre: new Set(), movOpen: false, advOpen: false, top: 0, backTab: null, pausa: null };
  wzDays();
}
/* ----- v58.70: el asistente espera mientras se mira otra sección ----- */
const wzTramos = () => JSON.stringify(S.trip.legs.map(l => [l.id, l.city, l.start, l.end]));
const wzGustos = () => JSON.stringify([S.prefs, S.cityPrefs]);
const wzTopes = () => JSON.stringify(Object.fromEntries(Object.values(WZ.days).map(d => [d.ref, [(S.starts || {})[d.ref], (S.limits || {})[d.ref]]])));
const wzPausado = () => !!WZ.pausa && !noTrip() && WZ.pausa.viaje === activeTripId();
function wzPausar() {
  const s = WZ.sub, b = wzOpen() ? $('#modal .wzbody') : null;
  if (b && s && s.name === 'tr') { const p = pairByKey(s.keys[0]); if (p) WZ.sub = { ...s, borr: trRead('tr', p, null) }; }   // las horas del traslado viven en los campos hasta «Guardar»
  if (b && s && s.name === 'hotel' && $('#hq')) WZ.sub = { ...s, q: $('#hq').value };
  if (b && !s && WZ.step === 1) pfCapture();
  WZ.pausa = { viaje: activeTripId(), top: b ? b.scrollTop : WZ.top || 0, pf: WZ.step === 1 ? PF : null, tramos: wzTramos(), gustos: wzGustos(), paseo: wzGustoPaseo(), topes: wzTopes(), gente: S.budget.people, cur: getDisplayCur(), cal: UI.resumeWz === 'cal' && !b ? CAL : null,
    ciudad: UI.resumeWz === 'map' && S.trip.city !== WZ.city ? [S.trip.city, WZ.city] : null };   // se había pasado a otra ciudad para señalar su alojamiento
  PF = null; cancelHotelSearch();
}
// Se vuelve al mismo lugar, con el viaje como está ahora: lo que cambió mientras tanto (visitas, fechas, ciudades, horarios, preferencias, viajeros, moneda) se ve; lo demás queda como se dejó
function wzSeguir() {
  const p = WZ.pausa, enSub = !!WZ.sub, otros = p.tramos !== wzTramos(), cur = getDisplayCur(); WZ.pausa = null; UI.resumeWz = null;
  cancelHotelSearch(); UI.hotelEditing = false; UI.pickHotel = false; UI.walkFrom = null; renderBanner();
  if (p.cur !== cur && WZ.capTotal > 0) WZ.capTotal = +convert(WZ.capTotal, p.cur, cur).toFixed(2);
  if (p.gente !== S.budget.people && WZ.capTotal > 0) WZ.capTotal = +(WZ.capTotal * S.budget.people / p.gente).toFixed(2);   // lo que se eligió es por persona (igual que rescaleCap con el guardado)
  const cs = tripCities(), sirve = id => !!BY_ID[id] && cs.includes(BY_ID[id].city);
  podar(WZ, sirve); if (WZ.sub && WZ.sub.set) WZ.sub.set = new Set([...WZ.sub.set].filter(sirve));
  if (otros || p.cur !== cur) WZ.sub = null;   // la subpantalla abierta hablaba de una ciudad o una moneda que pudo cambiar
  if (p.ciudad && S.trip.city === p.ciudad[0] && cs.includes(p.ciudad[1]) && switchCity(p.ciudad[1])) { UI.view = 'all'; save(); goToCity(); refresh(); }   // (igual que al terminar de señalar: resumeWizard)
  WZ.city = S.trip.city;
  if (p.cal && !otros) { UI.resumeWz = 'cal'; WZ.backTab = UI.tab; CAL = p.cal; renderCalendar(); focusTitle('.caltitle'); return; }
  const antes = JSON.parse(p.topes);
  WZ.saved = cleanHours((S.autoPrefs || {}).hours);
  for (const d of Object.values(WZ.days)) {   // «Desde las…» o «Hasta las…» quitados en «Mi viaje»: vale lo de allá
    const st = (S.starts || {})[d.ref], li = (S.limits || {})[d.ref], [st0, li0] = antes[d.ref] || [];
    if ((st ?? null) === (st0 ?? null) && (li ?? null) === (li0 ?? null)) continue;
    Object.assign(d, dayHours({ saved: WZ.saved, ref: d.ref, start: Number.isInteger(st) ? st : null, limit: Number.isInteger(li) ? li : null, gen: WZ.gen }));
  }
  if (!otros && p.paseo !== wzGustoPaseo()) WZ.walks = null;   // v58.72: se cambió en Perfil el interés por los paseos
  wzDays();   // (un día al que se le sumaron o quitaron visitas propone de nuevo completar o replanificar)
  const s = WZ.sub;
  if (s && s.name === 'tr') { const keys = s.keys.filter(k => pairByKey(k) && !recOf(k)); WZ.sub = keys.length ? { ...s, keys, borr: keys[0] === s.keys[0] ? s.borr : null } : null; }   // pudo cargarse desde «Destinos»
  if (WZ.step === 1) { if (p.pf && p.gustos === wzGustos() && p.pf.cities.join() === cs.join()) PF = p.pf; else wzPrefsInit(); }   // si se guardaron otras preferencias en Perfil, valen esas
  if (WZ.step === 3) wzPerDefaults();
  if (!enSub) WZ.top = p.top;   // (con una subpantalla abierta, p.top es la altura de ella; la del paso sigue en WZ.top)
  wzRender();
  if (!enSub || WZ.sub) { const b = $('#modal .wzbody'); if (b) b.scrollTop = p.top; }   // otra vez, ya con todo dibujado: hay textos que se completan al final y cambian el alto
}
// Los máximos por día salen de los intereses del paso 1. Si se cambiaron los intereses, vuelven a calcularse; si no, vale lo que se ajustó a mano.
function wzPerDefaults() {
  const base = perDayFrom(prof().interests), sig = JSON.stringify(base);
  if (WZ.per && WZ.perBase === sig) return;
  WZ.perBase = sig;
  WZ.per = Object.fromEntries(LIM_CATS.map(c => [c, base[c]]));
  WZ.walkN = Math.max(1, base.paseo || 0);
}
// Los días del asistente, armados desde el viaje como está ahora. Lo que la persona ya tocó en un día (si se planifica, su horario, completar o replanificar)
// se conserva por la clave del día (tramo:día): sigue en su lugar después de cambiar las fechas o de cargar un traslado.
function wzDays() {
  const J0 = journeys(), prevBy = {};
  Object.values(WZ.days || {}).forEach(d => { prevBy[d.ref] = d; });
  const cnt = (k, f = () => true) => new Set(S.assign.filter(a => a.day === k && f(a)).map(a => rootOf(BY_ID[a.id] || { id: a.id }).id)).size;
  const counts = J0.map(j => cnt(j.k)), anyFree = counts.some(n => !n), skipK = skippedDays(), q15 = m => fmt(ceil15(m));
  const days = {};
  J0.forEach((j, i) => {
    const ref = j.legId + ':' + j.off, old = prevBy[ref], n = counts[i], mine = cnt(j.k, a => !a.auto), skipped = skipK.has(j.k);
    const tw = windowOf(j.k);   // traslado: el día de llegada se arma desde un rato después; el de salida, hasta un rato antes (el margen de su medio)
    const P = PLANS[j.k], prev = j.k > 0 && J0[j.k - 1].date === j.date ? PLANS[j.k - 1] : null;
    let fillFrom = P && P.order.length ? q15(P.sim.end - (P.sim.back ? P.sim.back.min : 0)) : '13:00';   // un día que se completa: desde que terminás lo tuyo
    if (tw.from > hm(fillFrom)) fillFrom = q15(tw.from);
    const h = old ? { own: old.own, from: old.from, hard: old.hard, until: old.until, ...(old.rf ? { rf: true } : {}), ...(old.ru ? { ru: true } : {}) }
      : dayHours({ saved: WZ.saved, ref, start: startOf(j.k), limit: limitOf(j.k), gen: WZ.gen });
    const same = !!old && old.n === n && old.mine === mine;   // el día sigue con las mismas visitas: vale lo elegido (completar o replanificar, y desde cuándo)
    days[j.k] = { k: j.k, ref, city: j.city, n, mine, skipped, tw,
      prevEnd: prev && prev.order.length ? prev.sim.end : null,   // día de cambio de ciudad: cuándo terminás la primera
      // los días que ya tienen lugares tuyos arrancan sin marcar (quedan como están); si todos tienen, se marcan todos
      on: skipped ? false : old ? old.on : anyFree ? !n : true,
      // un día con lugares tuyos se completa (desde que terminás lo tuyo); uno que armó el automático se rehace
      mode: same ? old.mode : mine ? 'fill' : 'redo', fillFrom, fillAt: same && old.fillAt !== old.fillFrom ? old.fillAt : fillFrom, ...h };
  });
  WZ.days = days;
  wzRitmo();
}
// v58.72: la hora de terminar que nadie tocó (ru) es la recomendada para el ritmo elegido, en el horario general y en el propio de un día. Se llama al abrir el
// asistente, al salir del paso 1 (ahí se elige el ritmo) y cuando cambia algo del día (un traslado, sus visitas).
const wzTopeRec = d => (d === WZ.gen ? topeAlTocar(d.from, Infinity, finRecomendado(prof().pace))
  : topeAlTocar(Math.max(hm(wzFromOf(d)), (d.tw && d.tw.from) || 0), d.tw ? d.tw.until : Infinity, finRecomendado(prof().pace)));
function wzRitmo() { for (const h of [WZ.gen, ...Object.values(WZ.days).filter(d => d.own)]) if (h.ru) h.until = wzTopeRec(h); }
const wzFill = d => d.n > 0 && d.mode === 'fill';
const wzSlot = d => (d.own ? d : WZ.gen);   // el horario que vale para un día: el propio o el general
// Desde qué hora se arma un día (texto «HH:MM»). d: lo elegido (el día o su borrador) · base: el día (visitas, traslado, cambio de ciudad).
// Un día que se completa arranca en «Sumar visitas desde las»; los demás, en su «Empezar a las», nunca antes de que termine la otra ciudad ni de la llegada.
const wzEff = (d, base = d) => dayDefault({ base: wzSlot(d).from, prevEnd: d.own ? null : base.prevEnd, twFrom: (base.tw && base.tw.from) || 0 });
const wzFromOf = (d, base = d) => (base.n > 0 && d.mode === 'fill' ? d.fillAt : wzEff(d, base).text);
const wMode = k => (S.assign.some(a => a.day === k) && WZ.days && WZ.days[k] ? WZ.days[k].mode : 'redo');
const wFrom = k => { const d = WZ.days && WZ.days[k]; return d ? wzFromOf(d) : fmt(START_DEFAULT); };
// ¿Le falta algo al horario de un día? Devuelve el aviso, o '' si está bien
const WZ_ERR = {
  early: fill => `«${fill ? 'Sumar visitas desde las' : 'Empezar a las'}» tiene que ser a partir de las ${fmt(START_MIN)}`,   // nadie arranca a las 5 de la mañana
  nohour: () => 'elegí la hora de «Terminar antes de las» o quitale el límite',
  short: (fill, forced, from) => `«Terminar antes de las» tiene que ser al menos 1 h 30 min después de «${fill ? 'Sumar visitas desde las' : 'Empezar a las'}»${forced ? ` (ese día arranca a las ${from})` : ''}`,
  tarde: () => 'ese día llegás muy tarde: desmarcalo o quitá el límite',   // se llega tan tarde que ninguna hora deja 1 h 30 min
};
function wzDayError(d, base = d) {
  const fill = base.n > 0 && d.mode === 'fill', h = wzSlot(d), from = wzFromOf(d, base);
  const e = slotError({ from, hard: h.hard, until: h.until, floor: (base.tw && base.tw.from) || 0 });
  // v58.72: la hora de terminar general no traba un día que arranca tarde porque se llega de otra ciudad o porque se completa. El día dice «Sin tiempo» si no
  // alcanza (wdSinTiempo) y el resto se arma. Desde que esa hora viene puesta, trabar obligaba a resolver algo que la persona no eligió.
  if (e === 'short' && !d.own && (fill || wzEff(d, base).forced)) return '';
  return !e ? '' : e === 'short' && ((base.tw && base.tw.from) || 0) + 90 > 1439 ? WZ_ERR.tarde() : WZ_ERR[e](fill, !fill && wzEff(d, base).forced, from);
}
const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ----- el marco: encabezado, avance, cuerpo que se desliza y botón fijo ----- */
// v58.71: el avance, en tres tramos con nombre. Para el lector de pantalla sigue siendo una sola barra: «1 de 3: Preferencias».
const WZ_TRAMOS = ['Preferencias', 'Horarios', 'Visitas'];
const wzAvance = n => `<div class="wzprog"><div class="wzbar" role="progressbar" aria-label="Avance" aria-valuemin="1" aria-valuemax="3" aria-valuenow="${n}" aria-valuetext="${n} de 3: ${WZ_TRAMOS[n - 1]}">${WZ_TRAMOS.map((x, i) => `<span class="wzseg${i < n ? ' ya' : ''}${i === n - 1 ? ' act' : ''}"><i></i><b>${x}</b></span>`).join('')}</div></div>`;
function wzRender(keep) {
  const m = $('#modal'), b0 = keep ? m.querySelector('.wzbody') : null, top = b0 ? b0.scrollTop : 0, s = WZ.sub;
  const a = keep ? document.activeElement : null;   // al redibujar la misma pantalla se conserva dónde estaba el foco (teclado y lectores de pantalla)
  const foco = !a || !m.contains(a) ? '' : a.id ? '#' + a.id
    : a.classList.contains('pftab') ? '.pftab.on' : a.type === 'radio' && a.name ? `input[name="${a.name}"][value="${a.value}"]` : '';
  const v = s ? WZ_SUBS[s.name](s) : WZ_STEPS[WZ.step]();
  openModal(`<div class="wz" data-step="${WZ.step}"${s ? ` data-sub="${s.name}"` : ''}>
    <header class="wzhead"><button type="button" class="wzback" onclick="App.wzBack()" aria-label="Volver">${ic('arrow-left', 22)}</button>
      <h2 class="wztitle"><span>Planificación inteligente</span></h2>
      <button type="button" class="wzx" onclick="App.close()" aria-label="Cerrar">${ic('x', 22)}</button></header>
    ${wzAvance(WZ.step)}
    <div class="wzbody">${v.body}</div>
    <footer class="wzfoot">${v.foot}</footer></div>`, 'wzfull');
  const b = m.querySelector('.wzbody'); if (b) b.scrollTop = keep ? top : (s ? 0 : WZ.top || 0);
  if (!s) WZ.top = 0;
  if (v.after) v.after();
  if (!keep) { WZ.t0 = Date.now(); focusTitle('.wzh1'); }
  else if (foco) { const f = m.querySelector(foco); if (f) f.focus({ preventScroll: true }); }
}
function wzStep(n) {
  if (n === 1) wzPrefsInit(); else PF = null;
  WZ.step = n; WZ.sub = null; WZ.top = 0;
  wzRender();
}
const wzNextBtn = '<button type="button" class="btn block" id="wznext" onclick="App.wzNext()">Continuar ' + ic('arrow-right', 18) + '</button>';
const wzSaveBtn = (txt, off) => `<button type="button" class="btn block" id="wzsave" onclick="App.wzSave()" ${off ? 'disabled' : ''}>${txt}</button>`;
const wzRow = (id, icon, title, val, call, abajo) => `<button type="button" class="wzrow" id="${id}" onclick="${call}"><i class="wzic">${ic(icon, 22)}</i><span class="wzrowt"><b>${title}</b>${abajo ? ` <small>${val}</small>` : ''}</span>${abajo ? '' : ` <em>${val}</em>`}${ic('chevron-right', 20)}</button>`;
const wzSwitch = (id, on, call, off) => `<input type="checkbox" role="switch" class="wzsw" id="${id}" ${on ? 'checked' : ''} ${off ? 'disabled' : ''} onchange="${call}">`;
const wzStepper = (f, v, min, max) => `<span class="wzstepper" data-f="${f}" data-min="${min}" data-max="${max}"><button type="button" data-d="-1" onclick="App.wzStepN('${f}',-1)" aria-label="Menos" ${v <= min ? 'disabled' : ''}>${ic('minus', 18)}</button><output id="w_${f}" aria-live="polite">${v}</output><button type="button" data-d="1" onclick="App.wzStepN('${f}',1)" aria-label="Más" ${v >= max ? 'disabled' : ''}>${ic('plus', 18)}</button></span>`;

/* ----- paso 1 · Tu estilo de viaje: las mismas preferencias de Perfil (con varias ciudades, las pestañas «Todas / ciudad») ----- */
function wzPrefsInit() {
  const cities = tripCities();
  PF = { mode: 'wz', tab: S.cityPrefs[S.trip.city] ? S.trip.city : 'all', cities, dirty: false, drafts: { all: clonePrefs(S.prefs) } };
  for (const c of cities) PF.drafts[c] = S.cityPrefs[c] ? clonePrefs(S.cityPrefs[c]) : null;
}
function wzStep1() {
  const P = PF, tab = P.tab, isCity = tab !== 'all', showTabs = P.cities.length > 1 || isCity;
  const cur = isCity ? (P.drafts[tab] || P.drafts.all) : P.drafts.all;
  return { body: `<h3 class="wzh1" tabindex="-1">Tu estilo de viaje</h3>
    ${showTabs ? prefsTabsHtml(P) : ''}
    <div id="pfform" onchange="App.pfDirty()" oninput="App.pfDirty()">
      <h4 class="wzh3">¿Qué te interesa?</h4><p class="wzhint">0 = Nada · 5 = Muchísimo</p>
      ${INTEREST_CATS.map(c => `<div class="wzint" data-c="${c}"><span class="wzintl"><i class="wzic">${INTEREST_ICON[c]}</i><b>${INTEREST_LABEL[c]}</b></span>${seg6('int_' + c, cur.interests[c])}</div>`).join('')}
      <h4 class="wzh3">Ritmo de viaje</h4>
      ${tiles('pf_pace', PACE_TXT, cur.pace)}
      <div class="wzcard wzwalk"><h4 class="wzcardh"><span>¿Cuánto preferís caminar por día?</span></h4>
        ${fitValHtml(cur.fitness)}
        <input type="range" id="pf_fit" min="1" max="10" step="1" value="${cur.fitness}" oninput="App.fitInput()" aria-label="Cuánto preferís caminar por día">
        <div class="wzhint" id="pf_fitl" data-short="1"></div></div>
      <details class="wzmov" ${WZ.movOpen ? 'open' : ''} ontoggle="App.wzMov(this.open)"><summary><b>Movilidad</b> <em id="wzmovv">${wzMovTxt(cur.priority, moveMode(cur))}</em> ${ic('chevron-down', 20)}</summary>
        ${Object.keys(PRIO_TXT).map(k => `<label class="wzopt"><input type="radio" name="pf_prio" value="${k}" ${cur.priority === k ? 'checked' : ''} onchange="App.fitInput()"> <span><b>${PRIO_TXT[k]}</b> <small>${PRIO_AYUDA[k]}</small></span></label>`).join('')}
        <div class="movebox" id="pf_movebox" role="radiogroup" aria-labelledby="pf_movelbl" data-auto="${MOVE_TXT[cur.move] ? '' : '1'}"><h5 class="wzmvh" id="pf_movelbl">¿Cómo te vas a mover?</h5>
          ${Object.keys(MOVE_TXT).map(k => `<label class="wzopt"><input type="radio" name="pf_move" value="${k}" ${moveMode(cur) === k ? 'checked' : ''} onchange="App.moveInput()" onclick="App.moveInput()"> <span><b>${MOVE_TXT[k]}</b> <small>${MOVE_HINT[k]}</small></span></label>`).join('')}
          <p class="wzhint">Vale para los tramos que no caminás. El precio del taxi es una estimación y los gastos del auto no entran en el presupuesto.</p></div></details>
    </div>`, foot: wzNextBtn, after: fitInput };
}
// «Continuar» del paso 1: las preferencias quedan guardadas (son las de Perfil) y siguen valiendo aunque se cierre el asistente
function wzSavePrefs() {
  pfCapture();
  const P = PF; if (!P) return true;
  const antes = prof().interests, paseaba = wzGustoPaseo();
  S.prefs = P.drafts.all; S.prefsDone = true;
  for (const c of P.cities) { if (P.drafts[c]) S.cityPrefs[c] = P.drafts[c]; else delete S.cityPrefs[c]; }
  // El paso 1 se recorre en cada armado: los filtros del mapa siguen a un interés solo cuando pasa a 0 o deja de estar en 0.
  // Si no cambió, queda lo que la persona eligió ver en el mapa (antes el asistente no pasaba por las preferencias y no lo tocaba).
  const ahora = prof().interests;
  for (const c of ['monumento', 'museo', 'parque']) if ((antes[c] > 0) !== (ahora[c] > 0)) S.filters[c] = ahora[c] > 0;
  if (wzGustoPaseo() !== paseaba) WZ.walks = null;   // v58.72: cambió el interés por los paseos: vale lo que dice ahora
  if (!save()) return false;
  wzRefresh();
  return true;
}

/* ----- paso 2 · Días y horarios ----- */
// v58.71: «Empezar a las» y «Terminar antes de las», los dos siempre a la vista. Los comparten el horario general (pre 'wg') y el de un día ('wd', con k).
// Sin límite, el campo dice «Sin límite»; al tocarlo queda puesta una hora de la que partir (la recomendada: topeAlTocar) y aparece «Quitar límite».
// v58.72: la general viene puesta (19:30, o 20:30 en Intenso) y dice que es lo recomendado hasta que se la cambia (ru).
// (Hasta la v58.70 había que pasar de «Según mi ritmo» a «Hora máxima» para ver la hora.)
const wzSfx = k => (k == null ? '' : '_' + k);
const wzConTope = h => h.hard && h.until != null;
const wzTopeTxt = (pre, h, k) => (wzConTope(h)
  ? `${h.ru ? 'Recomendado. ' : ''}${pre === 'wg' ? `Vale para los días sin horario propio. ${h.ru && prof().pace === 'tranquilo' ? 'Puede terminar antes, según tu ritmo. ' : ''}` : ''}<button type="button" class="link wzsinlim" id="${pre}_sinlim${wzSfx(k)}" onclick="App.wzSinTope('${pre}'${k == null ? '' : ', ' + k})">Quitar límite</button>`
  : pre === 'wg' ? 'Cada día termina según tu ritmo de viaje.' : '');
const wzHoursHtml = (pre, h, sinDesde, k) => { const x = wzSfx(k), a = k == null ? '' : ', ' + k; return `${sinDesde ? '' : `<label class="wzline"><span>Empezar a las</span><span class="trbox"><input type="time" id="${pre}_from${x}" step="900" value="${fmt(h.from)}" onchange="App.wzTime('${pre}','from',this${a})"></span></label>`}
  <label class="wzline" onmousedown="App.wzTope(event,'${pre}'${a})"><span>Terminar antes de las</span><span class="trbox${wzConTope(h) ? '' : ' vacio'}"><input type="time" id="${pre}_until${x}" step="900" value="${wzConTope(h) ? fmt(h.until) : ''}" aria-describedby="${pre}_lim${x}" onchange="App.wzTime('${pre}','until',this${a})"><em class="trph" aria-hidden="true">Sin límite</em></span></label>
  <p class="wzhint wzlim" id="${pre}_lim${x}" tabindex="-1">${wzTopeTxt(pre, h, k)}</p>`; };
// Ese día no deja tiempo para armar nada: el traslado sale muy temprano, se llega pasada la medianoche o, desde que arranca, no queda ni una hora y cuarto hasta
// la hora de terminar. Es la misma cuenta del armado (blockedDay, en autoplan.js), también sin límite: ahí vale hasta dónde llega una tarde con ese ritmo
// (finSinLimite). v58.72: hasta la v58.71 la fila decía «Desde las 18:30» y el día podía quedar vacío sin aviso.
const wdHasta = d => { const h = wzSlot(d); return finDelDia(wzConTope(h) ? h.until : null, d.tw ? d.tw.until : Infinity); };
const wdSinTiempo = d => (!!d.tw && d.tw.from >= 1440) || sinTiempo(hm(wzFromOf(d)), wdHasta(d) ?? (wzFill(d) ? Infinity : finSinLimite(prof().pace)), wzFill(d));
// Nota de un día que tiene un traslado entre ciudades
function wdTrf(j) {
  const t = j.tw || {}, out = [], corto = !!t.out && sinTiempo(hm(wzFromOf(j)), t.until, wzFill(j));   // corto: lo que deja la salida no alcanza (con dos traslados el mismo día, se dice una vez)
  // v58.72: no es el traslado de salida: desde que arranca no queda tiempo hasta la hora de terminar. Se dice cómo sumar algo esa noche
  const nada = !corto && !(t.from >= 1440) && j.on && !wzFill(j) && !wzDayError(j) && wdSinTiempo(j), h = wzSlot(j);
  const como = j.own ? ', según tu ritmo. Para sumar algo, elegí «Terminar antes de las»' : wzConTope(h) ? ` antes de las ${fmt(h.until)}. Para sumar algo, dale un horario propio` : ', según tu ritmo. Para sumar algo, dale un horario propio y elegí hasta qué hora';
  if (t.in) out.push(`${ic(kindOf(t.in.t.type)[2], 14)} Llegás a las ${fmt(t.in.arrM)}${corto ? '' : t.from >= 1440 ? ': no queda tiempo para armar este día' : nada ? `: no queda tiempo para armar${como.replace('.', ` (se arma desde las ${wzFromOf(j)}).`)}` : `: se puede armar desde las ${fmt(t.from)}`}.`);   // v58.64: «se puede armar desde»: la hora de inicio de la fila puede ser más tarde
  else if (nada) out.push(`${ic('clock', 14)} Arranca a las ${wzFromOf(j)}: no queda tiempo para armar${como}.`);
  if (t.out) {
    const [id, nombre, icono] = kindOf(t.out.t.type), sale = `${ic(icono, 14)} ${id === 'otro' ? 'Traslado' : nombre} a las ${fmt(t.out.depM)}: `;
    out.push(sale + (corto ? 'no queda tiempo para armar este día.' : `se arma hasta las ${fmt(t.until)}.`));
  }
  if (j.skipped) out.push(`${ic('triangle-alert', 14)} Traslado omitido: este día no se arma solo. Cargalo desde «Destinos» para poder planificarlo.`);
  return out.length ? `<div class="wtrf">${out.join(' ')}</div>` : '';
}
// Cómo se lee el horario de un día en la lista: «Desde las 09:30» o, si termina a una hora (el límite elegido o el traslado de salida), «09:30 – 15:00».
// En verde y negrita si no es el horario general: el suyo propio, o el de un día que se completa (v58.71: el que impone un traslado, no; lo explica su nota).
// Un horario propio que no cierra no se escribe: se pide revisarlo, y al abrir el día está el motivo.
function wzTimeHtml(d) {
  if (!d.on) return `<span class="wdtime off">${d.n ? 'Queda como está' : 'No se planifica'}</span>`;
  if (wzDayError(d)) return '<span class="wdtime mal">Revisá el horario</span>';
  if (wdSinTiempo(d)) return '<span class="wdtime off">Sin tiempo</span>';
  const fin = wdHasta(d);
  return `<span class="wdtime${d.own || wzFill(d) ? ' own' : ''}">${slotLabel({ from: wzFromOf(d), hard: fin != null, until: fin })}</span>`;
}
// Un día que se completa no usa el «Empezar a las» del general (arranca en «Sumar visitas desde las»): de ahí solo toma hasta cuándo
const wzGenTxt = fill => { const g = WZ.gen, t = wzConTope(g); return fill ? (t ? `Hasta las ${fmt(g.until)}` : 'Sin límite de hora') : t ? `${fmt(g.from)} – ${fmt(g.until)}` : `Desde las ${fmt(g.from)}`; };
// v58.71: un día se abre en la misma lista (antes, en otra pantalla con «Guardar día»). Lo que se toca vale en el momento; puede haber varios abiertos (WZ.abre).
function wzDayPanel(d) {
  const k = d.k, fill = wzFill(d), b = (m, on, txt) => `<button type="button" data-m="${m}" class="${on ? 'on' : ''}" aria-pressed="${on ? 'true' : 'false'}" onclick="App.wzDayF(${k},'mode','${m}')">${txt}</button>`;
  if (!d.on) return `<p class="wzhint">${d.n ? 'El día queda como está y esas visitas no se repiten en otros días.' : 'El día queda libre.'}</p>`;
  return `${!d.n ? '' : `<div class="mini-seg wmode" role="group" aria-label="Qué hacer con lo que ya tiene el día">${b('fill', fill, 'Completar')}${b('redo', !fill, 'Replanificar')}</div>
    ${fill ? `<label class="wzline"><span>Sumar visitas desde las</span><span class="trbox"><input type="time" id="wd_fill_${k}" step="900" value="${d.fillAt}" onchange="App.wzTime('wd','fill',this,${k})"></span></label><p class="wzhint">Se mantienen tus visitas y se suman otras.</p>`
      : '<p class="wzhint">Se reemplaza lo planificado (las entradas compradas se mantienen).</p>'}`}
    <label class="wdgen"><input type="checkbox" id="wd_gen_${k}" ${d.own ? '' : 'checked'} onchange="App.wzDayF(${k},'gen',this.checked)"><span><b>Usar horario general</b><small>${wzGenTxt(fill)}</small></span></label>
    ${d.own ? `<div class="wdown">${wzHoursHtml('wd', d, fill, k)}</div>` : ''}
    <p class="wderr" id="wd_err_${k}" role="alert">${wzErrTxt(wzDayError(d))}</p>`;
}
const wzErrTxt = e => (e ? `${ic('triangle-alert', 14)} ${esc(mayus(e))}.` : '');
const wzAbierto = d => !d.skipped && WZ.abre.has(d.ref);
function wzDayHtml(d) {
  const v = `${d.n} visita${d.n > 1 ? 's' : ''}`, ab = wzAbierto(d);
  // debajo del nombre, un renglón solo cuando el día ya tiene algo cargado
  const sub = !d.n ? '' : !d.mine ? `${v} sugerida${d.n > 1 ? 's' : ''}` : d.mine === d.n ? `${v} seleccionada${d.n > 1 ? 's' : ''}` : v;
  const fila = `<span class="wdtop"><span class="wdname"><b>${wzDayName(d.k)}</b>${sub ? `<small>${sub}</small>` : ''}</span>${wzTimeHtml(d)}${d.skipped ? '<i class="wdfijo"></i>' : ic('chevron-down', 20)}</span>`;
  return `<div class="wday${d.on ? ' on' : ''}${d.n ? ' has' : ''}${ab ? ' ab' : ''}" data-k="${d.k}"><div class="wdline">
      <label class="wdchk"><input type="checkbox" class="w_day" value="${d.k}" ${d.on ? 'checked' : ''} ${d.skipped ? 'disabled' : ''} onchange="App.wzDayOn(${d.k},this.checked)" aria-label="Planificar ${esc(wzDiaTxt(d.k))}"></label>
      ${d.skipped ? `<div class="wdrow">${fila}</div>` : `<button type="button" class="wdrow" id="wd_row_${d.k}" aria-expanded="${ab ? 'true' : 'false'}"${ab ? ` aria-controls="wdx_${d.k}"` : ''} onclick="App.wzDayAb(${d.k})">${fila}</button>`}</div>
    <div class="wdnote">${wdTrf(d)}</div>${ab ? `<div class="wdx" id="wdx_${d.k}" role="group" aria-label="${esc(wzDiaTxt(d.k))}">${wzDayPanel(d)}</div>` : ''}</div>`;
}
// Con varias ciudades, los días van agrupados por ciudad (el del cambio está en las dos)
function wzDaysHtml() {
  const ds = Object.values(WZ.days), caja = l => `<div class="wdays">${l.map(wzDayHtml).join('')}</div>`;
  if (!isMulti()) return caja(ds);
  return S.trip.legs.map(l => [l, ds.filter(d => d.ref.slice(0, d.ref.lastIndexOf(':')) === l.id)]).filter(x => x[1].length)
    .map(([l, suyos]) => `<h5 class="wzciu"><b>${esc(cityName(l.city))}</b> <small>${fmtRange(l)}</small></h5>${caja(suyos)}`).join('');
}
// Aviso debajo de los días: qué se arma, qué queda como está y qué se reemplaza. De paso, deja al día la cuenta, los botones de abajo y «Todo listo para planificar».
function wzDayNote() {
  const ds = Object.values(WZ.days), on = ds.filter(d => d.on).map(d => d.k), off = ds.filter(d => !d.on).map(d => d.k);
  const has = k => WZ.days[k].n > 0;
  const redo = on.filter(k => has(k) && wMode(k) === 'redo'), fill = on.filter(k => has(k) && wMode(k) === 'fill'), keepWith = off.filter(has);
  const list = ks => esc(listTxt(ks.map(wzDiaTxt)));
  const el = $('#wdaynote');
  if (el) el.innerHTML = !on.length ? ic('triangle-alert') + ' Seleccioná al menos un día para planificar.'
    : [keepWith.length ? `${list(keepWith)} queda${keepWith.length > 1 ? 'n' : ''} como está${keepWith.length > 1 ? 'n' : ''} y esas visitas no se repiten.` : '',
       ...fill.map(k => `${list([k])}: se mantienen tus visitas${wdSinTiempo(WZ.days[k]) ? '; no queda tiempo para sumar otras' : ` y se suman otras desde las ${wFrom(k)}`}.`),
       redo.length ? `${ic('triangle-alert')} ${list(redo)}: se reemplaza lo planificado (las entradas compradas se mantienen).` : ''].filter(Boolean).join(' ');
  const n = $('#wzcuenta'); if (n) n.textContent = `${on.length} de ${ds.length}`;
  const nx = $('#wznext'); if (nx && WZ.step === 2 && !WZ.sub) nx.disabled = !on.length;
  const go = $('#wgo'); if (go) { go.disabled = !on.length; go.textContent = 'Crear mi itinerario'; }
  const li = $('#wzlisto'); if (li) { li.innerHTML = wzListoHtml(); li.classList.toggle('no', !on.length); }
}
// Vuelve a dibujar la lista de días. Un campo de hora abierto no se puede redibujar (en el teléfono se cierra su selector): por eso al cambiar una hora se toca
// solo lo que cambió (wzDayTouch) y el día entero se dibuja de nuevo solo con un toque en una casilla o en un botón (wzDayDraw). El foco queda donde estaba.
function wzConFoco(box, dibujar) {
  const a = document.activeElement, dia = a && box && box.contains(a) ? a.closest('.wday') : null, k = dia && dia.dataset.k;
  const sel = !dia ? '' : a.id ? '#' + a.id : a.classList.contains('w_day') ? `.wday[data-k="${k}"] .w_day` : a.dataset.m ? `.wday[data-k="${k}"] [data-m="${a.dataset.m}"]` : '';
  dibujar();
  const f = sel && document.querySelector('#wzdays ' + sel); if (f) f.focus({ preventScroll: true });
}
function wzPaintDays() { const box = $('#wzdays'); if (box) wzConFoco(box, () => { box.innerHTML = wzDaysHtml(); }); wzDayNote(); }
const wzDayEl = k => document.querySelector(`#wzdays .wday[data-k="${k}"]`);
function wzDayDraw(k) { const w = wzDayEl(k), d = WZ.days[k]; if (w && d) wzConFoco(w, () => { w.outerHTML = wzDayHtml(d); }); wzDayNote(); }
function wzDayTouch(k) {
  const w = wzDayEl(k), d = WZ.days[k]; if (!w || !d) return;
  w.querySelector('.wdtime').outerHTML = wzTimeHtml(d);
  w.querySelector('.wdnote').innerHTML = wdTrf(d);
  const e = w.querySelector('.wderr'); if (e) trPut(e, wzErrTxt(wzDayError(d)), { fijo: true });
  wzDayNote();
}
// El campo «Terminar antes de las» después de un cambio: «Sin límite» encima si quedó vacío, y «Quitar límite» si tiene hora
function wzTopePinta(pre, h, k) {
  const i = $(`#${pre}_until${wzSfx(k)}`), n = $(`#${pre}_lim${wzSfx(k)}`), con = wzConTope(h);
  if (i) i.parentNode.classList.toggle('vacio', !con);
  if (n) n.innerHTML = wzTopeTxt(pre, h, k);
}
// El horario general no cierra (muy temprano, o sin 1 h 30 min entre una hora y la otra): se dice en su tarjeta
const wzGenError = () => { const g = WZ.gen, e = slotError({ from: fmt(g.from), hard: g.hard, until: g.until }); return e ? WZ_ERR[e](false, false, '') : ''; };
function wzGenPinta() { const e = $('#wg_err'); if (e) trPut(e, wzErrTxt(wzGenError()), { fijo: true }); wzPaintDays(); }
function wzHotelRow() {
  const legs = S.trip.legs, con = legs.filter(l => l.hotel);
  const val = !con.length ? 'Opcional' : legs.length === 1 ? esc(con[0].hotel.label) : `${con.length} de ${legs.length}`;
  return wzRow('wzhotel', 'bed-double', 'Alojamiento', val, "App.wzSub('hotel')");
}
function wzStep2() {
  return { body: `<h3 class="wzh1" tabindex="-1">Días y horarios</h3>
    <div class="wztrip"><i class="wzic">${ic('calendar-days', 20)}</i><span class="wztripl">${wzViajeTxt()}</span>
      <button type="button" class="link" id="wzdates" onclick="App.wzDates()">Cambiar fechas</button></div>
    <div class="wzcard wzgen" role="group" aria-labelledby="wg_h"><h4 class="wzcardh" id="wg_h"><span>Horario general</span></h4>${wzHoursHtml('wg', WZ.gen)}<p class="wderr" id="wg_err" role="alert">${wzErrTxt(wzGenError())}</p></div>
    <h4 class="wzh3 wzdh"><span>Días a planificar</span><small id="wzcuenta"></small></h4>
    <div id="wzdays">${wzDaysHtml()}</div>
    <p class="wzhint" id="wdaynote"></p>
    <div class="wzgroup">${wzHotelRow()}</div>`, foot: wzNextBtn, after: wzDayNote };
}
// Antes de pasar al paso 3, y otra vez al generar: hay días elegidos, los traslados que hacen falta están cargados (u omitidos) y los horarios cierran.
// Devuelve los días a armar, o null si queda algo por resolver: lo avisa o lo pregunta, y llama a `again` cuando se resolvió.
function wzChosen(again) {
  const chosen = new Set(Object.values(WZ.days).filter(d => d.on).map(d => d.k));
  if (!chosen.size) { toast('Seleccioná al menos un día para planificar'); return null; }
  // dos o más ciudades: si falta el traslado de alguna, se pide ahora (o se omite y ese día no se arma)
  const miss = isMulti() ? missingFor(chosen) : [];
  if (miss.length) { trAsk(miss, again); return null; }   // v58.63: cada uno en su pantalla (antes, un cartel)
  const skipNow = skippedDays(), left = [...chosen].filter(k => !skipNow.has(k));
  if (isMulti() && skipNow.size && left.length < chosen.size) {   // lo omitido se desmarca y se sigue con el resto
    Object.values(WZ.days).forEach(d => { if (skipNow.has(d.k)) { d.on = false; d.skipped = true; } });
    wzRepaint();
    if (!left.length) { toast('Los días elegidos son de un traslado omitido: cargá el traslado para armarlos'); return null; }
    toast('El día del cambio de un traslado omitido no se arma');
    return wzChosen(again);
  }
  const ks = [...chosen].sort((a, b) => a - b);
  if (ks.some(k => !WZ.days[k].own)) {   // el horario general, una sola vez (no un aviso por cada día que lo usa)
    const e = wzGenError();
    if (e) { const c = $('.wzgen'); if (c) c.scrollIntoView({ block: 'nearest' }); toast(`Horario general: ${e}`, 4200); return null; }
  }
  for (const k of ks) {
    const d = WZ.days[k], e = wzDayError(d); if (!e) continue;
    if (wzDayEl(k)) { WZ.abre.add(d.ref); wzDayDraw(k); wzDayEl(k).scrollIntoView({ block: 'nearest' }); }   // v58.71: el día queda abierto y a la vista, con lo que le falta
    toast(`${wzDiaTxt(k)}: ${e}`, 4200); return null;
  }
  return chosen;
}
// Después de cargar u omitir un traslado, o de desmarcar un día: se actualiza lo que está a la vista
function wzRepaint() { if (!wzOpen() || WZ.sub) return; if (WZ.step === 2) wzPaintDays(); else wzDayNote(); }
// El botón de abajo queda en el mismo lugar al cambiar de pantalla: un doble toque en «Continuar» (o en «Guardar…») no puede avanzar otro paso ni generar
const wzRebote = () => Date.now() - (WZ.t0 || 0) < 400;
function wzNext() {
  if (WZ.sub || THINK || wzRebote()) return;
  if (WZ.step === 1) { if (!wzSavePrefs()) return; wzPerDefaults(); wzRitmo(); wzStep(2); return; }
  if (WZ.step === 2) { if (!wzChosen(() => wzNext())) return; wzPerDefaults(); wzStep(3); }
}
function wzBack() {
  if (THINK) return;
  if (WZ.sub) { wzSubClose(); return; }
  if (WZ.step > 1) { wzStep(WZ.step - 1); return; }
  wzSalir();
}
// v58.70: en el celular la flecha es la única forma de salir del asistente, así que lo elegido queda esperando; en la computadora, como siempre
function wzSalir() {
  if (!isMobile()) { closeModal(); return; }
  wzPausar(); closeModal(); salirDeInicio('wiz');
}

/* ----- paso 3 · Últimos detalles (en el avance, «Visitas») ----- */
const wzNames = set => { const l = [...set].map(id => BY_ID[id]).filter(Boolean).map(it => esc(it.name)); return l.length > 2 ? `${l[0]} y ${l.length - 1} más` : l.join(' y '); };
const wzConPaseos = c => cityItems(c).some(i => i.cat === 'paseo');   // ¿hay paseos a pie cargados en esa ciudad?
const wzHasWalks = () => tripCities().some(wzConPaseos);
const wzExcByCity = () => tripCities().map(c => [c, cityItems(c).filter(i => i.cat === 'excursion')]).filter(x => x[1].length);
const wzCapTxt = () => (WZ.capTotal > 0 ? `${CUR_SYM[getDisplayCur()]} ${numTxt(capPerPerson(WZ.capTotal, S.budget.people))}` : 'Sin tope');
// v58.60 · Pueblos: en un pueblo el paseo principal entra siempre al armado (lib/pueblos.js); el paso 3 lo avisa debajo de «Paseos a pie»
// Los pueblos del viaje en los que este armado va a poner el paseo: se arma algún día suyo y la persona no lo puso en «Lugares a excluir»
// (revisión independiente del 28/12/2026: el aviso no puede decir «va siempre» de un pueblo que no se arma o de un paseo excluido)
const wzPueblos = () => tripCities().filter(c => { const w = paseoDePueblo(c); return w && BY_ID[w] && !WZ.excl.has(w) && Object.values(WZ.days || {}).some(d => d.on && d.city === c); });
const wzPuebloNote = () => { const l = wzPueblos().map(cityName); return l.length ? `<p class="wzhint" id="wzpueblo">${ic('footprints', 14)} En ${esc(listTxt(l))}, el paseo por el pueblo va siempre, aunque «Paseos a pie» esté apagado. Después lo podés sacar como cualquier visita.</p>` : ''; };
// v58.61 · Subidas: en las ciudades con subida obligatoria (Hallstatt, Zermatt, Grindelwald, Lauterbrunnen) el paso 3 avisa que va siempre.
// Como el de pueblos: solo de las ciudades que se arman y si la persona no excluyó su lugar principal
// v58.61 · Subidas: los lugares de las subidas que ya se usan en días que no se arman (por una visita o por una entrada para ese día). El armado
// no los propone para otro día: sería subir dos veces por la misma subida («juntos y en un solo viaje»).
// Solo cuentan los días del viaje: un lugar o una entrada que quedaron fuera del viaje (al acortarlo) no usan ninguna subida.
function subidasEnOtrosDias(chosen) {
  const queda = d => d != null && d >= 0 && !!jour(d) && !chosen.has(d);
  const gs = new Set([...S.assign.filter(a => queda(a.day)).map(a => a.id), ...S.tickets.filter(t => queda(dIdx(t.date, t.placeId))).map(t => t.placeId)]
    .map(id => grupoDe(rootOf(BY_ID[id] || { id }).id)).filter(Boolean));
  return [...gs].flatMap(g => lugaresDe(g)).filter(id => BY_ID[id]);
}
// Lo que el asistente necesita para hablar de las subidas obligatorias: las ciudades que se arman, lo que no entra y las fechas de cada una
const wzSubidaArgs = () => {
  const on = Object.values(WZ.days || {}).filter(d => d.on), cs = tripCities().filter(c => on.some(d => d.city === c));
  const fechas = Object.fromEntries(cs.map(c => [c, on.filter(d => d.city === c).map(d => iso(tripDate(d.k)))]));   // si la subida no funciona en ninguna de esas fechas, no «va siempre»
  // …ni si la subida ya está en un día que queda como está (no se suma otra vez)
  return [cs, new Set([...WZ.excl, ...subidasEnOtrosDias(new Set(on.map(d => d.k)))]), fechas];
};
const wzSubidaNote = () => {
  const t = notaDelAsistente(...wzSubidaArgs());
  return t ? `<p class="wzhint" id="wzsubida">${ic('cable-car', 14)} ${esc(t)}</p>` : '';
};
// v58.72 · «Paseos a pie» viene prendido según el interés puesto en el paso 1 (3 a 5, sí; 0 a 2, no), ciudad por ciudad (Franco, 31/12/2026). Se apaga, o se
// prende, con un toque y eso queda guardado con el viaje (S.autoPrefs.walks) hasta que se cambie ese interés en el paso 1.
// Prenderlo a mano donde ningún interés llega a 3 es pedirlos: van en todas las ciudades, menos en las que tienen un 0 (como hasta la v58.71).
// Solo cuentan las ciudades que tienen paseos: una que no los tiene no decide por las demás.
const wzGustoPaseo = () => tripCities().map(c => profileFor(S, c).interests.paseo).join();
const wzQuierePaseos = c => wzConPaseos(c) && profileFor(S, c).interests.paseo >= 3;
const wzPasea = c => (WZ.walks === false ? false : tripCities().some(wzQuierePaseos) ? wzQuierePaseos(c) : WZ.walks === true);
const wzPaseos = () => tripCities().some(c => wzConPaseos(c) && wzPasea(c));
const wzWalkBox = () => {
  if (!wzPaseos()) return '';
  const cs = tripCities().filter(wzConPaseos), con = cs.filter(wzPasea), todas = con.length === cs.length;
  return `${todas || WZ.walks === true ? '' : `<p class="wzhint" id="wzwalkc">En ${esc(listTxt(con.map(cityName)))}, según tus intereses.</p>`}${wzPasea(S.trip.city) ? `<div class="wzline wzin"><span>Máximo por día</span>${wzStepper('paseo', WZ.walkN, 1, 10)}</div>` : ''}`;
};
// La foto de la primera ciudad (la misma de «Mis viajes»); sin foto o sin conexión, un dibujo. Si llega después de dibujar, se pone sola.
const wzFoto = () => { const c = S.trip.legs[0].city; return `<div class="wzfoto"><span class="wzfimg" data-city="${c}">${tripCoverHtml(c)}</span><span class="wzrowt"><b>${wzViajeTxt()}</b><small>Todo este paso es opcional</small></span></div>`; };
function wzFotoPide() {
  const c = S.trip.legs[0].city; if (cityPhotoOf(c)) return;
  loadCityPhoto(c).then(u => { const e = document.querySelector('.wz .wzfimg'); if (u && e && e.dataset.city === c && !e.querySelector('img')) e.innerHTML = tripCoverHtml(c); });
}
const wzLimTxt = () => (WZ.strict ? 'Límites estrictos' : WZ.per && JSON.stringify(WZ.per) !== JSON.stringify(Object.fromEntries(LIM_CATS.map(c => [c, perDayFrom(prof().interests)[c]]))) ? 'Límites ajustados' : '');
// «Todo listo para planificar» y el resumen: los días del calendario que se arman (el del cambio de ciudad cuenta una vez), el ritmo y la caminata.
// Si el día del cambio se arma en una ciudad y en la otra no, lo dice: «5 días (1, en parte)».
// Con preferencias propias por ciudad, el ritmo y la caminata se dicen solo si son los mismos en todas las que se arman.
function wzListoHtml() {
  const ds = Object.values(WZ.days), on = ds.filter(d => d.on), js = journeys(), fechas = l => new Set(l.map(d => (js[d.k] || {}).date)).size;
  const arma = on.filter(d => !wdSinTiempo(d));   // un día sin tiempo no se arma, aunque esté marcado
  if (!arma.length && on.length) return `${ic('triangle-alert', 24)}<span><b>No queda tiempo para armar</b><small>${on.every(d => d.tw && d.tw.from >= 1440 || d.tw && sinTiempo(hm(wzFromOf(d)), d.tw.until, wzFill(d))) ? 'El traslado ocupa lo que marcaste. Volvé a «Horarios» y sumá otro día.' : 'Con esos horarios no entra ninguna visita. Volvé a «Horarios» y cambialos.'}</small></span>`;
  if (!on.length) return `${ic('triangle-alert', 24)}<span><b>Falta elegir los días</b><small>Volvé a «Horarios» y marcá al menos uno.</small></span>`;
  const ps = [...new Set(on.map(d => d.city))].map(c => profileFor(S, c)), uno = f => { const v = [...new Set(ps.map(f))]; return v.length === 1 ? v[0] : null; };
  const n = fechas(arma), todos = fechas(ds), parte = n + fechas(ds.filter(d => !arma.includes(d))) - todos, pace = uno(p => p.pace), fit = uno(p => p.fitness);
  return `${ic('circle-check', 24)}<span><b>Todo listo para planificar</b><small>${[(n < todos ? `${n} de ${todos} días` : `${n} día${n > 1 ? 's' : ''}`) + (parte ? ` (${parte}, en parte)` : ''), pace ? PACE_TXT[pace] : '', fit ? `Caminata ${fit}/10` : ''].filter(Boolean).join(' · ')}</small></span>`;
}
function wzStep3() {
  const hasWalks = wzHasWalks(), exc = wzExcByCity(), lim = wzLimTxt();
  return { body: `<h3 class="wzh1" tabindex="-1">Últimos detalles</h3>
    ${wzFoto()}
    <h4 class="wzh3">Lugares</h4>
    <div class="wzgroup">${wzRow('mustbtn', 'star', 'Imprescindibles', wzNames(WZ.must) || 'Ninguno', "App.wzSub('pick','must')", true)}
      ${wzRow('exclbtn', 'circle-minus', 'Lugares a excluir', wzNames(WZ.excl) || 'Ninguno', "App.wzSub('pick','excl')", true)}
      ${exc.length ? wzRow('excbtn', 'map-pin', 'Excursiones de día completo', wzNames(WZ.exc) || 'Ninguna', "App.wzSub('exc')", true) : ''}</div>
    <h4 class="wzh3">Actividades</h4>
    <div class="wzgroup"><label class="wzline${hasWalks ? '' : ' off'}"><i class="wzic">${CATS.paseo.icon}</i><span class="wzrowt"><b>Paseos a pie</b>${hasWalks ? '' : '<small>Todavía no hay paseos a pie cargados para esta ciudad.</small>'}</span>${wzSwitch('w_paseos', wzPaseos(), "App.wzToggle('walks',this.checked)", !hasWalks)}</label>
      <div id="wzwalkn">${hasWalks ? wzWalkBox() : ''}</div></div>
    ${wzPuebloNote()}${wzSubidaNote()}
    <h4 class="wzh3">Presupuesto</h4>
    <div class="wzgroup"><label class="wzline"><i class="wzic">${ic('ticket', 22)}</i><span class="wzrowt"><b>Solo visitas gratuitas</b></span>${wzSwitch('w_free', WZ.free, 'App.wizFree()')}</label>
      <div id="w_freenote" class="wfreenote wzhint"></div>
      ${wzRow('capbtn', 'coins', 'Tope diario por persona', wzCapTxt(), "App.wzSub('cap')")}</div>
    <details class="wzmov wzadv" ${WZ.advOpen ? 'open' : ''} ontoggle="App.wzAdv(this.open)"><summary><b>Configuración avanzada</b>${lim ? ` <em>${lim}</em>` : ''} ${ic('chevron-down', 20)}</summary>
      ${wzRow('limbtn', 'calendar-days', 'Límites de visitas por día', WZ.strict ? 'Estrictos' : 'Flexibles', "App.wzSub('lim')")}</details>
    <div class="wzcard wzlisto" id="wzlisto"></div>`,
    foot: '<button type="button" class="btn block" id="wgo" onclick="App.runWizard()"></button><p class="wzpie">Podrás editarlo después.</p>', after: () => { wzDayNote(); wizFreeNote(); wzFotoPide(); } };
}
const WZ_STEPS = { 1: wzStep1, 2: wzStep2, 3: wzStep3 };

/* ----- subpantallas: cada una trabaja sobre un borrador (WZ.sub); «Guardar…» lo pasa al modelo y la flecha lo descarta ----- */
function wzSubOpen(name, arg) {
  if (THINK || !wzOpen()) return;
  const b = $('#modal .wzbody'); WZ.top = b ? b.scrollTop : 0;   // para volver al mismo lugar del paso
  if (name === 'pick') {
    const cs = tripCities(), P = PICKS_UI[arg]; if (!P) return;
    const conLugares = cs.filter(c => cityItems(c).some(it => P.cats.includes(it.cat)));
    WZ.sub = { name, kind: arg, set: new Set(WZ[arg]), first: new Set(WZ[arg]), cat: 'all', q: '', city: conLugares.includes(WZ.city) ? WZ.city : conLugares[0] || WZ.city };
  } else if (name === 'exc') WZ.sub = { name, set: new Set(WZ.exc) };
  else if (name === 'cap') { const pp = capPerPerson(WZ.capTotal, S.budget.people); WZ.sub = { name, mode: pp ? 'max' : 'none', val: pp ? String(pp) : '' }; }
  else if (name === 'lim') WZ.sub = { name, per: { ...WZ.per }, strict: !!WZ.strict };
  else if (name === 'hotel') {
    cancelHotelSearch(); UI.hotelEditing = false; if (UI.tab === 'dest') renderPanel();   // el buscador de «Destinos», si estaba abierto detrás, se cierra: hay uno solo
    WZ.sub = { name, leg: S.trip.legs.length === 1 ? S.trip.legs[0].id : null, sel: null, edit: false, q: '' };
  } else if (name === 'dates') WZ.sub = { name };
  else return;
  wzRender();
}
function wzSubClose() {
  if (wzSubIs('hotel')) cancelHotelSearch();
  if (wzSubIs('tr')) wzDays();   // v58.63: si antes de volver se cargó u omitió otro traslado de la lista, los días del paso lo muestran
  WZ.sub = null; wzRender();
}
const wzHead = (title, sub, icon) => `<h3 class="wzh1${icon ? ' wzh1i' : ''}" tabindex="-1">${icon ? ic(icon, 26) + ' ' : ''}${title}</h3>${sub ? `<p class="wzsub">${sub}</p>` : ''}`;
// Cambiar fechas con varias ciudades: se elige cuál (con una sola se abre directo su calendario)
function wzSubDates() {
  return { body: `${wzHead('Cambiar fechas', 'Elegí la ciudad.')}
    <div class="wzgroup">${S.trip.legs.map(l => `<button type="button" class="wzrow" data-leg="${l.id}" onclick="App.wzCal('${l.id}')"><i class="wzic">${ic('calendar-days', 20)}</i><span class="wzrowt"><b>${esc(cityName(l.city))}</b></span><em>${fmtRange(l)}</em>${ic('chevron-right', 18)}</button>`).join('')}</div>`, foot: '' };
}
// Alojamiento: el buscador de siempre (o señalarlo en el mapa). Lo elegido queda guardado recién con «Guardar alojamiento».
function wzSubHotel(s) {
  const legs = S.trip.legs, l = legs.find(x => x.id === s.leg);
  if (!l) return { body: `${wzHead('Agregar alojamiento', 'Elegí la ciudad.')}
    <div class="wzgroup">${legs.map(x => `<button type="button" class="wzrow" data-leg="${x.id}" onclick="App.wzLeg('${x.id}')"><i class="wzic">${ic('bed-double', 20)}</i><span class="wzrowt"><b>${esc(cityName(x.city))}</b><small>${fmtRange(x)}</small></span><em>${x.hotel ? esc(x.hotel.label) : 'Opcional'}</em>${ic('chevron-right', 18)}</button>`).join('')}</div>`, foot: '' };
  const saved = l.hotel && !s.edit && !s.sel;
  return { body: `${wzHead(l.hotel ? 'Alojamiento' : 'Agregar alojamiento', `${ic('calendar-days', 16)} ${esc(cityName(l.city))} · ${fmtRange(l)}`)}
    ${saved ? `<div class="wzcard wzhsel"><i class="wzic">${ic('bed-double', 20)}</i><span><b>${esc(l.hotel.label)}</b><small>Cada día sale y vuelve de acá.</small></span></div>
      <div class="row wzhact"><button type="button" class="btn sm line" id="wzhchange" onclick="App.wzHotelEdit()">Cambiar</button><button type="button" class="btn sm line" id="wzhclear" onclick="App.wzHotelClear()">Quitar</button></div>`
    : `<div class="hsearch"><input id="hq" placeholder="Hotel o dirección" value="${esc(s.q || '')}" enterkeyhint="search" onkeydown="if(event.key==='Enter')App.searchHotel()"><button type="button" class="btn sm" onclick="App.searchHotel()">Buscar</button></div>
      <div id="hres"></div>
      ${s.sel ? `<div class="wzcard wzhsel"><i class="wzic">${ic('map-pin', 20)}</i><span><b>${esc(s.sel.label)}</b><small>Tocá «Guardar alojamiento» para usarlo.</small></span></div>` : ''}
      <button type="button" class="link wzhmap" id="wzhmap" onclick="App.wzHotelMap()">${ic('map-pin', 15)} Señalar en el mapa</button>`}`,
    foot: saved ? '' : wzSaveBtn('Guardar alojamiento', !s.sel) };
}
// Imprescindibles y lugares a excluir: buscador, categorías y una lista con foto y casilla
// (v58.69: lo que ya estaba elegido al abrir se ve siempre, aunque sea un lugar repetido que dejó de ofrecerse: si no, no se podría sacar)
const wzPickAll = s => { const l = cityItems(s.city), van = new Set(l.map(it => it.id)); return [...l, ...[...s.first].filter(id => !van.has(id) && BY_ID[id] && BY_ID[id].city === s.city).map(id => BY_ID[id])].filter(it => PICKS_UI[s.kind].cats.includes(it.cat)); };
const wzPickOtro = (s, it) => (s.q.trim() ? porOtroNombre(it, n => coincide(s.q, n)) : '');   // v58.69: como porNombre, con la búsqueda del asistente
const wzPickCount = n => (n ? `${n} seleccionado${n > 1 ? 's' : ''}` : 'Ninguno seleccionado');
// lo que está a la vista: la ciudad elegida, el tipo de lugar elegido (o todos) y lo que coincide con la búsqueda
const wzPickVis = s => wzPickAll(s).filter(it => (s.cat === 'all' || it.cat === s.cat) && wzPickOtro(s, it) !== null);
function wzPickRows(s) {
  const vis = wzPickVis(s);
  // lo que ya estaba elegido al abrir va primero (se ve sin buscarlo); el orden no cambia mientras se marca, para que las filas no salten bajo el dedo
  const list = [...vis.filter(it => s.first.has(it.id)), ...vis.filter(it => !s.first.has(it.id))];
  return list.length ? `<div class="mlist">${list.map(it => `<label class="mrow${s.set.has(it.id) ? ' on' : ''}">${thumbTile(it)}<span class="mname">${esc(it.name)}${wzPickOtro(s, it) ? `<small class="otro">${esc(wzPickOtro(s, it))}</small>` : ''}</span><input type="checkbox" value="${it.id}" ${s.set.has(it.id) ? 'checked' : ''} onchange="App.wzPick('${it.id}',this.checked)"></label>`).join('')}</div>`
    : `<p class="wzhint wzempty">${s.q.trim() ? 'No hay lugares con ese nombre.' : 'No hay lugares de este tipo.'}</p>`;
}
function wzPickCats(s) {
  const all = wzPickAll(s), cats = PICKS_UI[s.kind].cats.filter(c => all.some(it => it.cat === c));   // un tipo sin lugares en la ciudad no se ofrece (por ejemplo, paseos a pie)
  if (s.cat !== 'all' && !cats.includes(s.cat)) s.cat = 'all';
  const n = c => all.filter(it => (c === 'all' || it.cat === c) && s.set.has(it.id)).length;
  const tab = (c, txt) => `<button type="button" class="mcat${s.cat === c ? ' active' : ''}" data-c="${c}" onclick="App.wzPickCat('${c}')">${txt}${n(c) ? ` <b>${n(c)}</b>` : ''}</button>`;
  return tab('all', 'Todos') + cats.map(c => tab(c, `${CATS[c].icon} ${CATS[c].plural}`)).join('');
}
// Varias ciudades: cada pestaña dice cuántos lugares tiene elegidos (lo de otra ciudad no está a la vista, pero se sabe que está)
function wzPickCities(s) {
  const n = c => [...s.set].filter(id => BY_ID[id] && BY_ID[id].city === c).length;
  return tripCities().map(c => `<button type="button" class="mcat${s.city === c ? ' active' : ''}" onclick="App.wzPickCity('${c}')">${esc(cityName(c))}${n(c) ? ` <b>${n(c)}</b>` : ''}</button>`).join('');
}
// Deja al día las pestañas (tipos de lugar y ciudades) y la cuenta
function wzPickTabs() {
  const s = WZ.sub, cats = $('#wzcats'), cs = $('#wzcities');
  if (cats) cats.innerHTML = wzPickCats(s);
  if (cs) cs.innerHTML = wzPickCities(s);
  wzPickMark();
}
// Las fotos que faltan se piden después de dibujar; cuando llegan, se repinta la lista (si la subpantalla sigue abierta)
function wzPickPaint() {
  const s = WZ.sub, box = $('#' + s.kind + 'box'); if (!box) return;
  const l0 = box.querySelector('.mlist'), top = l0 ? l0.scrollTop : 0;
  box.innerHTML = wzPickRows(s);
  const l = box.querySelector('.mlist'); if (l) l.scrollTop = top;
  wzPickTabs();
  const need = THNEED; THNEED = [];
  if (need.length) loadThumbs(need).then(changed => { if (changed && wzSubIs('pick') && WZ.sub === s) wzPickPaint(); });
}
// La cuenta es de toda la selección; «Marcar todos» y «Quitar todos» actúan sobre lo que está a la vista (lo de otra ciudad o de otro tipo de lugar no se toca).
// «Marcar todos» se ofrece dentro de un tipo de lugar o de una búsqueda: nunca marca la ciudad entera de un toque.
function wzPickMark() {
  const s = WZ.sub, c = $('#wzcount'), cn = $('#wzcountn'), cb = $('#wzcountb'); if (!c || !cn || !cb) return;
  const vis = wzPickVis(s), n = vis.filter(it => s.set.has(it.id)).length, all = (s.cat !== 'all' || !!s.q.trim()) && n < vis.length;
  const enBotones = cb.contains(document.activeElement);   // con el teclado: el botón que se acaba de usar puede irse; el foco pasa al que queda (o al tipo de lugar elegido)
  cn.textContent = wzPickCount(s.set.size);
  cb.innerHTML = `${all ? '<button type="button" class="link sm" id="wzall" onclick="App.wzPickMany(true)">Marcar todos</button>' : ''}${n ? '<button type="button" class="link sm" id="wzclear" onclick="App.wzPickMany(false)">Quitar todos</button>' : ''}`;
  c.classList.toggle('has', s.set.size > 0);
  if (enBotones) { const f = cb.querySelector('button') || document.querySelector('#wzcats .mcat.active'); if (f) f.focus({ preventScroll: true }); }
}
function wzSubPick(s) {
  const P = PICKS_UI[s.kind], cs = tripCities();
  return { body: `${wzHead(P.title, P.sub, P.icon)}
    ${cs.length > 1 ? `<div class="mcats mcities" id="wzcities">${wzPickCities(s)}</div>` : ''}
    <label class="wzsearch">${ic('search', 18)}<input id="wzq" type="search" placeholder="Buscar en ${esc(cityName(s.city))}" value="${esc(s.q)}" autocomplete="off" enterkeyhint="search" oninput="App.wzPickQ(this.value)" aria-label="Buscar en ${esc(cityName(s.city))}"></label>
    <div class="mcats" id="wzcats"></div>
    <p class="wzcount" id="wzcount"><span id="wzcountn" aria-live="polite"></span><span class="wzcountb" id="wzcountb"></span></p>
    <div id="${s.kind}box"></div>`, foot: wzSaveBtn('Guardar selección'), after: wzPickPaint };
}
// Excursiones de día completo: con casillas (se pueden elegir varias) y «Ninguna»
// Deja al día las casillas de las excursiones, «Ninguna» y la cuenta (sin redibujar la lista)
function wzExcMark() {
  const s = WZ.sub, none = $('#w_exc_none');
  document.querySelectorAll('.wz .w_exc').forEach(x => { x.checked = s.set.has(x.value); x.closest('.wzexc').classList.toggle('on', x.checked); });
  if (none) { none.checked = !s.set.size; none.closest('.wzexc').classList.toggle('on', !s.set.size); }
  const c = $('#wzcount'); if (c) { c.textContent = wzExcCount(s.set.size); c.classList.toggle('has', s.set.size > 0); }
}
const wzExcCount = n => (n ? `${n} ${n > 1 ? 'excursiones seleccionadas' : 'excursión seleccionada'}` : 'Ninguna excursión seleccionada');
function wzSubExc(s) {
  const row = (e) => `<label class="wzexc${s.set.has(e.id) ? ' on' : ''}">${thumbTile(e)}<span class="mname">${esc(e.name)}${e.months ? ' <small>(abr–oct)</small>' : ''}</span><input type="checkbox" class="w_exc" value="${e.id}" ${s.set.has(e.id) ? 'checked' : ''} onchange="App.wzExc('${e.id}',this.checked)"></label>`;
  const html = `${wzHead('Excursiones de día completo', 'Cada excursión ocupa un día del viaje.')}
    <label class="wzexc wznone${s.set.size ? '' : ' on'}"><span class="th">${ic('ban', 20)}</span><span class="mname">Ninguna</span><input type="checkbox" id="w_exc_none" ${s.set.size ? '' : 'checked'} onchange="App.wzExcNone()"></label>
    ${wzExcByCity().map(([c, list]) => `<h4 class="wzh3 wzfrom">${ic('map-pin', 18)} Desde ${esc(cityName(c))}</h4>${list.map(row).join('')}`).join('')}
    <p class="wzcount wzpill${s.set.size ? ' has' : ''}" id="wzcount" aria-live="polite">${wzExcCount(s.set.size)}</p>`;
  return { body: html, foot: wzSaveBtn('Guardar selección'), after: () => { const need = THNEED; THNEED = []; if (need.length) loadThumbs(need).then(ch => { if (ch && wzSubIs('exc') && WZ.sub === s) wzRender(true); }); } };
}
// Tope diario por persona (para entradas y visitas pagas). Se guarda el total del grupo, como siempre: acá se ve y se carga por persona.
const wzCapGroup = v => { const n = S.budget.people, pp = parseFloat(String(v || '').replace(',', '.')); return n > 1 && pp > 0 ? `Para ${n} personas: ${CUR_SYM[getDisplayCur()]} ${numTxt(capTotal(pp, n))} por día` : ''; };
function wzSubCap(s) {
  return { body: `${wzHead('Tope diario por persona', 'Solo para entradas y visitas pagas.')}
    <div class="wzgroup"><label class="wzopt"><input type="radio" name="w_capmode" value="none" ${s.mode === 'none' ? 'checked' : ''} onchange="App.wzCapMode('none')"> <span><b>Sin tope</b></span></label>
      <label class="wzopt"><input type="radio" name="w_capmode" value="max" ${s.mode === 'max' ? 'checked' : ''} onchange="App.wzCapMode('max')"> <span><b>Definir un máximo</b></span></label>
      ${s.mode === 'max' ? `<div class="wzcapbox"><span class="bamt"><em>${CUR_SYM[getDisplayCur()]}</em><input id="w_cap" type="number" inputmode="decimal" min="0" step="any" placeholder="0" value="${esc(s.val)}" oninput="App.wzCapIn(this.value)" aria-label="Tope diario por persona"><small>por día</small></span>
        <p class="wzhint" id="wzcapgrp">${wzCapGroup(s.val)}</p></div>` : ''}</div>
    <p class="wzhint wzinfo">${ic('info', 16)} <span>No incluye comidas ni traslados. Se mantienen tus imprescindibles y las entradas ya compradas.</span></p>`, foot: wzSaveBtn('Guardar tope') };
}
// Límites de visitas por día: el máximo de cada categoría y si se pueden pasar un poco para juntar lugares cercanos
function wzSubLim(s) {
  const opt = (v, t, h) => `<label class="wzopt"><input type="radio" name="w_strict" value="${v}" ${(s.strict ? 1 : 0) === v ? 'checked' : ''} onchange="App.wzStrict(${v})"> <span><b>${t}</b> <small>${h}</small></span></label>`;
  return { body: `${wzHead('Límites de visitas por día', 'Ajustá el máximo de cada categoría.')}
    <div class="wzgroup">${LIM_CATS.map(c => `<div class="wzline"><i class="wzic">${CATS[c].icon}</i><span class="wzrowt"><b>${CATS[c].plural}</b></span>${wzStepper(c, s.per[c], 0, 10)}</div>`).join('')}</div>
    ${isMulti() ? `<p class="wzhint">Valen para ${esc(cityName(S.trip.city))}. Las demás ciudades usan los máximos de sus propias preferencias.</p>` : ''}
    <h4 class="wzh3">Cómo aplicar los límites</h4>
    <div class="wzgroup">${opt(0, 'Flexibles', 'Se pueden sumar 1 o 2 visitas cercanas.')}${opt(1, 'Estrictos', 'Nunca se supera el máximo.')}</div>`, foot: wzSaveBtn('Guardar límites') };
}
const WZ_SUBS = { dates: wzSubDates, hotel: wzSubHotel, pick: wzSubPick, exc: wzSubExc, cap: wzSubCap, lim: wzSubLim, tr: wzSubTr };
// «Guardar…» de una subpantalla: el borrador pasa al modelo y se vuelve al paso
function wzSubSave() {
  const s = WZ.sub; if (!s || THINK) return;
  if (s.name === 'pick') {
    WZ[s.kind] = s.set; const otra = WZ[otherKind(s.kind)];
    for (const id of s.set) otra.delete(id);   // un lugar no puede estar en las dos listas
  } else if (s.name === 'exc') WZ.exc = s.set;
  else if (s.name === 'cap') {
    if (s.mode === 'none') WZ.capTotal = null;
    else {
      const pp = parseFloat(String(s.val || '').replace(',', '.')), n = S.budget.people;
      if (!(pp > 0)) { toast('Escribí el tope por persona o elegí «Sin tope»'); const i = $('#w_cap'); if (i) i.focus(); return; }
      if (+pp.toFixed(2) !== capPerPerson(WZ.capTotal, n)) WZ.capTotal = capTotal(+pp.toFixed(2), n);   // si no se cambió, queda el total guardado tal cual (sin redondeos)
    }
  } else if (s.name === 'lim') { WZ.per = { ...s.per }; WZ.strict = !!s.strict; }
  else if (s.name === 'hotel') {
    const l = S.trip.legs.find(x => x.id === s.leg); if (!l || !s.sel) return;
    const antes = l.hotel; l.hotel = s.sel; cancelHotelSearch();
    if (!save()) { l.hotel = antes; return; }
    WZ.sub = null; wzRefresh({ fit: l.city === S.trip.city }); wzRender(); okToast('Alojamiento guardado');
    return;
  } else return;
  WZ.sub = null; wzRender();
}
// Se dejó el asistente para ir al calendario o al mapa: al terminar (o cancelar) se vuelve al mismo paso, con todo como estaba
// El asistente cambió el viaje sin cerrarse (preferencias, alojamiento): además del mapa y los paneles, se calculan de nuevo sus días
// (cuándo terminan tus visitas, cuándo termina la otra ciudad). Lo que ya se eligió en cada día se conserva (wzDays lo guarda por la clave del día).
function wzRefresh(o) { refresh(o); wzDays(); }
// Se sale del asistente para volver después. por: 'cal' (se abre el calendario: se vuelve al cerrarlo) o 'map' (se señala el alojamiento en el mapa: se vuelve al marcar o cancelar)
function wzLeave(por) { WZ.sub = null; WZ.backTab = UI.tab; UI.resumeWz = por; }
// por: 'ventana' = se cerró una ventana cualquiera. Mientras se señala el alojamiento en el mapa eso no vuelve al asistente ni corta el modo: se sigue hasta marcar o cancelar.
function resumeWizard(por) {
  if (!UI.resumeWz || (por === 'ventana' && UI.resumeWz === 'map')) return false;
  UI.resumeWz = null;
  if (noTrip() || !WZ.step) return false;
  cancelHotelSearch(); UI.hotelEditing = false; UI.pickHotel = false; UI.walkFrom = null;
  if (S.trip.city !== WZ.city && S.trip.legs.some(l => l.city === WZ.city) && switchCity(WZ.city)) { UI.view = 'all'; save(); goToCity(); refresh(); }   // se había pasado a otra ciudad para señalar su alojamiento
  if (WZ.backTab && UI.tab !== WZ.backTab) { UI.tab = WZ.backTab; UI.sheet = false; UI.backTab = null; renderBadges(); renderPanel(); }
  renderBanner();
  wzDays();   // las fechas o las visitas pudieron cambiar
  if (WZ.step === 1) wzPrefsInit();
  wzRender();
  return true;
}
function runWizard() {
  if (THINK || WZ.sub || wzRebote()) return;   // ya se está armando, o es el segundo toque de un doble toque
  const chosen = wzChosen(() => runWizard()); if (!chosen) return;
  const b = $('#wgo'); if (b) { b.disabled = true; b.textContent = 'Diseñando tu itinerario…'; }
  showThinking();
  setTimeout(() => buildWizard(chosen).catch(e => {
    console.error(e); hideThinking(); toast('No se pudo generar el itinerario. Intentá nuevamente.');
    wzDayNote();
  }), 60);   // que se vea la pantalla "Armando recorrido…" antes de ponerse a calcular
}

/* ---------------- pantalla «Armando recorrido…» ---------------- */
// El armado automático piensa varios segundos (prueba muchas combinaciones); mientras tanto se ve una persona caminando y una barra.
const WALKER_SVG = `<svg class="walker" viewBox="0 0 160 210" width="150" height="197" aria-hidden="true" focusable="false"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="80" cy="199" rx="34" ry="4.5" fill="#142D38" opacity=".08" stroke="none"/><path d="M10 201 H150" stroke="#cfd6da" stroke-width="3" stroke-dasharray="2 13"><animate attributeName="stroke-dashoffset" from="0" to="-15" dur=".45s" repeatCount="indefinite"/></path><g><animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0;0 -4;0 0" keyTimes="0;.25;.5;.75;1" dur=".9s" repeatCount="indefinite"/><g><animateTransform attributeName="transform" type="rotate" values="28 80 124;-28 80 124;28 80 124" keyTimes="0;.5;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1" dur=".9s" repeatCount="indefinite"/><path d="M80 124 L80 160 L80 193 L91 193" stroke="#9AA8B5" stroke-width="18"/><path d="M80 124 L80 160 L80 193 L91 193" stroke="#fff" stroke-width="8"/></g><g><animateTransform attributeName="transform" type="rotate" values="-26 80 76;26 80 76;-26 80 76" keyTimes="0;.5;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1" dur=".9s" repeatCount="indefinite"/><path d="M80 76 L78 100 L88 120" stroke="#9AA8B5" stroke-width="14"/><path d="M80 76 L78 100 L88 120" stroke="#fff" stroke-width="6"/></g><rect x="63" y="58" width="34" height="74" rx="17" fill="#fff" stroke="#142D38" stroke-width="6"/><circle cx="82" cy="30" r="19" fill="#fff" stroke="#142D38" stroke-width="6"/><g><animateTransform attributeName="transform" type="rotate" values="-28 80 124;28 80 124;-28 80 124" keyTimes="0;.5;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1" dur=".9s" repeatCount="indefinite"/><path d="M80 124 L80 160 L80 193 L91 193" stroke="#142D38" stroke-width="18"/><path d="M80 124 L80 160 L80 193 L91 193" stroke="#fff" stroke-width="8"/></g><g><animateTransform attributeName="transform" type="rotate" values="26 80 76;-26 80 76;26 80 76" keyTimes="0;.5;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1" dur=".9s" repeatCount="indefinite"/><path d="M80 76 L78 100 L88 120" stroke="#142D38" stroke-width="14"/><path d="M80 76 L78 100 L88 120" stroke="#fff" stroke-width="6"/></g></g></g></svg>`;
const THINK_MSGS = ['Analizando alternativas de recorrido…', 'Optimizando los desplazamientos…', 'Evitando recorridos innecesarios…', 'Verificando horarios de visita…', 'Distribuyendo las actividades según tu ritmo…'];
let THINK = null;
function showThinking() {
  hideThinking(true);
  const el = document.createElement('div');
  el.id = 'thinking'; el.className = 'thinking'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
  el.innerHTML = `<div class="th-card">${WALKER_SVG}<h2>Diseñando tu itinerario…</h2><p class="th-msg">${THINK_MSGS[0]}</p>
    <div class="th-bar"><i></i></div><button type="button" class="link th-skip" onclick="App.thinkSkip()">Mostrar el mejor itinerario disponible</button></div>`;
  document.body.appendChild(el);
  const svg = el.querySelector('svg');
  if (svg && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches && svg.pauseAnimations) svg.pauseAnimations();
  requestAnimationFrame(() => el.classList.add('show'));
  THINK = { el, t0: Date.now(), stop: false, i: 0, f: 0 };
  THINK.timer = setInterval(() => {
    if (!THINK) return;
    const m = el.querySelector('.th-msg');
    const t = THINK;
    t.i = (t.i + 1) % THINK_MSGS.length;
    m.classList.add('swap');
    setTimeout(() => { m.textContent = THINK_MSGS[t.i]; m.classList.remove('swap'); }, 220);   // (t: el cartel ya pudo cerrarse y THINK quedar en null)
    if (Date.now() - THINK.t0 > 3500) el.classList.add('canskip');
  }, 2300);
}
function thinkProgress(f) {   // f: de 0 a 1
  if (!THINK) return;
  THINK.f = Math.max(THINK.f, Math.min(1, f));
  const bar = THINK.el.querySelector('.th-bar i'); if (bar) bar.style.width = Math.round(THINK.f * 100) + '%';
}
function hideThinking(now) {
  if (!THINK) { const old = $('#thinking'); if (old) old.remove(); return; }
  const t = THINK; THINK = null; clearInterval(t.timer);
  if (now) { t.el.remove(); return; }
  t.el.classList.remove('show'); setTimeout(() => t.el.remove(), 320);
}
const tick = () => new Promise(r => setTimeout(r, 0));
let WZ_LAST = null;   // la última comparación del armado (para revisar en pruebas)
// cuánto piensa el armado (ms), según los días a armar: unos segundos para buscar el recorrido más corto y que menos se pise
const thinkMs = days => Math.max(3500, Math.min(9000, 2500 + 1300 * days));
async function buildWizard(chosen) {
  if (!WZ.per) wzPerDefaults();
  // "Completar": lo que ya tiene el día queda y se suma desde la hora elegida
  const fillDays = new Set([...chosen].filter(k => S.assign.some(a => a.day === k) && wMode(k) === 'fill'));
  const fromOf = Object.fromEntries([...chosen].map(k => [k, Math.max(hm(wFrom(k)), windowOf(k).from || 0)]));   // el día de llegada nunca arranca antes de la llegada + el margen de su medio
  // "no antes de las…" para lo nuevo: si se completa un día, o si se eligió otra hora (no la que ya venía puesta)
  const afterOf = k => {
    const v = wFrom(k), m = fromOf[k], j = WZ.days && WZ.days[k], w = windowOf(k);
    if (m <= 570) return null;
    if (w.in && m <= w.from && !fillDays.has(k)) return null;   // arranca tarde solo por el traslado: ya lo cuida el recorrido
    if (!fillDays.has(k) && j && wzEff(j).forced) return null;   // día de cambio de ciudad o de llegada: arranca después por el viaje, no porque se eligió esa hora
    return v;
  };
  // v58.74: ¿ese día arranca a la hora general (la de todos los días) y es después de las 09:30? Al ordenar los días no es especial por eso (ver noSeMueve en autoplan.js)
  const desdeGen = k => { const d = WZ.days && WZ.days[k]; return !!d && !d.own && !fillDays.has(k) && fromOf[k] > 570 && fromOf[k] === WZ.gen.from; };
  // lo de los días que no se arman (y lo de los que se completan) queda igual, y esos lugares no se vuelven a proponer
  const kept = S.assign.filter(a => !chosen.has(a.day) || fillDays.has(a.day));
  const conEntrada = S.tickets.map(t => t.placeId);
  const noQuiero = conSusNombres([...WZ.excl].filter(id => BY_ID[id] && !conEntrada.includes(id)), BY_ID, new Set([...WZ.must, ...S.favs, ...conEntrada]));   // «Excluir del itinerario» (un lugar con entrada comprada no se toca); v58.69: con todos sus nombres
  const exclude = [...new Set([...kept.map(a => rootOf(BY_ID[a.id] || { id: a.id }).id),
    ...S.tickets.filter(t => !chosen.has(dIdx(t.date, t.placeId))).map(t => t.placeId), ...noQuiero])];
  const walksDe = c => wzPaseos() && wzPasea(c);   // paseos a pie: según los intereses de cada ciudad o lo que se eligió a mano (v58.72)
  const perDay = { ...Object.fromEntries(AUTO_CATS.map(k => [k, WZ.per[k]])), tienda: 0, paseo: walksDe(S.trip.city) ? WZ.walkN : 0 };   // v58.50: tiendas siempre en 0 (el mismo dato que antes recibía el armado con «Compras» apagado)
  const excursions = wzExcByCity().flatMap(x => x[1]).filter(e => WZ.exc.has(e.id)).map(e => e.id);
  const pace = prof().pace || 'normal';   // v58.49: el ritmo se elige una sola vez, en el paso 1 (es el de las preferencias de la ciudad que se está mirando)
  const strictOn = !!WZ.strict;
  const freeOn = !!WZ.free;
  const outsideOn = freeOn && !!WZ.outside;   // visitas exteriores: solo si pidió visitas gratuitas y lo aceptó en el cartel
  const capV = WZ.capTotal;   // el total del grupo (en pantalla se carga por persona)
  const dayCap = capV > 0 ? { amount: +capV.toFixed(2), cur: getDisplayCur() } : null;   // por día, para todas las personas, en la moneda que se muestra
  const perPersonCap = city => (dayCap ? convert(dayCap.amount, dayCap.cur, isoOfSym(getCity(city).cur)) / S.budget.people : null);   // por persona y en la moneda de la ciudad (lo que mira el armado)
  // v58.69 · Lugares repetidos: qué se le pide al armado por lo elegido (loQueSeVisita, en lib/repetidos.js). Un imprescindible o un favorito de antes que se ve en la visita
  // de otro (la Capilla Sixtina) pide esa visita (los Museos Vaticanos); un lugar elegido con sus dos nombres se pide una vez; y si ya está fijo (fijos: los días que no se
  // rehacen y las entradas para un día del viaje), no se pide de nuevo. Lo que cambió se dice al terminar. Lo excluido y lo que quedó fuera de las fechas no recibe pedidos.
  // Los máximos por día de cada tipo son los de la ciudad de cada lugar: la que se está mirando usa lo elegido en el formulario; las demás, sus propias preferencias.
  const mirada = S.trip.city, maxDe = city => (city === mirada ? perDay : perDayOther(perDayFrom(profileFor(S, city).interests), { walks: walksDe(city) }));   // un 0 en paseos se respeta en cada ciudad; tiendas, siempre 0
  const fijos = new Set([...kept.filter(a => journeys()[a.day]).map(a => rootOf(BY_ID[a.id] || { id: a.id }).id), ...S.tickets.filter(t => dIdx(t.date, t.placeId) >= 0).map(t => t.placeId)]);
  const { must, favs, pasaron } = loQueSeVisita({ must: [...WZ.must].filter(id => BY_ID[id]), favs: S.favs.filter(id => BY_ID[id]) }, BY_ID, { fijos, excluidos: new Set(exclude.filter(id => !fijos.has(id))),
    puede: id => entraSolo(BY_ID[id], { gratis: freeOn, exterior: outsideOn, tope: perPersonCap(BY_ID[id].city), cupo: maxDe(BY_ID[id].city) }) });
  // v58.61 · Subidas («juntos y en un solo viaje»): si un día que no se arma ya tiene un lugar de una subida (o hay una entrada para ese día),
  // los demás lugares de esa subida no se proponen para los días que se arman: sería subir otra vez. Lo imprescindible y lo que tiene entrada
  // entran igual. (En un día que se completa no hace falta: el armado ve lo que el día ya tiene y suma ahí lo de su subida.)
  for (const id of subidasEnOtrosDias(chosen)) if (!exclude.includes(id) && !must.includes(id) && !S.tickets.some(t => t.placeId === id)) exclude.push(id);
  // v58.60 · Pueblos: el paseo de cada pueblo del viaje. Después del armado se cuida como un imprescindible: no lo saca el recorte del día que
  // se cambia de ciudad, ni el repaso final de horarios, ni el ajuste por caminata (lo pueden pasar de día si hace falta; no lo sacan ni lo
  // cambian solos). Después la persona lo puede sacar a mano, como cualquier visita.
  const delPueblo = tripCities().map(paseoDePueblo).filter(id => id && BY_ID[id]);
  // v58.61 · Subidas: el lugar principal de la subida obligatoria de cada ciudad que se arma (se llena en planAll). Se pide como imprescindible
  // y después se cuida igual que el paseo de un pueblo. La persona lo puede sacar a mano, o excluirlo antes en «Lugares a excluir».
  const deSubida = new Set();
  // lo elegido queda guardado con el viaje; `hours` (v58.49) es el horario general y el propio de cada día, para que el asistente lo recuerde
  S.autoPrefs = { excursions, must, exclude: [...WZ.excl].filter(id => BY_ID[id]), strict: strictOn, freeFirst: freeOn, outsideFree: outsideOn, dayCap, hours: hoursToSave(WZ.gen, Object.values(WZ.days)), ...(typeof WZ.walks === 'boolean' ? { walks: WZ.walks } : {}) };
  const untilOf = k => { const d = WZ.days[k], h = d ? wzSlot(d) : null; return h && h.hard && Number.isInteger(h.until) ? h.until : null; };   // «Terminar antes de las»: con «Sin límite» no hay límite
  // v58.72: la hora de terminar recomendada (nadie la tocó) la respetan el armado y el repaso del final, pero no se guarda con el día: «Mi viaje» no dice
  // «Elegiste terminar a las…» de algo que no se eligió, ni avisa después si se suma algo a mano. La que se elige se guarda, como siempre.
  const esRec = k => { const d = WZ.days[k]; return !!(d && wzSlot(d).ru); };
  const untilUser = k => (esRec(k) ? null : untilOf(k));
  const startUser = k => { const m = hm(wFrom(k)); return m >= START_MIN && m < 570 ? m : null; };   // «Empezar a las» antes de las 09:30: se guarda con el día; más tarde, cada visita lleva su «no antes de las…»
  const J = journeys(), cur = S.trip.city, capOf = {};
  const inCity = (id, c) => BY_ID[id] && BY_ID[id].city === c;
  // un armado completo (cada ciudad en sus días). slack = los máximos son una guía: un día puede pasarse un poco para juntar lugares cercanos
  const totalDays = Math.max(1, chosen.size), budgetMs = thinkMs(totalDays);
  let doneMs = 0;
  const planAll = async slack => {
    const assign = [], notes = [], freeK = [], spare = {}, fuera = [], args = [], puso = [], alPaso = [], reparto = [], noEntraron = []; let score = 0, dist = 0;
    // v58.66 · Volver a la misma ciudad (Madrid → Barcelona → Madrid): se arma por «tandas» (lib/estadias.js), no por tramo. Los tramos de la
    // misma ciudad con el mismo alojamiento van juntos, en una sola llamada con todos sus días: el armado ve la ida y la vuelta a la vez, cada
    // lugar entra una sola vez y queda en el día que mejor le va. Antes cada tramo se armaba sin saber qué había puesto el otro y la vuelta
    // repetía lo ya visto. Con alojamientos distintos el armado sale de uno solo: cada estadía va aparte, en orden, y `tomado` le saca lo
    // que ya puso la anterior. Una ciudad que aparece una sola vez tiene una sola tanda, con lo mismo que recibía antes.
    // `tiene`: lo que se mantiene en un día que se completa. Dos estadías que ya tienen el mismo lugar (un viaje armado antes de esta versión)
    // no se juntan: cada una se completa viendo lo suyo, como antes.
    // Con una excursión elegida en la ciudad, sus estadías se arman aparte (ver `aparte` en lib/estadias.js): la excursión va en un día
    // entero de la primera y la segunda no la repite.
    const conExcursion = new Set(excursions.map(id => BY_ID[id] && BY_ID[id].city).filter(Boolean));
    const tandas = tandasDeArmado(S.trip.legs.map(l => (conExcursion.has(l.city) ? { ...l, aparte: true } : l)), J.filter(j => chosen.has(j.k)).map(j => (fillDays.has(j.k) ? { ...j, tiene: kept.filter(a => a.day === j.k).map(a => rootOf(BY_ID[a.id] || { id: a.id }).id) } : j)));
    for (const tanda of tandas) {
      applyCity(tanda.city);
      const ks = tanda.ks, c = getCity(tanda.city);
      const pd = maxDe(tanda.city);
      ks.forEach(k => { capOf[k] = pd; });
      // general (v58.72): la hora de terminar es la de todos los días (la general, o la recomendada): el día no es «especial» por tenerla (ver `especial` en autoplan.js)
      const slots = ks.map(k => { const w = windowOf(k), uu = untilOf(k), tu = isFinite(w.until) ? w.until : undefined; return { from: fromOf[k], until: uu == null ? tu : tu == null ? uu : Math.min(tu, uu), keep: fillDays.has(k) ? kept.filter(a => a.day === k).map(a => a.id) : [], ...(uu != null && tu == null && (!WZ.days[k].own || esRec(k)) ? { general: true } : {}), ...(desdeGen(k) ? { desdeGeneral: true } : {}) }; });
      const legMs = Math.max(1500, Math.round((window.__WZ_MS || budgetMs) * ks.length / totalDays));
      // v58.21: si en esta ciudad no se pidieron paseos, los que traen su recorrido guardado no entran a la búsqueda (el planificador no los elegiría,
      // pero los compararía con cada lugar en cada reparto y tardaría más en llegar al mismo itinerario: ver paseosFueraDelArmado en lib/traza.js)
      // v58.60 · Pueblos: en un pueblo su paseo principal entra siempre (aunque no se hayan pedido paseos): no queda fuera de la búsqueda y se le
      // pasa al armado, que lo deja fijo en el primer día en el que entra (lib/autoplan.js, paseoFijo). En las demás ciudades `fijo` es null y nada cambia.
      // Un pueblo que aparece dos veces en el viaje (ida y vuelta): el paseo va la primera vez; la segunda no se repite (queda fuera de la
      // búsqueda también con «Paseos a pie» prendido, que si no lo volvería a elegir).
      const delPueblo0 = paseoDePueblo(tanda.city), repetido = !!delPueblo0 && assign.some(a => a.id === delPueblo0), fijo = delPueblo0 && !repetido ? delPueblo0 : null;
      const sinPedir = [...new Set([...paseosFueraDelArmado(pd, cityItems(tanda.city)).filter(id => id !== fijo), ...(repetido ? [delPueblo0] : [])])];
      fuera.push(...sinPedir);
      // v58.66: si esta ciudad se arma en más de una tanda (alojamientos distintos, o una fecha que se repite en la ciudad), esta no vuelve a
      // proponer lo que ya puso otra ni lo que tiene entrada para un día de otra (va en su fecha). Tampoco los demás lugares de una subida
      // que otra tanda ya hace —porque la puso, porque tiene una entrada ahí o porque uno de sus días que se completan ya la tiene—: sería
      // subir otra vez (la regla de subidasEnOtrosDias, entre tandas; lo imprescindible y lo que tiene entrada entran igual).
      // `propios`: las subidas que esta tanda hace igual (una entrada o algo mantenido en sus días). Esas no cuentan como «de otras»: si las
      // dos estadías suben, cada una le dejaría el lugar obligatorio a la otra y no quedaría en ninguna.
      let tomado = [], gruposDeOtras = new Set();
      if (tandas.filter(x => x.city === tanda.city).length > 1) {
        const puestos = [...new Set(assign.filter(a => inCity(a.id, tanda.city)).map(a => rootOf(BY_ID[a.id]).id))];
        const entradas = S.tickets.filter(t => inCity(t.placeId, tanda.city)).map(t => ({ id: t.placeId, k: dIdx(t.date, t.placeId) })).filter(e => chosen.has(e.k) && J[e.k] && J[e.k].city === tanda.city);
        const mantenidos = kept.filter(a => fillDays.has(a.day) && !tanda.ks.includes(a.day) && inCity(a.id, tanda.city)).map(a => rootOf(BY_ID[a.id]).id);
        const propios = new Set([...entradas.filter(e => tanda.ks.includes(e.k)).map(e => e.id), ...kept.filter(a => fillDays.has(a.day) && tanda.ks.includes(a.day) && inCity(a.id, tanda.city)).map(a => rootOf(BY_ID[a.id]).id)].map(grupoDe).filter(Boolean));
        gruposDeOtras = new Set([...puestos, ...entradas.filter(e => !tanda.ks.includes(e.k)).map(e => e.id), ...mantenidos].map(grupoDe).filter(g => g && !propios.has(g)));
        const deSusSubidas = [...gruposDeOtras].flatMap(g => lugaresDe(g)).filter(id => BY_ID[id] && !must.includes(id) && !S.tickets.some(t => t.placeId === id));
        tomado = tomadoPorOtras(tanda, [...puestos, ...deSusSubidas], entradas);
      }
      const noVan = tomado.length ? [...sinPedir, ...tomado] : sinPedir;
      // v58.61 · Subidas: donde la subida principal es obligatoria, su lugar principal entra como imprescindible. No si la persona lo excluyó, si
      // ya está en un día que no se rearma (o tiene entrada para otro día), ni la segunda vez que la ciudad aparece en el viaje (v58.66: tampoco
      // si esa subida ya la hace otra tanda de la ciudad, aunque no tenga su lugar principal: se sube una sola vez).
      const obligadas = obligatoriasDe(tanda.city).filter(id => BY_ID[id] && !exclude.includes(id) && !assign.some(a => a.id === id) && !gruposDeOtras.has(grupoDe(id)));
      obligadas.forEach(id => deSubida.add(id));
      const yaVisita = [...new Set([...kept.filter(a => J[a.day]), ...assign].filter(a => inCity(a.id, tanda.city)).map(a => rootOf(BY_ID[a.id]).id).concat(S.tickets.filter(t => inCity(t.placeId, tanda.city) && dIdx(t.date, t.placeId) >= 0).map(t => t.placeId)))];   // (v58.74: una entrada para una fecha de afuera del viaje no se visita)
      const tipicos = pd.paseo > 0 ? tipicosDe(tanda.city).filter(id => BY_ID[id]) : [];
      const opts = { start: J[ks[0]].date, dates: ks.map(k => J[k].date), exclude: noVan.length ? [...new Set([...exclude, ...noVan])] : exclude, slots, days: ks.length, perDay: pd, pace, hotel: tanda.hotel || null,
        excursions: excursions.filter(id => inCity(id, tanda.city)), must: [...new Set([...must.filter(id => inCity(id, tanda.city)), ...obligadas])], favs: favs.filter(id => inCity(id, tanda.city)),
        dayBudget: perPersonCap(tanda.city), freeBias: freeOn, freeOnly: freeOn, exterior: outsideOn,
        tickets: S.tickets.filter(t => inCity(t.placeId, tanda.city)).map(t => ({ ...t, pp: t.price > 0 ? convert(t.price, ticketCur(t, BY_ID[t.placeId]), isoOfSym(c.cur)) / (t.qty || 1) : t.price === 0 && t.pv === 2 ? 0 : null })), center: { lat: c.center[1], lng: c.center[0] }, slack,
        noFree: ks.map((k, i) => J[k].shared ? i : -1).filter(i => i >= 0), shouldStop: () => !!(THINK && THINK.stop), maxMs: legMs,
        // v58.59 · Caminatas 6A: para ordenar los días por cansancio el armado necesita saber cuánto se camina en cada uno con las preferencias de
        // esta ciudad (lo mismo que mira el «A pie» del día) y qué día del viaje es cada uno (los días 3, 6 y 9 del viaje son los que menos se caminan)
        profile: (({ fitness, priority, move }) => ({ fitness, priority, move }))(profileFor(S, tanda.city)), nums: ks.map(k => J[k].num), ...(fijo ? { paseoFijo: fijo } : {}),
        // v58.67: lo que el viaje ya visita en esta ciudad fuera de estos días (lo que no se rearma, lo que ya puso otra tanda, lo que tiene
        // entrada): «se suma solo» no agrega algo pegado a eso (lib/alpaso.js). No lleva lo que la persona sacó, que también va en `exclude`,
        // ni lo que quedó «fuera del viaje» al acortar un tramo (no se visita ningún día). Solo viaja si hay algo: si no, el armado recibe
        // exactamente lo de siempre (como `paseoFijo`).
        ...(yaVisita.length ? { yaVisita } : {}),
        // v58.68 · Paseos típicos (lib/zonas.js, src/data/tipicos.js): si en esta ciudad se pidieron paseos y tiene su lista de típicos, el
        // armado la recibe y los pone con los principales (hasta uno por día, en el orden de la lista). Solo viaja si hay algo: sin paseos
        // pedidos o en una ciudad sin lista, el armado recibe exactamente lo de siempre.
        ...(tipicos.length ? { tipicos } : {}) };
      args.push(JSON.parse(JSON.stringify({ city: tanda.city, ...opts })));   // v58.49: lo que recibe el armado en esta ciudad, para revisar en pruebas (las funciones no viajan)
      const gen = autoPlanSteps(opts);
      let res;
      for (;;) {   // se piensa "por pasos" para que la pantalla siga viva y muestre el avance
        const r = gen.next();
        if (r.done) { res = r.value; break; }
        thinkProgress((doneMs + r.value.t * legMs) / (window.__WZ_MS || budgetMs));
        await tick();
      }
      doneMs += legMs;
      puso.push(res.assign.map(a => a.id));   // v58.66: lo que devolvió esta llamada, antes del repaso final (para revisar en pruebas, como `args`)
      alPaso.push([...(res.alPaso || [])]);   // v58.67: lo que esta llamada sumó por estar al paso de un paseo (se dice al terminar; lib/alpaso.js)
      res.assign.forEach(a => { if (ks[a.day] != null) assign.push({ ...a, day: ks[a.day] }); });
      (res.free || []).forEach(i => { if (ks[i] != null) freeK.push(ks[i]); });
      // v58.59 · Caminatas 6A: en esta ciudad sobraban días y las visitas se repartieron en más días de los necesarios. `ks`: los días que
      // quedaron más livianos a propósito (los comunes; los que tienen entrada, visitas mantenidas u horario propio el reparto no los toca)
      if (res.reparto && res.reparto.usados > res.reparto.necesarios) reparto.push({ necesarios: res.reparto.necesarios, usados: res.reparto.usados, ks: (res.reparto.dias || []).map(i => ks[i]).filter(k => k != null) });
      notes.push(...res.notes); score += res.score || 0; dist += res.km || 0;   // (sin días con tiempo no hay recorrido que puntuar)
      noEntraron.push(...(res.noEntraron || []));   // v58.72: imprescindibles que no entraron porque ningún día de esta estadía tiene tiempo
      for (const [c, l] of Object.entries(res.spare || {})) spare[c] = [...(spare[c] || []), ...l];
    }
    applyCity(cur);
    // v58.66 · Una entrada en una fecha que está en dos estadías de la ciudad (cambio de alojamiento sin salir de ella): las dos llamadas la
    // reciben —cada una arma su parte del día sabiendo que a esa hora está la visita— y las dos la fijan. Queda una sola, en el día del viaje
    // que la app le da a esa entrada (dIdx); la otra copia se saca, salvo que sea de un día que se completa y ya la tenía.
    for (const t of S.tickets) {
      const k = dIdx(t.date, t.placeId);
      if (!J[k] || !assign.some(a => a.id === t.placeId && a.day === k)) continue;
      for (let i = assign.length - 1; i >= 0; i--) {
        const a = assign[i];
        if (a.id === t.placeId && a.day !== k && J[a.day] && J[a.day].date === t.date && J[a.day].city === J[k].city && !kept.some(x => x.id === a.id && x.day === a.day)) assign.splice(i, 1);
      }
    }
    // el día que se cambia de ciudad: más o menos la mitad de cosas en cada una (lo imprescindible y lo que tiene entrada se queda)
    const byDate = {};
    J.forEach(j => (byDate[j.date] ||= []).push(j.k));
    for (const ks of Object.values(byDate)) {
      if (ks.length < 2) continue;
      if (ks.some(k => { const w = windowOf(k); return w.in || w.out; })) continue;   // con traslado cargado, las horas ya reparten el día
      for (const k of ks) {
        const here = assign.filter(a => a.day === k);
        const keep = Math.max(1, Math.ceil(here.length / 2));
        const fixedIds = new Set([...must, ...delPueblo, ...deSubida, ...S.tickets.filter(t => dIdx(t.date, t.placeId) === k).map(t => t.placeId)]);
        const order = cityItems(jCity(k)).map(it => it.id);
        const rank = a => fixedIds.has(a.id) ? -1 : order.indexOf(a.id);
        const drop = here.sort((a, b) => rank(a) - rank(b)).slice(keep).filter(a => !fixedIds.has(a.id));
        for (const a of drop) assign.splice(assign.indexOf(a), 1);
        // v58.67: lo que se había sumado solo por estar al paso de un paseo de este día (lib/alpaso.js) se va con el paseo, si el recorte lo
        // sacó: estaba ahí por el paseo (podía pasar el cupo de su tipo), y sin él no tiene motivo. Los paseos van últimos en el catálogo,
        // así que el recorte los saca primero.
        const sum = alPaso.flat().filter(id => !fixedIds.has(id) && assign.some(a => a.id === id && a.day === k));
        const vigentes = new Set(alPasoVigentes(sum, [...kept, ...assign].filter(a => a.day === k), BY_ID));
        for (const id of sum) if (!vigentes.has(id)) assign.splice(assign.findIndex(a => a.id === id && a.day === k), 1);
      }
    }
    return { assign, notes, score, km: dist, free: freeK.sort((a, b) => a - b), spare, fuera, args, puso, alPaso, reparto, noEntraron };
  };
  let plan;
  ARMANDO = { fijos, usados: new Set([...fijos, ...must, ...favs, ...excursions]) };
  try { plan = await planAll(!strictOn); } finally { ARMANDO = null; applyCity(cur); }
  thinkProgress(1);
  await new Promise(r => setTimeout(r, Math.max(150, 1400 - (Date.now() - (THINK ? THINK.t0 : 0)))));   // que no parpadee si salió muy rápido
  hideThinking();
  const ctx = { chosen, fillDays, afterOf, kept, J, pace, pasaron, must: new Set([...must, ...delPueblo, ...deSubida]), spare: plan.spare || {}, capOf, slack: !strictOn, over: [], free: plan.free || [], reparto: plan.reparto || [], alPaso: (plan.alPaso || []).flat(), noEntraron: plan.noEntraron || [], limits: Object.fromEntries([...chosen].map(k => [k, untilUser(k)])), topes: Object.fromEntries([...chosen].filter(k => esRec(k) && untilOf(k) != null).map(k => [k, untilOf(k)])), hasta: Object.fromEntries([...chosen].map(k => [k, [fromOf[k], wdHasta(WZ.days[k])]])), starts: Object.fromEntries([...chosen].map(k => [k, startUser(k)])) };
  // ¿algún día pasó su máximo? (solo puede pasar con los límites estrictos apagados): se avisa al terminar, sin preguntar
  if (!strictOn) {
    for (const k of [...chosen].sort((a, b) => a - b)) {
      const cnt = {};
      for (const a of [...plan.assign.filter(a => a.day === k), ...kept.filter(a => a.day === k && fillDays.has(k))]) {
        const c = BY_ID[a.id] && BY_ID[a.id].cat; if (c && c !== 'tienda') cnt[c] = (cnt[c] || 0) + 1;   // v58.50: las tiendas ya no tienen máximo (solo se suman a mano): no dan aviso
      }
      for (const [c, n] of Object.entries(cnt)) if (capOf[k] && capOf[k][c] != null && n > capOf[k][c]) ctx.over.push({ k, c, n, max: capOf[k][c] });
    }
  }
  WZ_LAST = { km: plan.km, score: plan.score, over: ctx.over, strict: strictOn, free: ctx.free, reparto: ctx.reparto, fuera: plan.fuera, args: plan.args, puso: plan.puso, alPaso: plan.alPaso,
    after: Object.fromEntries([...chosen].map(k => [k, afterOf(k)])), limits: ctx.limits, topes: ctx.topes, starts: ctx.starts };   // fuera: paseos no pedidos que no entraron a la búsqueda (v58.21) · args, after, limits y starts: lo que recibió el armado y los horarios que quedan (v58.49)
  applyWizard(plan, ctx);
}
// v58.72: hace algo con la hora de terminar recomendada puesta en cada día (topes: { día: minutos }) y la saca al terminar: rige para el repaso del armado, no se
// guarda con el viaje (ver esRec en buildWizard). Un límite elegido por la persona no se pisa.
function conTopes(topes, fn) {
  const puestos = [];
  for (const [k, m] of Object.entries(topes || {})) { const r = refOfK(+k); if (r && S.limits[r.ref] == null) { S.limits[r.ref] = m; puestos.push(r.ref); } }
  try { return fn(); } finally { for (const x of puestos) delete S.limits[x]; }
}
function applyWizard({ assign, notes }, { chosen, fillDays, afterOf, kept, J, pace, pasaron = [], must = new Set(), spare = {}, capOf = {}, slack = true, over = [], free = [], reparto = [], alPaso = [], noEntraron = [], limits = {}, starts = {}, topes = {}, hasta = {} }) {
  notes = [...notes];
  // «Hasta las…» y «Desde las…» (antes de las 09:30) quedan guardados con el viaje (por tramo y día): siguen valiendo al recargar, recalcular, editar el día o pedir sugerencias
  if (!S.starts) S.starts = {};
  for (const k of chosen) {
    const r = refOfK(k); if (!r) continue;
    if (Number.isInteger(limits[k]) && limits[k] >= 360 && limits[k] <= 1439) S.limits[r.ref] = limits[k]; else delete S.limits[r.ref];
    if (Number.isInteger(starts[k]) && starts[k] >= START_MIN && starts[k] < 570) S.starts[r.ref] = starts[k]; else if (!fillDays.has(k)) delete S.starts[r.ref];   // (v58.72: un día que se completa sigue arrancando a su hora: sus visitas no se corren)
  }
  // caminatas propias: se quedan las de los días que no se arman
  const keptIds = new Set(kept.map(a => a.id));
  S.customWalks.filter(c => !keptIds.has(c.id)).forEach(c => unregisterCustomWalk(c.id));
  S.customWalks = S.customWalks.filter(c => keptIds.has(c.id));
  const fresh = assign.map(a => { const af = afterOf(a.day); return { uid: uid(), ...a, auto: true, ...(af ? { after: af } : {}) }; });
  // v58.52: las pausas entre lugares siguen pegadas a su lugar. Lo que se vuelve a armar («Replanificar») recibe la pausa que ese lugar tenía, quede el día
  // que quede. El asistente arma sin descontar las pausas y tampoco saca ni cambia un lugar por culpa de una: el repaso final se hace sin ellas
  // (repairWithPauses, en lib/pausadia.js) y lo que por una pausa no entra se avisa al terminar, para que lo decida la persona (Franco, 25/12/2026).
  const keptSet = new Set(kept), pausas = takePauses(S.assign.filter(a => !keptSet.has(a)));
  S.assign = [...kept, ...fresh];
  verLosDelViaje();   // v58.69: lo que dura cada visita, con el itinerario nuevo (antes de revisar los horarios)
  for (const k of fillDays) if (!assign.some(a => a.day === k)) notes.push(`El ${dlab(k)} no tiene más tiempo libre desde las ${wFrom(k)}.`);
  conTopes(topes, fixClosed);
  // v58.5 (86 y 90): lo que el armado dejó fuera de su horario (dos visitas que se pisan, un lugar que ya cerró) se pasa a otro día, se cambia por otro
  // parecido o, si es opcional, se saca; una reserva, un imprescindible o algo que ya tenías no se toca: si no entra, se avisa y el día lo muestra
  const rp = conTopes(topes, () => repairWithPauses(pausas, fresh, () => repairDays({ days: chosen, made: fresh, must, spare, capOf, slack, pace, topes, afterOf: k => afterOf(k) || null }), chosen));
  notes.push(...rp.fit.notes);
  // v58.72: un día elegido que quedó sin visitas se dice, con el motivo que es (antes quedaba vacío sin aviso). Si el rato era corto (menos de 3 horas: el día que se llega
  // a la tarde o se sale al mediodía), no entraba ninguna; si había tiempo, lo que faltan son lugares. Si el traslado no dejó ningún rato, no se repite: lo dijo la fila
  // («Sin tiempo», con el motivo) y lo muestra el día.
  const sinLugares = [];
  for (const k of [...chosen].sort((a, b) => a - b)) {
    if (fillDays.has(k) || free.includes(k) || S.assign.some(a => a.day === k)) continue;
    const [de, a] = hasta[k] || [570, null], fin = a ?? finSinLimite(pace);
    if (fin - de >= 180) sinLugares.push(k);
    else if (fin > de) notes.push(`El ${excCual(k)} quedó sin visitas: no entraba ninguna ${a != null ? `entre las ${fmt(de)} y las ${fmt(a)}` : `desde las ${fmt(de)}, según tu ritmo`}.`);
  }
  if (sinLugares.length) notes.push(sinLugares.length === 1 ? `El ${excCual(sinLugares[0])} quedó sin visitas: no encontré lugares para sumar ese día.`
    : `El ${listTxt(sinLugares.map((k, i) => (i ? 'el ' : '') + excCual(k)))} quedaron sin visitas: no encontré lugares para sumar esos días.`);
  // v58.72: lo imprescindible que no entró porque ningún día de su ciudad tenía tiempo (si quedó en otra estadía en la misma ciudad, no hay nada que decir).
  // El motivo es el que es: si el lugar cierra todos los días que se marcaron, no es que falte tiempo.
  const faltan = [...new Set(noEntraron)].filter(id => BY_ID[id] && !S.assign.some(a => a.id === id && a.day < S.trip.days));
  for (const c of [...new Set(faltan.map(id => BY_ID[id].city))]) {
    const ks = [...chosen].filter(k => J[k] && J[k].city === c), cierra = id => ks.every(k => closedOnDay(BY_ID[id], k));
    const dias = `${ks.length > 1 ? 'los días' : 'el día'} que marcaste${isMulti() ? ` en ${cityName(c)}` : ''}`, v = (l, uno, varios) => (l.length > 1 ? varios : uno);
    const de = faltan.filter(id => BY_ID[id].city === c), cerrados = de.filter(cierra), sinRato = de.filter(id => !cierra(id));
    if (cerrados.length) notes.push(`${quoted(cerrados)} ${v(cerrados, 'no entró: no abre', 'no entraron: no abren')} ${dias}.`);
    if (sinRato.length) notes.push(`${quoted(sinRato)} ${v(sinRato, 'no entró', 'no entraron')}: no queda tiempo en ${dias}. Podés ${v(sinRato, 'sumarlo', 'sumarlos')} a mano.`);
  }
  // v58.67: lo que se sumó solo por estar al paso de un paseo de su día (lib/alpaso.js) se dice: puede pasar el cupo del viaje de su tipo.
  // Solo lo que sigue en el itinerario después del repaso Y en un día que todavía tiene su paseo (el repaso de horarios puede haber pasado
  // el lugar a otro día o sacado el paseo: ahí la frase ya no sería verdad y no se dice; el repaso avisa lo suyo). No se dice «gratis»:
  // el dato puede ser estimado (la ficha del lugar lo aclara).
  const sumados = alPasoVigentes([...new Set(alPaso)].filter(id => BY_ID[id] && fresh.some(e => e.id === id && S.assign.includes(e))), S.assign, BY_ID);
  if (sumados.length) notes.push(sumados.length === 1 ? `Sumé «${placeName(sumados[0])}» porque queda al paso de un paseo de ese día: es una visita corta y no figura con entrada.`
    : `Sumé ${sumados.length} visitas cortas que quedan al paso de un paseo de su día y no figuran con entrada: ${quoted(sumados)}.`);
  // lugares que tenían pausa y ya no la tienen: no volvieron a los días armados, o el repaso los cambió o los sacó. Si el lugar sigue en otro día
  // que no se armó (el asistente no lo repite), no se dice que «ya no está en el itinerario»: sigue estando, sin la pausa.
  const sinPausa = rp.sinPausa.filter(id => BY_ID[id]), sigue = id => S.assign.some(a => a.id === id && a.day < S.trip.days);
  const idos = sinPausa.filter(id => !sigue(id)), enOtro = sinPausa.filter(sigue);
  if (idos.length) notes.push(idos.length === 1 ? `Se quitó la pausa de después de «${placeName(idos[0])}»: ese lugar ya no está en el itinerario.`
    : `Se quitaron ${idos.length} pausas porque sus lugares ya no están en el itinerario: ${quoted(idos)}.`);
  if (enOtro.length) notes.push(enOtro.length === 1 ? `Se quitó la pausa de después de «${placeName(enOtro[0])}»: ese lugar ya no está en el día que tenía la pausa (sigue en otro día).`
    : `Se quitaron ${enOtro.length} pausas porque sus lugares ya no están en el día que tenía la pausa (siguen en otro día): ${quoted(enOtro)}.`);
  const porPz = rp.porPausas.filter(x => BY_ID[x.id]);   // lo que por una pausa no entra en su horario: no se saca, se avisa
  if (porPz.length) notes.push(porPz.length === 1 ? `Con las pausas que tenías, «${placeName(porPz[0].id)}» queda fuera de su horario el ${dlab(porPz[0].day)}. No lo saqué: tocá el día para acortar la pausa o decidir qué hacer.`
    : `Con las pausas que tenías, ${porPz.length} visitas quedan fuera de su horario: ${joinNames(porPz.map(x => `«${placeName(x.id)}» (${dlab(x.day)})`))}. No las saqué: tocá el día para acortar la pausa o decidir qué hacer.`);
  // v58.69: lo que la persona había elegido y ahora se ve en la visita de otro lugar, o es ese mismo lugar. De un favorito se dice si esa visita quedó en el itinerario; de un
  // imprescindible, siempre: si no entró, el aviso de que falta nombra al otro y así se entiende
  const quedo = id => S.assign.some(x => x.id === id && x.day < S.trip.days), dichos = pasaron.filter(x => x.firme || quedo(x.a));
  for (const a of [...new Set(dichos.map(x => x.a))]) for (const igual of [false, true]) {
    const l = dichos.filter(x => x.a === a && x.igual === igual).map(x => x.de);
    if (l.length) notes.push(igual ? `${quoted(l)} ${l.length > 1 ? 'son' : 'es'} el mismo lugar que «${placeName(a)}»: va una sola vez.` : `${quoted(l)} ${l.length > 1 ? 'se ven' : 'se ve'} en la misma visita que «${placeName(a)}».`);
  }
  UI.view = 'all'; UI.tab = 'trip';
  if (!save()) return; closeModal(); refresh({ fit: true });
  const n = new Set(fresh.filter(e => S.assign.includes(e)).map(e => e.id)).size, ks = [...chosen].sort((a, b) => a - b);
  const what = ks.length === J.length && !ks.some(afterOf) ? `${J.length ? jNum(J.length - 1) : 0} días` : ks.map(k => dlab(k) + (afterOf(k) ? ` (desde las ${afterOf(k)})` : '')).join(', ').replace(/, ([^,]*)$/, ' y $1');
  const overTxt = over.length ? ` Por cercanía, ${over.map(o => `${dlab(o.k)} tiene ${o.n} ${CATS[o.c].plural.toLowerCase()} (tu máximo es ${o.max})`).join('; ')}.` : '';
  // días libres: tres o más seguidos se cuentan como "del Día 6 al Día 15"
  const lst = ks2 => {
    const parts = []; let i = 0;
    while (i < ks2.length) {
      let j = i; while (j + 1 < ks2.length && ks2[j + 1] === ks2[j] + 1) j++;
      if (j - i >= 2) parts.push(`del ${dlab(ks2[i])} al ${dlab(ks2[j])}`);
      else for (let q = i; q <= j; q++) parts.push(dlab(ks2[q]));
      i = j + 1;
    }
    return parts.join(', ').replace(/, ([^,]*)$/, ' y $1');
  };
  // v58.59 · Caminatas 6A: si sobraban días y las visitas se repartieron en más días de los necesarios, se dice (alcanzaban N; van en M, más livianos)
  // (se cuentan días del viaje, no jornadas: el día que comparten dos ciudades son dos jornadas y un solo día)
  const usados = new Set(ks.filter(k => !free.includes(k)).map(k => (J[k] ? J[k].num : k))).size, deMas = reparto.reduce((s, x) => s + (x.usados - x.necesarios), 0), bastan = usados - deMas;
  const libresTxt = free.length ? `${free.length === 1 ? 'el' : 'los'} ${lst(free)} ${free.length === 1 ? 'queda libre' : 'quedan libres'}` : '';
  const freeTxt = !free.length && !deMas ? '' : ` Con tus preferencias alcanzan ${bastan} día${bastan === 1 ? '' : 's'}: `
    + (deMas ? `repartí las visitas en ${free.length ? '' : 'los '}${usados} para que los días queden más livianos${free.length ? ' y ' : ''}` : '') + libresTxt + '.';
  // v58.15: lo simple («Itinerario listo: N visitas en D días») sigue siendo el cartel negro corto; si hay avisos (qué quedó afuera, días libres,
  // límites) salen en una ventana con ✕ y «Entendido», que no se cierra sola: cada uno la lee a su ritmo. Las preguntas de después van al cerrarla.
  const head = `${n} visita${n === 1 ? '' : 's'} en ${what}.${kept.some(a => a.day < OUT_DAY) ? ' Se mantuvieron las visitas existentes.' : ''}`;
  const avisos = [...new Set(notes), ...(freeTxt ? [freeTxt.trim()] : []), ...(overTxt ? [overTxt.trim()] : [])];
  // los días que el reparto dejó más livianos a propósito: al terminar no se pregunta si se les quiere sumar algo (el día igual lo ofrece al abrirlo)
  const livianos = new Set(reparto.flatMap(x => x.ks));
  afterWizard({ head, avisos, chosen, pace, livianos, walkOpts: { days: chosen, made: fresh, must, spare, capOf, slack, pace, topes, afterOf: k => afterOf(k) || null } });
}

// Lo que sigue al terminar el armado, en orden: «Itinerario listo» (si hay avisos) → los días que superan la preferencia de caminata (walkAsk)
// → ¿reprogramar para un día ya planificado? → ¿algún día quedó cortito? Lo de reprogramar se calcula después de la ventana de caminata, porque
// el ajuste puede haber pasado un paseo de día.   chosen: los días que se armaron (Set) · walkOpts: lo que recibe walkAsk (lo mismo que repairDays)
function afterWizard({ head, avisos, chosen, pace, walkOpts, livianos = new Set() }) {
  // v58.15: lo simple («Itinerario listo: N visitas en D días») sigue siendo el cartel negro corto; si hay avisos (qué quedó afuera, días libres,
  // límites) salen en una ventana con ✕ y «Entendido», que no se cierra sola: cada uno la lee a su ritmo. Las preguntas de después van al cerrarla.
  const msg = `Itinerario listo: ${head}`;
  let dicho = avisos.length > 0;   // ¿ya se le dijo «Itinerario listo»? (en la ventana de avisos o en la de caminata; si no, va en el cartel)
  let fuera = [];                  // los paseos que el ajuste de caminata sacó o cambió: lo que sigue no los vuelve a ofrecer
  const early = () => askEarlyAfter([...chosen].filter(k => !livianos.has(k)), pace, fuera);   // al final: ¿algún día quedó cortito? (v58.59: no los que el reparto dejó livianos a propósito)
  const followUps = () => {
    // ¿algo de lo nuevo queda al lado de un día que armaste vos? se propone pasarlo
    const mv = keptDayMoves(chosen);
    const moved = () => `${mv.map(m => BY_ID[m.id].name).join(', ')} pasó al ${[...new Set(mv.map(m => dlab(m.to)))].join(' y ')}.`;
    if (!mv.length) { if (!dicho) toast(msg, 4500); early(); return; }
    const nm = id => esc(BY_ID[id].name);
    openDialog({ icon: ic('map-pin', 22), title: mv.length === 1 ? `¿Reprogramar para el ${dlab(mv[0].to)}?` : '¿Reprogramar visitas a días ya planificados?',
      text: mv.length === 1
        ? `<b>${nm(mv[0].id)}</b> quedó en el ${dlab(mv[0].from)}, pero está cerca de las visitas del <b>${dlab(mv[0].to)}</b>. Si lo reprogramás para ese día, el ${dlab(mv[0].from)} evita ese desplazamiento${mv[0].net >= 0.5 ? ` y el recorrido queda unos ${km(mv[0].net)} más corto` : ''}.`
        : `Estas visitas quedan cerca de días que ya planificaste. Si las reprogramás, los otros días evitan esos desplazamientos:<ul class="dlglist">${mv.map(m => `<li><b>${nm(m.id)}</b> → ${dlab(m.to)} <span class="small">(estaba en el ${dlab(m.from)})</span></li>`).join('')}</ul>`,
      yes: 'Reprogramar', no: 'Mantener itinerario',
      onYes: () => {
        for (const m of mv) { const a = S.assign.find(x => x.id === m.id && x.day === m.from); if (a) { a.day = m.to; delete a.after; } }
        fixClosed(); save(); refresh();
        toast(dicho ? moved() : `${msg} ${moved()}`, dicho ? 4500 : 5000);   // si ya leyó «Itinerario listo» en una ventana, acá solo lo que se movió
        early();
      },
      onNo: () => { if (!dicho) toast(msg, 4500); early(); } });
  };
  const walk = () => walkAsk(chosen, walkOpts, (salio, sacados) => { if (salio) dicho = true; fuera = sacados || []; followUps(); }, dicho ? '' : msg);
  if (avisos.length) {
    openDialog({ title: 'Itinerario listo', cls: 'aviso', close: true, yes: 'Entendido', onYes: walk, onDismiss: walk,
      text: `<p class="dlgsum">${esc(head)}</p>${avisos.map(a => `<p class="dlgnote">${esc(a)}</p>`).join('')}` });
    return;
  }
  walk();
}

// =====================================================================
// v58.53 · Caminatas 3: AVISO DE EXCESO AL GENERAR (definido con Franco el 23 y el 25/12/2026)
// Al terminar el armado automático, los días que superan el máximo de caminata más 10 % se listan en una ventana y el viajero elige, día
// por día, dejarlos así o ajustarlos. Qué días se pasan, qué haría el ajuste y el ajuste mismo están en lib/exceso.js (toca solo paseos a
// pie). Cada día arranca en «Dejar así»: cerrar la ventana sin elegir no cambia nada. No se guarda ninguna respuesta ni marca: la ventana
// sale solo acá, al terminar una corrida del asistente.
// =====================================================================
let EXC = null;   // la ventana abierta: { rows, pick: { jornada: 'keep' | 'fix' }, o, next, sum }
// (pruebas) las opciones del ajuste como al terminar el armado: cuentan como «creadas en esta corrida» las entradas con `auto`
const excOpts = (days, must = [], spare = []) => ({ days, made: S.assign.filter(a => a.auto), must: new Set(must), spare: { paseo: spare.map(id => ({ id })) }, capOf: {}, slack: true, pace: prof().pace, afterOf: () => null });
const excCual = d => `${dlab(d)}${isMulti() ? ` (${cityName(jCity(d))})` : ''}`;   // en el día que se cambia de ciudad hay dos jornadas con el mismo «Día N»
const excDia = d => `${excCual(d)} · ${fmtDay(tripDate(d))}`;
const excPaso = p => p.kind === 'swap' ? `cambio el paseo «${esc(p.out.name)}» por «${esc(p.in.name)}» (${fmtRenglon(p.in.km)})`
  : p.kind === 'move' ? `paso el paseo «${esc(p.name)}» al ${dlab(p.to)}` : `saco el paseo «${esc(p.name)}»`;
const excPlan = f => f.steps.length === 1 ? `Si ajusto: ${excPaso(f.steps[0])} y el día queda en ${fmtTotal(f.total)}.`
  : `Si ajusto: ${f.steps.map(excPaso).join('; ')}. El día queda en ${fmtTotal(f.total)}.`;
function excNo(r) {   // por qué ese día no tiene ajuste
  const n = r.fix.paseo ? esc(r.fix.paseo.name) : '';
  switch (r.fix.why) {
    case 'sin-paseo': {   // v58.58: el total puede venir también de lo que se camina hasta las estaciones
      const de = ['de las visitas'];
      if (r.over.fijadosKm > 0.005) de.push('de tramos que fijaste a pie'); else if (visto(r.over.trasladosKm) > 0) de.push('de los traslados a pie');
      if (visto(r.over.estacionesKm) > 0) de.push('de lo que se camina hasta las estaciones');
      return `No hay un paseo a pie para ajustar: el total viene ${listTxt(de)}.`;
    }
    case 'imprescindible': return `No lo ajusto: «${n}» es imprescindible para vos.`;
    case 'pueblo': return `No lo ajusto: «${n}» es el paseo del pueblo. Si querés caminar menos, lo podés sacar a mano.`;   // v58.60
    case 'propio': return `No lo ajusto: «${n}» es una caminata tuya.`;
    case 'fijado': return `No lo ajusto: «${n}» tiene hora fijada o entrada.`;
    case 'ya-estaba': return `No lo ajusto: «${n}» ya estaba en el día antes de armar.`;
    case 'pausa': return `No lo ajusto: «${n}» tiene una pausa tuya y no hay otro día donde entre.`;
    case 'piso': return 'No lo ajusto: sin el paseo, el día quedaría con menos de 3 visitas.';
    case 'cambio-ciudad': return 'No lo ajusto: ese día cambiás de ciudad y el ajuste depende de lo que elijas para la otra parte del día.';
    default: return 'No encontré cómo dejarlo dentro de tu máximo.';
  }
}
function excWhy(o) {   // de dónde sale el total del día: los mismos renglones del «A pie» del día
  const out = o.paseos.map(w => `Paseo «${esc(w.name)}»: ${fmtRenglon(w.km)}`);
  if (o.nVisitas) out.push(`${o.nVisitas} visita${o.nVisitas === 1 ? '' : 's'}: ${fmtRenglon(o.visitasKm)} (${o.nVisitas === 1 ? '' : '200 m cada una, '}estimado)`);
  if (visto(o.trasladosKm) > 0) out.push(`${Math.abs(o.fijadosKm - o.trasladosKm) < 0.005 ? 'Tramos a pie fijados' : 'Traslados a pie'}: ${fmtRenglon(o.trasladosKm)}`);
  if (visto(o.estacionesKm) > 0) out.push(`Hasta las estaciones: ${fmtRenglon(o.estacionesKm)} (estimado)`);   // v58.58
  return out.join(' · ');
}
function excHtml() {
  const { rows, pick, sum } = EXC, con = rows.filter(r => r.fix.ok).length;
  const fila = r => {
    const d = r.d, boton = (v, txt) => `<button type="button" class="btn sm${pick[d] === v ? '' : ' line'}" data-v="${v}" aria-pressed="${pick[d] === v}" onclick="App.excPick(${d},'${v}')">${txt}</button>`;
    return `<section class="excrow" data-d="${d}" data-pick="${r.fix.ok ? pick[d] : ''}"><h4>${esc(excDia(d))}</h4>
      <p class="excnum">Tu máximo: <b>${String(r.over.max).replace('.', ',')} km</b> · Previsto: <b>${fmtTotal(r.over.total)}</b> · De más: <b>${km(r.over.over)}</b></p>
      <p class="excwhy">${excWhy(r.over)}</p>
      <p class="excfix${r.fix.ok ? '' : ' no'}">${r.fix.ok ? excPlan(r.fix) : excNo(r)}</p>
      ${r.fix.ok ? `<div class="excbtns" role="group" aria-label="Qué hacer con el ${esc(excCual(d))}">${boton('keep', 'Dejar así')}${boton('fix', 'Ajustar')}</div>` : ''}</section>`;
  };
  const sub = !con ? (rows.length === 1 ? 'No tengo un ajuste para proponerte: el día queda como está.' : 'No tengo ajustes para proponerte: los días quedan como están.')
    : rows.length === 1 ? 'Elegí qué hacer. Si no tocás nada, queda como está.' : 'Elegí qué hacer con cada día. Si no tocás nada, quedan como están.';
  return `${sum ? `<p class="dlgsum excsum">${esc(sum)}</p>` : ''}<p class="excsub">${sub}</p><div class="excrows">${rows.map(fila).join('')}</div>${con > 1 ? '<button type="button" class="link" id="excall" onclick="App.excAll()">Ajustar todos</button>' : ''}`;
}
// days: los días que se armaron · o: lo mismo que recibe repairDays · sum: «Itinerario listo: …» si todavía no se dijo
// next(salió, sacados): lo que sigue; sacados = ids de los paseos que el ajuste sacó o cambió por otro
function walkAsk(days, o, next, sum = '') {
  const rows = conTopes(o.topes, () => walkFixes(days, o));
  if (!rows.length) { next(false, []); return rows; }
  EXC = { rows, pick: Object.fromEntries(rows.map(r => [r.d, 'keep'])), o, next, sum };
  const fechas = new Set(rows.map(r => jour(r.d).date)).size;   // el día que se cambia de ciudad son dos jornadas y un solo día
  const cerrar = () => { const sigue = EXC.next; EXC = null; sigue(true, []); };
  openDialog({ icon: ic('footprints', 22), cls: 'exceso', close: true, yes: 'Listo', text: excHtml(), onYes: excDone, onDismiss: cerrar,
    title: fechas === 1 ? `El ${dlab(rows[0].d)} supera tu preferencia de caminata` : `${fechas} días superan tu preferencia de caminata` });
  return rows;
}
function excPick(d, v) {
  if (!EXC || !EXC.rows.some(r => r.d === d && r.fix.ok)) return;
  EXC.pick[d] = v === 'fix' ? 'fix' : 'keep';
  const row = document.querySelector(`#dlg .excrow[data-d="${d}"]`); if (!row) return;
  row.dataset.pick = EXC.pick[d];
  row.querySelectorAll('.excbtns button').forEach(b => { const on = b.dataset.v === EXC.pick[d]; b.setAttribute('aria-pressed', on); b.classList.toggle('line', !on); });
}
function excDone() {
  const { rows, pick, o, next } = EXC; EXC = null;
  const dicho = [], sacados = []; let hubo = false, guardado = true;
  for (const r of rows) {   // en orden de día: lo que se hace es, tal cual, lo que la ventana mostró
    if (!r.fix.ok || pick[r.d] !== 'fix') continue;
    if (!conTopes(o.topes, () => applyWalkFix(r.d, r.fix.steps, o)).ok) { dicho.push(`No pude ajustar el ${dlab(r.d)}: quedó como estaba.`); continue; }
    hubo = true;
    for (const p of r.fix.steps) {
      if (p.kind !== 'move') sacados.push(p.kind === 'swap' ? p.out.id : p.id);
      dicho.push(p.kind === 'swap' ? `Cambié el paseo «${p.out.name}» por «${p.in.name}» el ${dlab(r.d)}.`
        : p.kind === 'move' ? `Pasé el paseo «${p.name}» del ${dlab(r.d)} al ${dlab(p.to)}.` : `Saqué el paseo «${p.name}» del ${dlab(r.d)}.`);
    }
  }
  if (hubo) { guardado = save(); refresh({ fit: true }); }
  if (dicho.length && guardado) toast(dicho.join(' '), Math.min(12000, 3500 + 1500 * dicho.length));   // si no se pudo guardar, queda a la vista ese aviso
  next(true, sacados);
}
// Lugares que el automático puso en un día pero que quedan al lado de un día que no se armó (lo armaste vos):
// se sugiere pasarlos si el recorrido total se acorta bastante y a ese día le queda tiempo
function keptDayMoves(chosen) {
  const J = journeys(), LATE = 19 * 60 + 30;
  const keptDays = J.filter(j => !chosen.has(j.k) && S.assign.some(a => a.day === j.k)).map(j => j.k);
  if (!keptDays.length) return [];
  const idsOf = k => S.assign.filter(a => a.day === k && BY_ID[a.id]).map(a => a.id);
  const tkOn = (id, k) => S.tickets.some(t => t.placeId === id && dIdx(t.date, t.placeId) === k);
  const cands = [];
  for (const d of chosen) {
    const ids = idsOf(d), base = quickRouteKm(ids, hotelOf(d));
    for (const a of S.assign.filter(x => x.day === d && x.auto)) {
      const it = BY_ID[a.id];
      if (!it || it.cat === 'excursion' || it.custom || a.time || tkOn(a.id, d)) continue;
      const gain = base - quickRouteKm(ids.filter(i => i !== a.id), hotelOf(d));
      if (gain < 0.8) continue;
      for (const k of keptDays) {
        if (jCity(k) !== jCity(d)) continue;
        const P = PLANS[k]; if (!P || !P.order.length || P.sim.end + it.visit + 20 > LATE) continue;
        const dt = new Date(J[k].date + 'T12:00:00');
        if ((it.closed || []).includes(dt.getDay()) || (it.months && !it.months.includes(dt.getMonth() + 1))) continue;
        if (!fitsOn(d, a.id, k)) continue;   // v58.5: y que ese día lo reciba sin que algo deje de entrar en su horario
        if (separaSubida(a.id, k)) continue;   // v58.61: no se propone partir el grupo de una subida
        const kids = idsOf(k);
        // tiene que estar de verdad al lado de lo de ese día (v58.61: «al lado» vale entre lugares del mismo nivel; dos puntos cercanos en el
        // mapa pueden estar uno arriba y otro abajo de una subida)
        const near = Math.min(...kids.filter(i => mismoNivel(BY_ID[i], it)).map(i => distKm(BY_ID[i], it)));
        if (near > 0.7) continue;
        const net = gain - (quickRouteKm([...kids, a.id], hotelOf(k)) - quickRouteKm(kids, hotelOf(k)));
        if (net >= 0.2) cands.push({ id: a.id, from: d, to: k, net, visit: it.visit });
      }
    }
  }
  cands.sort((x, y) => y.net - x.net);
  const out = [], used = new Set(), extra = {};
  for (const c of cands) {
    if (used.has(c.id) || out.length >= 3) continue;
    const add = (extra[c.to] || 0) + c.visit + 20;
    if (PLANS[c.to].sim.end + add > LATE) continue;
    extra[c.to] = add; used.add(c.id); out.push(c);
  }
  return out;
}

/* ---------------- un día que termina temprano ---------------- */
// Si según el recorrido el día termina antes de esta hora (según el ritmo), se ofrece sumar algo más.
const EARLY_END = { tranquilo: 13 * 60, normal: 14 * 60, intenso: 15 * 60 };
const EARLY_FILTERS = [['todo', ic('sparkles') + ' Todo'], ['monumento', ic('landmark') + ' Monumentos'], ['museo', ic('image') + ' Museos'], ['paseo', ic('footprints') + ' Paseos a pie'], ['parque', ic('trees') + ' Parques'], ['tienda', ic('shopping-bag') + ' Tiendas'], ['restaurante', ic('utensils') + ' Comer']];
let EARLY = null;   // { d, cat, queue, from }: el día que se está completando y los que faltan preguntar
function earlyDays(ks, pace) {
  const lim = EARLY_END[pace] || EARLY_END.normal;
  return [...ks].sort((a, b) => a - b).filter(k => {
    const P = PLANS[k], j = jour(k);
    if (!P || !P.order.length || (j && j.shared)) return false;             // vacío, o día de cambio de ciudad (ya va a medias a propósito)
    if (P.order.some(id => BY_ID[id] && BY_ID[id].cat === 'excursion')) return false;
    return P.sim.end < lim;
  });
}
// Gasto del día en entradas y visitas con costo, POR PERSONA y en la moneda de la ciudad (lo mismo que mira el tope del armado)
function dayEntryPP(d) {
  const iso = isoOfSym(getCity(jCity(d)).cur);
  return budgetLines().filter(l => l.day === d && (l.src === 'ticket' || l.src === 'place')).reduce((a, l) => a + convert(l.amount, l.cur, iso), 0) / (S.budget.people || 1);
}
const dayCapPP = d => { const c = S.autoPrefs && S.autoPrefs.dayCap; return c && c.amount > 0 ? convert(c.amount, c.cur, isoOfSym(getCity(jCity(d)).cur)) / (S.budget.people || 1) : null; };
const dayCtx = d => { const J = journeys(), prev = d > 0 && J[d - 1] && J[d - 1].date === J[d].date ? PLANS[d - 1] : null; return makeCtx(S, d, prev && prev.order.length ? { startMin: prev.sim.end } : {}); };
const EARLY_CACHE = new Map();
const lateCount = sim => sim.steps.filter(x => x.lateClose || x.late || x.closedDay || x.offSeason).length;
// Lugares que se pueden sumar al día. Cada uno se prueba armando el día completo otra vez (con traslados, regreso al alojamiento, horarios fijos y de cierre):
//   · compatible: respeta tu «Hasta las…», el traslado del día y tu gasto máximo por día.
//   · c.over: lista lo que pasaría (hora de fin o gasto); solo se agrega si lo confirmás.
// fuera: ids que no se ofrecen (los paseos que el ajuste de caminata de esa misma corrida acaba de sacar o cambiar)
function earlyCands(d, fuera = null) {
  const P = PLANS[d]; if (!P) return [];
  const dt = tripDate(d), ids = idsForDay(d), hotel = hotelOf(d), base = quickRouteKm(ids, hotel);
  const ctx = dayCtx(d), cap = dayCapPP(d), spent = dayEntryPP(d);
  const key = [d, ids.join(','), pauseKey(d), Math.round(P.sim.end), ctx.limitMax, ctx.endMax, cap == null ? '' : cap.toFixed(2), spent.toFixed(2), S.assign.length, fuera ? [...fuera].join(',') : ''].join('|');   // v58.52: con las pausas del día
  if (EARLY_CACHE.has(key)) return EARLY_CACHE.get(key);
  const inTrip = new Set(S.assign.map(a => rootOf(BY_ID[a.id] || { id: a.id }).id));
  const here = ids.map(id => BY_ID[id]).filter(Boolean);
  const order = cityItems(jCity(d));
  const pre = [];
  order.forEach((it, rank) => {
    if (it.cat === 'excursion' || it.virtual || it.custom || inTrip.has(it.id) || (fuera && fuera.has(it.id))) return;
    if (mismaVisita(it, inTrip, BY_ID)) return;   // v58.69: la Acrópolis, si el viaje ya tiene el Partenón
    if ((it.closed || []).includes(dt.getDay()) || (it.months && !it.months.includes(dt.getMonth() + 1))) return;
    // v58.61 · Subidas: no se proponen cumbres, glaciares ni casos dudosos (el armado no los elige), ni un lugar de arriba si el día no tiene ya
    // uno en su misma parada: una sugerencia no suma una subida ni parte la de otro día. «Cerca» se mide entre lugares del mismo nivel.
    if (esFueraDelArmado(it.id) || sinSubidaEl(it, d)) return;
    const pares = here.filter(h => mismoNivel(h, it));
    if (arribaDe(it) && !pares.length) return;
    const near = here.length ? Math.min(...(pares.length ? pares : here).map(h => distKm(h, it))) : 0;
    const arrive = P.sim.end + 10 + near * 13;                               // caminando ~13 min por km
    if (arrive + it.visit > Math.min(hm(it.close), 21 * 60)) return;        // ya cerró o termina muy tarde
    const extra = quickRouteKm([...ids, it.id], hotel) - base;
    if (extra > 6) return;
    pre.push({ it, near, extra, score: extra + 0.06 * rank });
  });
  pre.sort((a, b) => a.score - b.score);
  const out = [], before = lateCount(P.sim), lim = Math.min(ctx.limitMax == null ? Infinity : ctx.limitMax, ctx.endMax == null ? Infinity : ctx.endMax);
  for (const c of pre.slice(0, 28)) {
    const sim = simulate(planDay([...ids, c.it.id], ctx), ctx), st = sim.steps.find(x => x.id === c.it.id);
    if (!st || st.closedDay || st.offSeason || st.lateClose || lateCount(sim) > before) continue;   // no entra de verdad (cerrado, o rompe otra visita)
    const over = [], price = c.it.price > 0 ? c.it.price : 0;
    if (sim.end > lim) over.push(ctx.limitMax != null && ctx.limitMax <= (ctx.endMax == null ? Infinity : ctx.endMax) ? `terminarías a las ${fmt(sim.end)}, después de las ${fmt(ctx.limitMax)} que elegiste` : `terminarías a las ${fmt(sim.end)}, después de la hora límite por tu traslado (${fmt(ctx.endMax)})`);
    if (cap != null && spent + price > cap + 1e-9) over.push(`el gasto del día pasaría de ${cityMoney(spent, d)} a ${cityMoney(spent + price, d)} (tu máximo es ${cityMoney(cap, d)})`);
    out.push({ ...c, end: sim.end, over });
  }
  out.sort((a, b) => (a.over.length ? 1 : 0) - (b.over.length ? 1 : 0) || a.score - b.score);
  if (EARLY_CACHE.size > 60) EARLY_CACHE.clear();
  EARLY_CACHE.set(key, out);
  return out;
}
// Importe por persona en la moneda de la ciudad del día (para los avisos)
const cityMoney = (v, d) => fmtLocal(Math.round(v * 100) / 100, getCity(jCity(d)).cur);   // «€ 12,00», «HUF 2.700»
const earlyKm = n => n < 0.15 ? 'al lado de tu recorrido' : `a ${km(n)} de tu recorrido`;
// v58.53: al terminar una corrida del asistente, sin volver a ofrecer los paseos que el ajuste de caminata acaba de sacar o cambiar
const askEarlyAfter = (ks, pace, fuera = []) => askEarly(Object.assign(earlyDays(ks, pace), { fuera: new Set(fuera) }));
function askEarly(queue) {
  while (queue.length && !earlyCands(queue[0], queue.fuera).some(c => !c.over.length && c.it.cat !== 'restaurante' && c.it.cat !== 'tienda')) queue.shift();   // nada para ofrecer
  if (!queue.length) return;
  if (queue.length > 1 && !queue.grouped) {   // varios días terminan temprano: se pregunta una sola vez para todos
    queue.grouped = true;
    const lst = queue.map(k => `<li><b>${dlab(k)}</b> <span class="small">(termina a las ${fmt(PLANS[k].sim.end)})</span></li>`).join('');
    openDialog({ icon: ic('clock', 22), title: `${queue.length} días terminan temprano`,
      text: `Según tus recorridos, estos días te dejan libre buena parte de la tarde:<ul class="dlglist">${lst}</ul><span class="small">¿Querés sumar alguna otra actividad? Te muestro lo más cercano a cada recorrido.</span>`,
      yes: 'Sí, ver día por día', no: 'No, así está bien',
      onYes: () => askEarly(queue), onNo: () => { queue.length = 0; } });
    return;
  }
  const d = queue[0], top = earlyCands(d, queue.fuera).filter(c => !c.over.length && c.it.cat !== 'restaurante' && c.it.cat !== 'tienda').slice(0, 3);
  openDialog({ icon: ic('clock', 22), title: `El ${dlab(d)} termina temprano`,
    text: `Según tu recorrido terminás a las <b>${fmt(PLANS[d].sim.end)}</b> y te queda libre el resto del día. Lo más cercano a tu recorrido que podrías sumar:
      <ul class="dlglist">${top.map(c => `<li>${CATS[c.it.cat].icon} <b>${esc(c.it.name)}</b> <span class="small">(${fmtDur(c.it.visit)} · ${earlyKm(c.near)})</span></li>`).join('')}</ul>
      <span class="small">¿Querés agregar alguna otra actividad?</span>`,
    yes: 'Sí, agregar', no: 'No, así está bien',
    onYes: () => openEarly(d, queue), onNo: () => { queue.shift(); askEarly(queue); } });
}
function openEarly(d, queue = [], cat = 'todo') {
  EARLY = { d, cat, queue, from: PLANS[d] ? PLANS[d].sim.end : 0 };
  renderEarly();
}
function renderEarly() {
  if (!EARLY) return;
  $('#toast').classList.remove('show');   // que el aviso del armado no tape el botón «Listo»
  const { d, cat, from } = EARLY, P = PLANS[d], all = earlyCands(d, EARLY.queue.fuera);
  const core = c => c.it.cat !== 'restaurante' && c.it.cat !== 'tienda';
  const count = k => k === 'todo' ? all.filter(core).length : all.filter(c => c.it.cat === k).length;
  const list = (cat === 'todo' ? all.filter(core) : all.filter(c => c.it.cat === cat)).slice(0, 10);
  const now = P ? P.sim.end : from;
  openModal(`<div class="small">${dlab(d)} · ${fmtDay(tripDate(d))}</div><h2>¿Qué querés agregar?</h2>
    <p class="small" style="margin:0 0 10px">${now > from + 1 ? `Ahora terminás a las <b>${fmt(now)}</b> (antes ${fmt(from)}).` : `Terminás a las <b>${fmt(now)}</b>.`} Te muestro lo más cercano a lo que ya tenés.</p>
    <div class="mcats">${EARLY_FILTERS.filter(([k]) => k === 'todo' || count(k)).map(([k, t]) => `<button class="mcat ${cat === k ? 'active' : ''}" onclick="App.earlyCat('${k}')">${t}${k !== 'todo' ? ` <b>${count(k)}</b>` : ''}</button>`).join('')}</div>
    <div class="elist">${list.length ? list.map(c => `<div class="erow"><div class="grow"><b>${CATS[c.it.cat].icon} ${esc(c.it.name)}</b>
        <small>${c.it.cat === 'paseo' ? km(c.it.km) + ' · ' : ''}${fmtDur(c.it.visit)} · ${earlyKm(c.near)}${c.over.length ? '' : ` · terminás ${fmt(c.end)}`}</small>
        ${c.over.length ? `<small class="warnline">${ic('triangle-alert', 12)} Pasa tus límites: ${esc(c.over.join('; '))}.</small>` : ''}</div>
        <button class="btn sm ${c.over.length ? 'line' : ''}" onclick="App.earlyAdd('${c.it.id}')">${c.over.length ? 'Agregar igual' : '＋ Agregar'}</button></div>`).join('')
      : `<div class="card empty">No hay más lugares de este tipo que entren en el ${dlab(d)}.</div>`}</div>
    <div class="stack" style="margin-top:12px"><button class="btn block" onclick="App.earlyDone()">Listo</button></div>`, 'early');
}

/* --- comparador y compra (SIMULADOS) --- */
let OFFERS = [], CK = null;
function suggestFor(id) {
  const ds = daysOf(id), d = ds.length ? ds[0] : 0;
  const st = PLANS[d] && PLANS[d].sim.steps.find(s => s.id === id);
  if (!st) return { dayIdx: d, time: null };
  const r = suggestTime(BY_ID[id], st.start);   // v58.19 (AUD-02): siempre un turno que se puede elegir; si llegás después del último, se dice
  return { dayIdx: d, time: r.time, late: r.late, last: r.last, arrive: st.start };
}
function openCompare(id) {
  const it = BY_ID[id], tour = it.cat === 'excursion'; OFFERS = offersFor(it, getCity(it.city).fx || 1); const sg = suggestFor(id);
  OPEN_ID = null;
  const marked = daysOf(id);
  openModal(`
    <div class="small">${tour ? 'Comparar excursiones organizadas' : 'Comparar entradas'}</div><h2>${esc(it.name)}</h2>
    ${tour ? `<p class="small" style="margin-top:0">Si preferís ir por tu cuenta: ~${fmtDur(it.access.min)} en ${esc(it.access.label)}. Con una excursión organizada el viaje está incluido y no tenés que organizar nada.</p>` : ''}
    ${tour ? (marked.length ? `<div class="flag ok" style="margin-bottom:12px">${ic('compass')} La tenés marcada el ${dlab(marked[0])} (${fmtDay(tripDate(marked[0]))})</div>` : '')
      : sg.time ? `<div class="flag ok" style="margin-bottom:12px">${ic('compass')} Según tu recorrido llegás el ${dlab(sg.dayIdx)}: te conviene la entrada de las <b>${sg.time}</b></div>`
      : sg.late ? `<div class="flag warn" style="margin-bottom:12px">${ic('triangle-alert')} Según tu recorrido del ${dlab(sg.dayIdx)} llegarías a las ${fmt(sg.arrive)}, después del último turno (${sg.last}). Elegí otro día o reorganizá ese día.</div>` : ''}
    ${OFFERS.map((o, i) => { const pv = PROVIDERS[o.prov]; return `
      <div class="offer ${i === 0 ? 'best' : ''}">
        <div class="grow"><div class="prov" style="color:${pv.color}">${pv.name}</div>
          <div class="oname">${o.opt}</div><div class="small">${o.feat}</div>${i === 0 ? '<span class="pill">Mejor precio</span>' : ''}</div>
        <div class="oright"><div class="price">${money(o.price)}</div><div class="small">por persona</div>
          <button class="btn sm" onclick="App.checkout('${id}',${i})">Seleccionar</button></div>
      </div>`; }).join('')}
    <div class="notice">Precios <b>de ejemplo</b>. En la versión real se consultan en vivo a GetYourGuide, Civitatis y Viator.</div>`);
}
function openCheckout(id, i) {
  const it = BY_ID[id], o = OFFERS[i], pv = PROVIDERS[o.prov], sg = suggestFor(id), slots = timeSlots(it);
  const tour = it.cat === 'excursion';
  const defTime = tour ? '08:00' : sg.time && slots.includes(sg.time) ? sg.time : (slots.find(s => s >= '10:00') || slots[0]);
  CK = { id, o };
  const dayOpts = daysOfCity(it.city).map(d => {
    const dt = tripDate(d), sinSub = sinSubidaEl(it, d), closed = isClosed(it, d) || sinSub;   // (v58.61: o su subida no funciona ese día)
    return `<option value="${iso(dt)}" ${d === sg.dayIdx && !closed ? 'selected' : ''} ${closed ? 'disabled' : ''}>${dlab(d)} · ${fmtDay(dt)}${sinSub ? ' (no se puede subir)' : closed ? ' (cerrado)' : ''}</option>`;
  }).join('');
  openModal(`
    <div class="prov" style="color:${pv.color}">${pv.name}</div><h2>${esc(it.name)}</h2><div class="small" style="margin-bottom:14px">${o.opt} · ${o.feat}</div>
    <div class="row">
      <label class="field">Día<select id="ckDate">${dayOpts}</select></label>
 <label class="field">${tour ? 'Salida' : 'Hora'}<select id="ckTime" onchange="this.classList.remove('err')">${slots.map(s => `<option ${s === defTime ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
      <label class="field" style="max-width:110px">Personas<select id="ckQty" onchange="App.ckTotal()">${[1, 2, 3, 4, 5, 6].map(n => `<option ${n === 2 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    </div>
    <div class="row">
      <label class="field">Nombre y apellido<input id="ckName" autocomplete="name" placeholder="Como figura en el documento"></label>
      <label class="field">Correo electrónico<input id="ckEmail" type="email" autocomplete="email" placeholder="para recibir la entrada"></label>
    </div>
    ${tour ? `<p class="small" style="margin:0 0 10px">${ic('bus')} El punto de encuentro y la hora exacta los confirma la empresa después de la reserva.</p>` : ''}
    <div class="paybox">${ic('credit-card')} <b>Pago simulado.</b> En la versión real acá va el pago de la plataforma elegida, sin salir de tu página.</div>
    <div class="total"><span>Total</span><b id="ckTotal"></b></div>
    <div class="ckapprox small" id="ckApprox"></div>
    <div class="paynote">${ic('info', 15)} <span>${NOTICE}</span></div>
    <button class="btn block" onclick="App.buy()">Pagar y reservar (simulado)</button>`);
  ckTotal();
  refreshRates().then(() => { if (CK && $('#ckApprox')) ckTotal(); });
}
function ckTotal() {
  const v = CK.o.price * +$('#ckQty').value;
  $('#ckTotal').textContent = money(v);
  const from = isoOfSym(getCity(BY_ID[CK.id].city).cur), to = getDisplayCur(), ap = $('#ckApprox');   // lo mismo en la moneda que elegiste (Ajustes → Moneda y precios)
  if (ap) ap.textContent = from !== to ? `≈ ${fmtMoney(convert(v, from, to), to)}` : '';
}
// v58.19 · Entradas confiables: lo que conviene revisar antes de guardar una entrada (no bloquea: «Elegir otro horario» o guardar igual).
// AUD-04 lugar cerrado a esa hora · AUD-03 otra entrada al mismo lugar ese día · AUD-01/06 lo que quedaría en conflicto en el día (misma simulación que la pantalla)
function ticketWarnings(placeId, date, time, move) {
  const out = [], nm = id => esc((BY_ID[id] || {}).name || 'Lugar');
  const r = ticketChecks({ placeId, date, time, move, it: BY_ID[placeId] });
  if (r.closed) out.push(`<b>${nm(placeId)}</b>: ${esc(r.closed)}.`);
  if (r.other) out.push(`Ya tenés una entrada para <b>${nm(placeId)}</b> ese día a las ${esc(r.other.time)}: el itinerario muestra una sola visita, la más temprana.`);
  for (const x of r.conflicts) {
    if (x.kind === 'late') out.push(`No llegás a <b>${nm(x.id)}</b> a las ${fmt(x.fixed)}: con el recorrido de ese día llegarías a las ${fmt(x.arrive)}.`);
    else if (x.kind === 'salida') out.push(`<b>${nm(x.id)}</b> terminaría a las ${fmt(x.end)}, después de la salida de tu traslado (${fmt(x.dep)}).`);
    else if (x.kind === 'cierre') out.push(`<b>${nm(x.id)}</b> terminaría a las ${fmt(x.end)}, después del cierre (${fmt(x.close)}).`);
  }
  return out;
}
function warnTicket(list, again, goOn, goLabel) {
  openDialog({ icon: ic('triangle-alert', 22), title: 'Revisá esta entrada',
    text: list.map(x => `<p style="margin:0 0 8px">${x}</p>`).join('') + '<span class="small">Las horas de llegada son estimadas con tu recorrido. Todavía no se guardó nada.</span>',
    yes: 'Elegir otro horario', no: goLabel, onYes: again, onDismiss: again, onNo: goOn });
}
function confirmBuy(force) {
  const date = $('#ckDate').value, time = $('#ckTime').value, qty = +$('#ckQty').value;
  const name = $('#ckName').value.trim(), email = $('#ckEmail').value.trim();
  if (!date) return toast('Elegí un día');
  if (!name) return toast('Completá el nombre');
  if (!/^\S+@\S+\.\S+$/.test(email)) return toast('Verificá el correo electrónico.');
  const pv = PROVIDERS[CK.o.prov], id = CK.id, d = dIdx(date, id);
  const ov = findOverlap(id, date, time, false);
  if (ov) {   // se queda en la compra, con el horario elegido marcado, para cambiarlo
    const sel = $('#ckTime'); sel.classList.add('err');
    warnOverlap(id, ov, () => { sel.focus(); });
    return;
  }
  if (force !== true) {
    const w = ticketWarnings(id, date, time, true);
    if (w.length) { const sel = $('#ckTime'); sel.classList.add('err'); warnTicket(w, () => { sel.focus(); }, () => confirmBuy(true), 'Comprar igual'); return; }
  }
  const code = pv.code + '-' + Math.random().toString(36).slice(2, 8).toUpperCase(), snap = begin();
  S.tickets.push({ id: 't' + Date.now(), placeId: id, date, time, provider: pv.name, option: CK.o.opt, qty, price: +(CK.o.price * qty).toFixed(2), pv: 2, ...(fxNow() && CK.o.price * qty > 0 ? { fx: fxNow() } : {}), cur: getCity(BY_ID[id].city).cur || '€', holder: name, email, code });
  // con entrada comprada se entra y la hora la marca la entrada; v58.19 (AUD-05): si el otro día también tiene entrada, la visita de ese día se queda
  const pt = placeTicket(id, d, { move: true });
  const moved = pt.moved != null ? ` Lo pasamos del ${dlab(pt.moved)} al ${dlab(d)} para que coincida con tu entrada.` : '';
  if (!commit(snap)) { toast('No se pudo guardar la reserva. Probá de nuevo.', 4200); return; }
  if (d >= 0) UI.ticketDay = d;
  openModal(`<div class="done"><div class="big">${ic('circle-check')}</div><h2>¡Reserva confirmada!</h2>
    <p>${esc((BY_ID[id] || {}).name || 'Lugar')}<br><b>${fmtDay(new Date(date + 'T12:00:00'))} a las ${time}</b> · ${qty} persona${qty > 1 ? 's' : ''}</p>
    <div class="code">Código ${code} <span>(simulado)</span></div>
    <p class="small">Quedó en tu calendario de entradas y el recorrido del día se acomodó a esa hora.${moved}</p>
    <div class="row"><button class="btn" onclick="App.tab('tickets');App.close()">Ver mis entradas</button><button class="btn line" onclick="App.close()">Continuar</button></div></div>`);
  refresh();
}
let MF = [];       // archivos elegidos en «Registrar una entrada» (se guardan al tocar «Guardar entrada»)
function renderMF() {
  const el = $('#mFiles'); if (!el) return;
  el.innerHTML = MF.map((f, i) => `<div class="mfile"><span class="grow">${kindOfFile(f) === 'pdf' ? ic('file-text', 15) : ic('image', 15)} ${esc(f.name)} <small>${sizeTxt(f.size)}</small></span><button class="link sm danger" onclick="App.manDrop(${i})" aria-label="Quitar ${esc(f.name)}">Quitar</button></div>`).join('');
}
function openManual() {
  MF = [];
  const opts = ITEMS.filter(i => !i.path).sort((a, b) => a.name.localeCompare(b.name, 'es')).map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
  const cur = getCity(S.trip.city).cur || '€';
  openModal(`<h2>Registrar una entrada</h2>
    <label class="field">Lugar<select id="mPlace">${opts}</select></label>
    <div class="row"><label class="field">Fecha<input type="date" id="mDate" value="${iso(tripDate(UI.ticketDay))}"></label>
      <label class="field">Hora<input type="time" id="mTime" value="10:00" oninput="this.classList.remove('err')"></label></div>
    <div class="row"><label class="field">Plataforma<select id="mProv"><option>GetYourGuide</option><option>Civitatis</option><option>Viator</option><option>Web oficial</option><option>Otra</option></select></label>
      <label class="field">Personas<input type="number" id="mQty" value="1" min="1" max="${MAX_QTY}" step="1" inputmode="numeric" onchange="App.qtyFix(this)"></label></div>
    <div class="row"><label class="field">Importe pagado (opcional)<input type="number" inputmode="decimal" step="0.01" min="0" id="mPrice" placeholder="Sin cargar"></label>
      <label class="field">Moneda<select id="mCur">${CURS.map(c => `<option ${c === cur ? 'selected' : ''}>${c}</option>`).join('')}</select></label></div>
    <label class="btn line block tkattach">${ic('paperclip', 16)} Adjuntar PDF, foto o QR<input type="file" id="mFile" accept="application/pdf,image/*" multiple onchange="App.manFiles(this)"></label>
    <div id="mFiles" class="mfiles"></div>
    <p class="small" style="margin:6px 0 12px">Los archivos se guardan solo en este dispositivo.</p>
    <button class="btn block" id="mSave" onclick="App.saveManual()">Guardar entrada</button>`);
}
async function saveManual(force) {
  const placeId = $('#mPlace').value, date = $('#mDate').value, time = $('#mTime').value;
  if (!date || !time) return toast('Completá fecha y hora');
  const ov = findOverlap(placeId, date, time, false);
  const pick = () => { const inp = $('#mTime'); if (!inp) return; inp.focus(); try { inp.showPicker && inp.showPicker(); } catch (e) { /* nada */ } };
  if (ov) { const inp = $('#mTime'); inp.classList.add('err'); warnOverlap(placeId, ov, pick); return; }
  if (force !== true) {   // v58.19: una entrada de afuera puede ser un acceso especial: se avisa y se puede guardar igual
    const w = ticketWarnings(placeId, date, time, false);
    if (w.length) { $('#mTime').classList.add('err'); warnTicket(w, pick, () => saveManual(true), 'Guardar igual'); return; }
  }
  const btn = $('#mSave'); if (btn) btn.disabled = true;
  const pr = parseFloat(String($('#mPrice').value || '').replace(',', '.')), tk = { id: 't' + Date.now(), placeId, date, time, provider: $('#mProv').value, option: '', qty: clampQty($('#mQty').value), price: pr >= 0 ? +pr.toFixed(2) : null, pv: 2, cur: $('#mCur').value, files: [] };
  if (tk.price > 0) { const fx = fxNow(); if (fx) tk.fx = fx; }   // el campo vacío = no se sabe; 0 = gratis
  let bad = '';
  for (const f of MF) { try { tk.files.push(await putFile(f)); } catch (e) { bad = attachErr(f, e); } }
  const snap = begin(), d = dIdx(date, placeId);
  S.tickets.push(tk);
  placeTicket(placeId, d, { move: false });
  if (!commit(snap)) {   // no se pudo guardar: la entrada no queda, el formulario sigue abierto y los archivos todavía no los usa nadie
    if (tk.files.length) { forgetUrls(tk.files.map(f => f.id)); delFiles(tk.files.map(f => f.id)).catch(() => {}); tk.files = []; }
    if (btn) btn.disabled = false; toast('No se pudo guardar la entrada. Probá de nuevo.', 4200); return;
  }
  if (d >= 0) UI.ticketDay = d;
  MF = []; closeModal(); refresh(); toast(bad ? 'Entrada guardada. ' + bad : 'Entrada guardada');
}

/* ---------------- acciones (usadas desde el HTML) ---------------- */
// Aviso de «listo»: solo si lo último quedó guardado de verdad
const okToast = (msg, ms) => { if (!isUnsaved()) toast(msg, ms); };
let toastT;
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms); }

// marca en la lista (explorar, caminatas y recorrido del día) el lugar que está marcado en el mapa
function syncRows() {
  document.querySelectorAll('.li[data-id]').forEach(e => e.classList.toggle('sel', e.dataset.id === UI.sel));
  document.querySelectorAll('.stop[data-root]').forEach(e => e.classList.toggle('sel', e.dataset.root === UI.sel));
}
// Cambió un filtro de la lista (favoritos, gratis, duración…): la lista y el mapa lo siguen
function afterXChange() {
  const sel = UI.sel && BY_ID[UI.sel];
  if (sel && !sel.path && !daysOf(sel.id).length && !passX(sel, UI.xf, favSet())) UI.sel = null;
  if (UI.tab === 'map' && UI.exTab !== 'walks') { if (UI.near) renderNear(); else renderExploreList(); }
  renderMap({ plans: mapPlans() });
}
function afterFilterChange() {
  const sel = UI.sel && BY_ID[UI.sel];
  if (sel && !sel.path && !daysOf(sel.id).length && !filterOn(sel, S.filters)) UI.sel = null;   // el lugar marcado quedó filtrado
  save(); renderFilters(); renderMap({ plans: mapPlans() }); requestRoutesForView();
  if (UI.tab === 'map') { if (UI.exTab === 'walks') renderWalks(); else renderExploreList(); }
}
// panel de la izquierda: se puede ocultar para ver solo el mapa
function setCollapsed(v) {
  UI.collapsed = v;
  document.querySelector('.app').classList.toggle('collapsed', v);
  const b = $('#ptoggle');
  b.innerHTML = v ? `<span class="pt-d">${ic('chevron-right', 16)}</span><span class="pt-m">${ic('chevron-up')} Ver lista</span>` : `<span class="pt-d">${ic('chevron-left')}</span><span class="pt-m">${ic('chevron-down')} Ocultar lista</span>`;
  b.title = v ? 'Mostrar el panel' : 'Ocultar el panel para ver solo el mapa';
  [60, 300, 600].forEach(ms => setTimeout(resizeMap, ms));   // el mapa se reacomoda cuando termina la animación
}

/* ---------------- UBICACIÓN, PRÓXIMA RESERVA Y MODO VIAJE ---------------- */
// Todo lo que sale de la ubicación se calcula en el teléfono: la posición no se guarda ni se manda a ningún servidor (lib/geo.js).
const isApple = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const walkMin = kmStraight => Math.max(1, Math.round(kmStraight * 1.3 / WALK_SPEED * 60));   // en línea recta × 1,3 ≈ por las calles
const distTxt = d => d < 1 ? `${Math.max(10, Math.round(d * 100) * 10)} m` : km(d);
const ptOf = it => ({ lat: it.lat, lng: it.lng });
// Los dos mapas del teléfono: el que usa el sistema va primero
function mapsLinks(pt) {
  const g = { n: 'Google Maps', u: `https://www.google.com/maps/dir/?api=1&destination=${pt.lat},${pt.lng}&travelmode=walking` };
  const a = { n: 'Apple Maps', u: `https://maps.apple.com/?daddr=${pt.lat},${pt.lng}&dirflg=w` };
  return isApple() ? [a, g] : [g, a];
}
// ¿La ubicación sirve para esta ciudad? (si estás a más de 40 km, probablemente estás probando desde tu casa)
function myPosFor(city) {
  const me = getMe(); if (!me) return null;
  const c = getCity(city).center;
  return distKm(me, { lat: c[1], lng: c[0] }) <= 40 ? me : null;
}
let GEO_FLY = false, geoT = 0, geoTimer = null, geoLast = '';
function geoMsg(st) {
  if (st === 'denied') openDialog({ icon: ic('map-pin', 26), title: 'Sin permiso para ver tu ubicación', text: 'Activala en <b>Ajustes del iPhone → Privacidad y seguridad → Localización</b> (en Safari, o en la app si la agregaste a la pantalla de inicio) y volvé a tocar el botón.', yes: 'Entendido' });
  else if (st === 'unavailable') openDialog({ icon: ic('map-pin', 26), title: 'No pudimos ver tu ubicación', text: 'Tu dispositivo no la dio (puede ser que el GPS esté apagado o que estés sin señal). Probá de nuevo en un lugar abierto.', yes: 'Entendido' });
}
onGeo((pos, st) => {
  setMe(pos);
  if (GEO_FLY && pos) { GEO_FLY = false; flyMe(pos); }
  if (GEO_FLY && (st === 'denied' || st === 'unavailable')) { GEO_FLY = false; geoMsg(st); }
  // la posición llega seguido: se redibuja como mucho cada 4 s (y siempre queda un último redibujo con la posición más nueva)
  const wait = 4000 - (Date.now() - geoT), seguido = st === 'on' && geoLast === 'on';
  geoLast = st;
  if (seguido && wait > 0) { if (!geoTimer) geoTimer = setTimeout(() => { geoTimer = null; geoT = Date.now(); geoRender(); }, wait); return; }
  geoT = Date.now(); geoRender();
});
function geoRender() {
  if (UI.tab === 'map' && UI.near && UI.exTab !== 'walks') renderNear();
  if (UI.mv && UI.mv.mode === 'main') renderMV();
}

setTimeout(() => gcFiles(), 4000);     // al abrir: se limpian los archivos que quedaron sin entrada

/* --- próxima reserva (Inicio) --- */
function nextBooking() {
  const items = S.tickets.filter(t => !t.used).map(t => ({ kind: 'ticket', id: t.id, date: t.date, min: hm(t.time), tz: tzOf(BY_ID[t.placeId] && BY_ID[t.placeId].city), title: BY_ID[t.placeId] ? BY_ID[t.placeId].name : 'Entrada', sub: `${t.provider} · ${t.qty} persona${t.qty > 1 ? 's' : ''}` }));
  for (const x of activeTransfers()) items.push({ kind: 'transfer', id: x.p.key, date: x.dep, min: x.depM, tz: tzOf(x.p.from.city), title: `${kindOf(x.t.type)[1]} a ${cityName(x.p.to.city)}`, sub: lineOf(x) + (x.t.ref ? ' · ' + x.t.ref : ''), type: x.t.type });
  return upcoming(items)[0] || null;
}
function bookWhen(x) {
  const dd = daysBetween(nowIn(x.tz).date, x.date), t = fmt(x.min);   // «hoy» y «mañana» son los de la ciudad de la reserva
  if (dd === 0) return `Hoy ${t} · ${untilText(x.date, x.min, x.tz)}`;
  if (dd === 1) return `Mañana ${t}`;
  return `${fmtDay(new Date(x.date + 'T12:00:00'))} ${t} · ${untilText(x.date, x.min, x.tz)}`;
}
function nextBookHtml() {
  const b = nextBooking(); if (!b) return '';
  const icon = b.kind === 'ticket' ? 'ticket' : kindOf(b.type)[2];
  return `<button class="nextbook" onclick="App.nextBook()"><span class="nbic">${ic(icon, 22)}</span><span class="nbtx"><small>Próxima reserva</small><b>${esc(b.title)}</b><em>${bookWhen(b)}</em><i>${esc(b.sub)}</i></span>${ic('chevron-right', 18, 'pch')}</button>`;
}
function renderNextBook() { const el = $('#nextbook'); if (el) el.innerHTML = nextBookHtml(); }

/* --- cerca de mí (Explorar) --- */
function nearRows() {
  const me = getMe(), q = norm(UI.q.trim()), FS = favSet();
  return ITEMS.filter(it => it.cat !== 'paseo' && (S.filters[it.cat] || it.cat === 'restaurante' || it.mine) && porNombre(it, q) !== null && passX(it, UI.xf, FS))
    .map(it => ({ it, d: distKm(me, it), otro: porNombre(it, q) })).sort((a, b) => a.d - b.d);
}
function renderNear() {
  const bar = $('#nearbar'); if (!bar) return;
  const st = geoStatus(), me = getMe(), on = UI.near;
  let msg = '';
  if (on) {
    if (st === 'denied' || st === 'unavailable') msg = `<div class="nearmsg">${st === 'denied' ? 'No tenemos permiso para ver tu ubicación. Activala en Ajustes del iPhone → Privacidad y seguridad → Localización.' : 'No pudimos ver tu ubicación. Probá de nuevo en un lugar abierto.'}<br><button class="link sm" onclick="App.nearCenter()">Probar desde el centro de ${esc(cityName(S.trip.city))}</button></div>`;
    else if (!me) msg = `<div class="nearmsg">Buscando tu ubicación… Si Safari te pregunta, tocá «Permitir».</div>`;
    else if (isFake()) msg = `<div class="nearmsg">Ubicación de prueba: centro de ${esc(cityName(S.trip.city))}. <button class="link sm" onclick="App.nearReal()">Usar mi ubicación real</button></div>`;
  }
  bar.innerHTML = `<button class="nchip ${on ? 'on' : ''}" onclick="App.near()" aria-pressed="${on}">${ic('locate-fixed', 16)} Cerca de mí</button>${msg}`;
  const list = $('#elist'); if (!list) return;
  if (on && me) {
    const rows = nearRows(), c = getCity(S.trip.city).center, away = distKm(me, { lat: c[1], lng: c[0] });
    let html = '';
    if (away > 50 && !isFake()) html += `<div class="nearmsg warn">Estás a unos ${Math.round(away)} km de ${esc(cityName(S.trip.city))}: los tiempos serían enormes. <button class="link sm" onclick="App.nearCenter()">Probar desde el centro de la ciudad</button></div>`;
    html += rows.length ? `<div class="group"><div class="ghead">${ic('locate-fixed', 16)} Del más cercano al más lejano <small>${rows.length}</small></div>${rows.slice(0, 40).map(({ it, d, otro }) => placeRow(it, `${distTxt(d)} · ${d * 1.3 / WALK_SPEED * 60 > 90 ? 'lejos para ir a pie' : '~' + fmtDur(walkMin(d)) + ' a pie'} <i>(en línea recta)</i>`, otro)).join('')}</div>` : `<div class="empty">No hay resultados. Revisá los filtros del mapa.</div>`;
    list.innerHTML = html;
  } else if (on) list.innerHTML = '';
  else renderExploreList();
}

/* --- Modo Viaje --- */
// Los lugares de un día en el orden armado, uno por lugar (una caminata con paradas en el medio cuenta como una sola)
function stopsOf(k) {
  const p = PLANS[k]; if (!p) return [];
  const out = [], by = {};
  for (const s of p.sim.steps) {
    const root = rootOf(s.it), r = by[root.id];
    const why = noEntra(s);
    if (!r) { by[root.id] = { root: root.id, it: root, arrive: s.arrive, start: s.start, end: s.end, bad: why }; out.push(by[root.id]); }
    else { r.end = Math.max(r.end, s.end); r.bad = r.bad || why; }
  }
  return out;
}
// Por qué una visita no entra con esos horarios (o '' si entra)
function noEntra(s) {
  if (s.closedDay) return 'Cerrado hoy';
  if (s.offSeason) return 'Fuera de temporada';
  if (s.late) return `Pasó el horario de las ${fmt(s.fixed)}`;
  if (!s.outside && s.close != null && s.close - s.start < Math.min(30, s.end - s.start)) return `Cierra a las ${fmt(s.close)}`;
  if (s.end > 23 * 60 + 30) return 'Terminaría muy tarde';
  return '';
}
const hasTicketToday = (root, k) => S.tickets.some(t => t.placeId === root && dIdx(t.date, t.placeId) === k);
// Lo que falta del día, en el orden vigente: el que se recalculó (si sigue valiendo) o el del plan
function pendingOf(k) {
  const base = stopsOf(k).filter(s => !markOf(k, s.root)), ord = orderOf(k), eta = etaOf(k) || {};
  if (ord) {
    const left = ord.filter(r => !markOf(k, r));
    if (left.length === base.length && base.every(s => left.includes(s.root)))
      return left.map(r => { const s = base.find(x => x.root === r), e = eta[r]; return e ? { ...s, arrive: e[0], start: e[1], end: e[2], bad: e[3] || '' } : s; });
  }
  return base;
}
const activeK = () => {
  const js = todayJourneys(); if (!js.length) return -1;
  const open = js.find(j => !dayEnded(j.k) && pendingOf(j.k).length);
  return (open || js[js.length - 1]).k;
};
// Recalcula lo que falta del día desde ahora, y desde donde estás (GPS) o desde la última visita hecha
function liveRecalc(k) {
  const pend = stopsOf(k).filter(s => !markOf(k, s.root)).map(s => s.root);
  if (!pend.length) { setPlan(k, null); return { order: [], bad: [] }; }
  const n = nowInfo(), c = makeCtx(S, k, { startMin: n.min }), me = myPosFor(jCity(k)), last = lastOf(k) && BY_ID[lastOf(k)];
  const fin = last ? (last.end ? last.end : last) : null, from = me || fin;
  // v58.61 · Subidas: de qué lugar se sale. Quien terminó una visita de arriba sigue arriba (no baja a la estación para volver a subir). Con
  // GPS, solo si su posición está a 300 m o menos de la parada de arriba de esa visita o de un lugar de esa parada (`sigueArriba`): una
  // posición sola no dice en qué nivel está. `aqui`: la posición es el lugar mismo (sin GPS), y valen los minutos a pie del sitio oficial. En las
  // demás ciudades `de` no va y todo es como antes.
  const deId = last ? (last.end ? finalDe(last) : last.id) : null, de = deId && arribaDe(deId) && (!me || sigueArriba(deId, me, id => BY_ID[id])) ? deId : null;
  if (from) c.startPos = { lat: from.lat, lng: from.lng, ...(de ? { de, ...(!me && !last.end ? { aqui: true } : {}) } : {}) };
  const order = planDay(pend, c), sim = simulate(order, c), eta = {}, roots = [];
  for (const s of sim.steps) {
    const root = rootOf(s.it).id, why = noEntra(s);
    if (!eta[root]) { eta[root] = [s.arrive, s.start, s.end, why]; roots.push(root); }
    else { eta[root][2] = Math.max(eta[root][2], s.end); eta[root][3] = eta[root][3] || why; }
  }
  eta._t = n.min; setPlan(k, roots, eta);
  return { order: roots, bad: roots.filter(r => eta[r][3] && !hasTicketToday(r, k)) };
}
const SIM_NOMOVE = 'En la simulación no se pasan visitas a otro día: es solo una prueba y no toca tu itinerario.';
function mvOffer(k, bad) {
  if (!bad.length) return;
  const names = bad.map(r => '<b>' + esc(BY_ID[r].name) + '</b>').join(', ');
  if (live().sim) { toast(`Con esta hora, ${names} no ${bad.length > 1 ? 'entran' : 'entra'} hoy. ${SIM_NOMOVE}`, 5200); return; }
  openDialog({ icon: ic('clock', 26), title: 'No entra todo hoy', text: `Con la hora que es, ${names} no ${bad.length > 1 ? 'entran' : 'entra'} en el día de hoy. ¿Lo pasamos a otro día?`, yes: 'Elegir día', no: 'Dejarlo hoy', onYes: () => { UI.mv = { k, mode: 'move', roots: bad }; renderMV(); } });
}

function maybeStopGeo() { if (!UI.near && !UI.mv && !UI.pin) stopGeo(); }
function mvMark(root, v) {
  const k = UI.mv && UI.mv.k; if (k == null) return;
  const first = (pendingOf(k)[0] || {}).root, outOfOrder = !!first && first !== root;
  setMark(k, root, v); if (v === 'done') setLast(k, root);
  const r = outOfOrder ? liveRecalc(k) : null;     // si hiciste otra cosa antes, lo que falta se arma de nuevo desde ahí
  save(); renderLiveBar(); renderMV();
  if (r) mvOffer(k, r.bad);
}
function mvDays(k) {
  const j = jour(k), n = nowInfo();
  return journeys().filter(x => x.k !== k && x.city === j.city && x.date > j.date && x.date >= n.date);
}
function mvHtml() {
  const mv = UI.mv, k = mv.k, j = jour(k), p = PLANS[k], n = nowInfo(), L = live();
  if (!j || !p) return `<h2>Modo Viaje</h2><p class="small">Hoy no es un día de tu viaje.</p><button class="btn block line" onclick="App.close()">Cerrar</button>`;
  const stops = stopsOf(k), total = stops.length, mk = s => markOf(k, s.root);
  const done = stops.filter(s => mk(s) === 'done'), skip = stops.filter(s => mk(s) === 'skip'), pend = pendingOf(k);
  const head = `<h2>${ic('navigation', 22)} Modo Viaje</h2><p class="small mvsub">Hoy · ${esc(dlabC(k))} · ${fmtDay(tripDate(k))}</p>`;
  const sim = L.sim ? `<div class="mvsim"><span>${ic('clock', 15)} <b>Simulación</b>: hoy es el ${esc(dlab(0))}, son las <b>${fmt(n.min)}</b></span><small class="mvsimnote">Es solo una prueba: lo que marques acá no cambia tu itinerario ni tu progreso real, y se descarta al terminar.</small>
    <div class="mvsimrow"><input type="time" id="simt" value="${fmt(n.min)}" onchange="App.simTime(this.value)" aria-label="Hora simulada"><button class="link sm" onclick="App.simAdd(30)">+30 min</button><button class="link sm" onclick="App.simAdd(60)">+1 h</button><button class="link sm danger" onclick="App.simStop()">Terminar simulación</button></div></div>` : '';
  if (mv.mode === 'move') {
    const days = mvDays(k), names = mv.roots.map(r => '<b>' + esc(BY_ID[r].name) + '</b>').join(', ');
    return `<h2>Pasar a otro día</h2><p class="small">${names}</p>
      ${days.length ? `<div class="mvdays">${days.map(x => `<button class="btn block line mvday" onclick="App.mvMoveTo(${x.k})"><span class="swatch" style="background:${dayColor(x.k)}"></span><b>${esc(dlab(x.k))}</b> · ${fmtDay(tripDate(x.k))}<small>${nStops(PLANS[x.k].order) || 'Sin'} lugar${nStops(PLANS[x.k].order) === 1 ? '' : 'es'} programado${nStops(PLANS[x.k].order) === 1 ? '' : 's'}</small></button>`).join('')}</div>`
        : `<p class="small">No hay más días en ${esc(cityName(j.city))} dentro de tu viaje. Podés agregar días en «Ciudades, fechas y alojamiento».</p>`}
      <button class="btn block line" onclick="App.mvBack()" style="margin-top:10px">Volver</button>`;
  }
  // día terminado: resumen
  if (dayEnded(k)) {
    const left = pend, movable = left.filter(s => !hasTicketToday(s.root, k));   // una visita con entrada de ese día no se mueve sin gestionar la reserva
    return `${head}${sim}<div class="mvsum"><span class="mvbig">${ic('circle-check', 30)}</span><h3>Día terminado</h3>
      <p>Hiciste <b>${done.length} de ${total}</b> visitas${skip.length ? ` y salteaste ${skip.length}` : ''}.</p></div>
      ${left.length ? `<h3 class="mvh">Quedaron sin visitar</h3>${left.map(s => `<div class="mvrow muted"><div class="grow"><b>${esc(s.it.name)}</b>${hasTicketToday(s.root, k) ? `<small>Tenías entrada para hoy: no se pasa sola a otro día. Revisá la reserva en «Entradas».</small>` : ''}</div></div>`).join('')}
        ${movable.length && mvDays(k).length && !L.sim ? `<button class="btn block line" onclick="App.mvMove('${movable.map(s => s.root).join(',')}')">${movable.length === left.length ? 'Pasarlos' : movable.length === 1 ? 'Pasar el que no tiene entrada' : 'Pasar los que no tienen entrada'} a otro día</button>` : ''}` : ''}
      <div class="stack"><button class="btn block" onclick="App.close()">Cerrar</button><button class="btn block line" onclick="App.mvReopen()">Reabrir el día</button></div>`;
  }
  if (!total) return `${head}${sim}<div class="mvsum"><span class="mvbig">${ic('sun', 30)}</span><h3>Hoy no tenés nada programado</h3><p class="small">Sumá lugares desde el Mapa o generá un itinerario inteligente que arme el día.</p></div>
    <div class="stack"><button class="btn block" onclick="App.close();App.tab('map')">Ir al mapa</button><button class="btn block line" onclick="App.close()">Cerrar</button></div>`;
  const nx = pend[0], late = nx ? n.min - nx.arrive : 0, me = myPosFor(j.city);
  const prog = `<div class="mvprog"><div class="mvbar"><i style="width:${Math.round((done.length + skip.length) / total * 100)}%"></i></div>
    <div class="mvprogtx"><span><b>${done.length} de ${total}</b> visitas hechas${skip.length ? ` · ${skip.length} salteada${skip.length > 1 ? 's' : ''}` : ''}</span>
    ${nx ? (late >= 10 ? `<span class="mvchip warn">${ic('clock', 14)} ${fmtDur(late)} atrasado</span>` : `<span class="mvchip ok">${ic('circle-check', 14)} En hora</span>`) : ''}</div></div>`;
  let next = '';
  if (nx) {
    const pt = ptOf(nx.it), [m1, m2] = mapsLinks(pt), dist = me ? distKm(me, pt) : null, st = geoStatus();
    // v58.61 · Subidas: si la próxima parada está en otro nivel que el de la persona (el de su última visita hecha; con GPS, solo si sigue
    // arriba), no se llega caminando en línea recta: se dice por dónde
    const porSubida = notaDeProxima(lastOf(k) ? BY_ID[lastOf(k)] : null, nx.it, me, id => BY_ID[id]), subidaLine = porSubida ? `<div class="small mvdist" id="mvsubida">${ic('cable-car', 14)} ${esc(porSubida)}</div>` : '';
    const where = subidaLine + (dist != null ? (porSubida ? `<div class="small mvdist">${ic('map-pin', 14)} A ${distTxt(dist)} de vos <i>(en línea recta)</i></div>` : `<div class="small mvdist">${ic('footprints', 14)} A ${distTxt(dist)} de vos · ~${fmtDur(walkMin(dist))} a pie <i>(en línea recta)</i></div>`)
      : st === 'denied' || st === 'unavailable' ? `<div class="small mvdist">${ic('map-pin', 14)} Sin ubicación: ${st === 'denied' ? 'activala en Ajustes del iPhone → Localización' : 'no pudimos verla'}.</div>`
      : getMe() ? `<div class="small mvdist">${ic('map-pin', 14)} Estás lejos de ${esc(cityName(j.city))}: no calculamos la distancia.</div>`
      : `<div class="small mvdist">${ic('map-pin', 14)} <button class="link sm" onclick="App.mvGps()">Usar mi ubicación</button> para saber qué tan lejos estás.</div>`);
    next = `<div class="mvnext"><div class="mvnh">Próxima parada</div>
      <div class="mvnrow"><div class="mvth">${thumbTile(nx.it)}</div><div class="grow"><h3>${esc(nx.it.name)}</h3>
        <div class="small">Llegada prevista <span class="nw">${fmt(nx.arrive)}</span> · <span class="nw">visita de ${fmtDur(nx.end - nx.start)}</span></div>${where}
        ${nx.bad ? `<div class="flag warn">${ic('triangle-alert')} ${esc(nx.bad)}</div>` : ''}</div></div>
      <a class="btn block mvgo" href="${m1.u}" target="_blank" rel="noopener">${ic('navigation', 18)} Ir a la próxima</a>
      <div class="mvalt"><a class="link sm" href="${m2.u}" target="_blank" rel="noopener">Abrir en ${m2.n}</a></div>
      <div class="mvbtns"><button class="btn block" onclick="App.mvDone('${nx.root}')">${ic('check', 18)} Ya lo visité</button><button class="btn line" onclick="App.mvSkip('${nx.root}')">${ic('skip-forward', 16)} Saltar</button></div></div>`;
  } else next = `<div class="mvsum"><span class="mvbig">${ic('circle-check', 30)}</span><h3>¡Listo, no queda nada por hoy!</h3><p class="small">Marcaste todas las visitas del día.</p></div>`;
  const rest = pend.slice(1);
  const rows = rest.length ? `<h3 class="mvh">Lo que sigue</h3>${rest.map(s => `<div class="mvrow"><button class="mvchk" onclick="App.mvDone('${s.root}')" aria-label="Marcar «${esc(s.it.name)}» como visitado"></button>
      <div class="grow"><b>${esc(s.it.name)}</b><small>${fmt(s.arrive)}${s.bad ? ` · <span class="mvbad">${esc(s.bad)}</span>` : ''}</small></div>
      ${s.bad && !hasTicketToday(s.root, k) && mvDays(k).length && !L.sim ? `<button class="link sm" onclick="App.mvMove('${s.root}')">Otro día</button>` : ''}
      <button class="link sm" onclick="App.mvSkip('${s.root}')">Saltar</button></div>`).join('')}` : '';
  const hist = [...stops.filter(s => mk(s))].length ? `<h3 class="mvh">Ya pasó</h3>${stops.filter(s => mk(s)).map(s => `<div class="mvrow muted"><span class="mvmark ${mk(s)}">${ic(mk(s) === 'done' ? 'check' : 'skip-forward', 14)}</span>
      <div class="grow"><b>${esc(s.it.name)}</b><small>${mk(s) === 'done' ? 'Visitado' : 'Salteado'}</small></div><button class="link sm" onclick="App.mvUndo('${s.root}')">Deshacer</button></div>`).join('')}` : '';
  const when = orderOf(k) && etaOf(k) && etaOf(k)._t != null ? `Recalculado a las ${fmt(etaOf(k)._t)}. ` : '';
  const recalc = nx ? `<div class="mvrecalc ${late >= 15 ? 'hot' : ''}"><button class="btn block line" onclick="App.mvRecalc()">${ic('refresh-cw', 16)} Recalcular lo que falta</button>
    <small>${when}Arma de nuevo el resto del día desde ${me ? 'donde estás' : lastOf(k) ? 'tu última visita' : 'tu alojamiento'} y la hora de ahora (${fmt(n.min)}), respetando tus entradas con horario.</small></div>` : '';
  return `${head}${sim}${prog}${next}${rows}${recalc}${hist}
    <div class="stack" style="margin-top:14px"><button class="btn block ${nx ? 'line' : ''}" onclick="App.mvEnd()">Finalizar el día</button></div>`;
}
function renderMV() {
  if (!UI.mv) return;
  const m = $('#modal'); if (!m.classList.contains('open')) return;
  const keep = m.scrollTop;
  m.innerHTML = `<button class="mclose" onclick="App.close()" aria-label="Cerrar">${ic('x')}</button>${mvHtml()}`;
  m.scrollTop = keep;
}
function openMV(k) {
  if (k == null || k < 0) k = activeK();
  if (k < 0) { toast('Hoy no es un día de tu viaje'); return; }
  UI.mv = { k, mode: 'main' };
  if (!live().sim && geoStatus() === 'idle') startGeo();
  openModal('', 'pop mvmodal'); renderMV(); $('#modal').scrollTop = 0;
}
// La pantalla de hoy: tarjeta en Inicio y en Mi viaje
// v58.48: en Inicio se va cuando el día de hoy está libre (ninguna visita cargada); en Mi viaje sigue estando, porque es la entrada al Modo Viaje de ese día,
// y en simulación también (lleva «Terminar simulación»).
function liveBarHtml() {
  if (noTrip()) return '';
  const js = todayJourneys(), L = live();
  if (!js.length) return '';
  if (UI.tab === 'home' && !L.sim && js.every(j => !stopsOf(j.k).length)) return '';
  const k = activeK(), stops = stopsOf(k), nd = stops.filter(s => markOf(k, s.root)).length;
  return `<div class="livebar ${L.sim ? 'sim' : ''}"><span class="lbic">${ic('navigation', 20)}</span>
    <div class="grow"><b>${L.sim ? 'Simulación · ' : ''}Hoy · ${esc(dlabC(k))}</b><small>${dayEnded(k) ? 'Día terminado' : stops.length ? `${nd} de ${stops.length} visitas hechas` : 'Día libre'}${L.sim ? ' · son las ' + fmt(nowInfo().min) : ''}</small></div>
    <button class="btn sm" onclick="App.mv()">Abrir</button></div>${L.sim ? `<p class="livestop"><button class="link sm" onclick="App.simStop()">Terminar simulación</button></p>` : ''}`;
}
function renderLiveBar() { const el = $('#livebar'); if (el) el.innerHTML = liveBarHtml(); }
// Cada 30 s: el reloj avanza (próxima reserva, atraso, tarjeta de hoy)
setInterval(() => {
  if (document.hidden) return;
  renderNextBook(); renderLiveBar();
  const a = document.activeElement;
  if (UI.mv && !(a && a.id === 'simt')) renderMV();
}, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { renderNextBook(); renderLiveBar(); if (UI.mv) renderMV(); } });


// Cuentas: la pantalla de ingreso, la cuenta en Perfil, cerrar sesión y eliminar la cuenta
const AUI = createAuthUI({ auth, openModal, closeModal, toast, openDialog });
window.App = {
  ...AUI.handlers,
  // La «F» de arriba (con o sin viaje) y «Mi cuenta» de Ajustes: con cuenta llevan a Perfil; sin cuenta abren el ingreso
  profileTop() { UI.profBack = null; if (auth.current()) App.tab('profile'); else AUI.handlers.authOpen(); },
  // v58.15 · Ajustes en dos niveles: la primera pantalla (p = null) o el tema elegido (cuenta, app, moneda, ayuda)
  setPage(p) { UI.setPage = p || null; renderPanel(); $('#pbody').scrollTop = 0; },
  // Ajustes → Cuenta → «Mi cuenta», «Mis viajes» o «Preferencias de viaje»: abren Perfil y su flecha vuelve a Cuenta. Sin cuenta, «Mi cuenta» abre el ingreso (como la «F»)
  cuentaGo(k) {
    if (k === 'account' && !auth.current()) { AUI.handlers.authOpen(); return; }
    UI.profBack = 'cuenta';
    if (k === 'account') App.tab('profile'); else App.profileGo(k);
  },
  profBack() { UI.profBack = null; UI.tab = 'settings'; UI.setPage = 'cuenta'; renderBadges(); renderPanel(); $('#pbody').scrollTop = 0; },
  // Ajustes → «Mis viajes» y «Preferencias de viaje»: abren Perfil (también sin cuenta) y dejan a la vista la parte pedida (id), sin tener que buscarla
  profileGo(id) {
    App.tab('profile');
    const el = document.getElementById(id), body = $('#pbody');
    if (!el || !body) return;
    // Si lo pedido ya está pegado al título (sin cuenta, «Mis viajes» es lo primero), no se desplaza: así el título «Tu perfil de viaje» no se esconde
    const titulo = body.querySelector('.pagehead'), tope = titulo ? titulo.getBoundingClientRect().bottom : body.getBoundingClientRect().top;
    // (v58.15: si llegaste desde Cuenta, la flecha de volver queda pegada arriba: lo pedido se deja justo debajo de ella, sin taparlo)
    const flecha = body.querySelector('.pagehead.back'), margen = flecha ? flecha.getBoundingClientRect().height + 8 : 8;
    if (el.getBoundingClientRect().top - tope > 40) body.scrollTop += el.getBoundingClientRect().top - body.getBoundingClientRect().top - margen;
  },
  // Cambiar de sección (Inicio, Mapa, Mi viaje, Entradas, Ajustes). «explore» y «walks» (nombres viejos) llevan al Mapa
  // «Planificación manual» con el viaje ya creado: a mano, directo al mapa (sin preferencias)
  organize() { closeModal(true); App.tab('map'); toast(HINT_MANUAL, 4200); },
  tab(t, portada = false) {   // portada: ir a Inicio sin retomar lo que había quedado esperando
    if (t === 'explore' || t === 'walks') { UI.exTab = t === 'walks' ? 'walks' : 'places'; t = 'map'; }
    if (t === 'dest' && noTrip()) { planTrip(); return; }
    if (THINK) return;   // se está armando el itinerario
    if (isMobile() && t === 'map' && UI.tab === 'map' && UI.resumeWz === 'map') { if (UI.sheet) { UI.sheet = false; renderPanel(); } return; }   // ya se está en el Mapa, señalando el alojamiento: se sigue
    // v58.70: con una pantalla de crear el viaje o del asistente a la vista, queda esperando; si no, «Inicio» retoma la que había quedado
    // (en la computadora no: ahí una ventana abierta tapa las secciones, y todo sigue como estaba)
    const deInicio = portada || UI.tab === 'home' || UI.tab === 'dest', f = pausar();
    if (f) { UI.volver = deInicio && t === 'home' ? null : f; UI.origen = null; }
    if (isMobile() && document.body.classList.contains('conbarra')) closeModal(true);   // (las que no son de crear el viaje, como explorar o sumar una ciudad, se cierran)
    const sigue = t === 'home' && !deInicio ? UI.volver : null; if (t === 'home') UI.volver = null;
    UI.resumeWz = null;                     // si te vas a otra sección, ya no se vuelve a «Planificación inteligente»
    if (t === 'settings') UI.setPage = null;   // v58.15: «Ajustes» de la barra siempre muestra la primera pantalla
    UI.tab = t; UI.sheet = false; UI.backTab = null;
    if (t !== 'dest') { UI.hotelEditing = false; cancelHotelSearch(); }
    if (t !== 'map') noSenalarHotel();   // (un lugar propio a medio cargar sigue esperando: no se guarda hasta «Guardar lugar», y se perdería lo escrito)
    renderBadges(); renderPanel(); $('#pbody').scrollTop = 0;
    if (t === 'map') [60, 320].forEach(ms => setTimeout(resizeMap, ms));
    if (sigue === 'wiz' && wzPausado()) openWizard(); else if (sigue === 'new' && NT && NT.vista) ntSeguir();
  },
  // celular: la lista de Explorar se abre sobre el mapa (y se cierra con la manija o la X)
  // v58.71: «Buscar en Explorar» (el aviso de los restaurantes de «Mi viaje»): la lista entera, sin filtros, en la parte de los restaurantes
  restGo() {
    UI.q = ''; UI.xf = emptyX(); App.tab('explore'); if (isMobile()) App.sheet(true);
    const g = $('#elist [data-cat="restaurante"]'), b = $('#pbody'); if (g && b) b.scrollTop += g.getBoundingClientRect().top - b.getBoundingClientRect().top - 8;
  },
  restOk() { RTIP = true; try { localStorage.setItem(RTIP_KEY, '1'); } catch (e) { /* sin lugar: queda cerrado hasta cerrar la app */ } const e = $('#restip'), b = $('#pbody'); if (e) e.remove(); if (b) { b.tabIndex = -1; b.focus({ preventScroll: true }); } },
  sheet(v) { UI.sheet = !!v; if (v) { UI.tab = 'map'; renderPanel(); $('#pbody').scrollTop = 0; } renderBadges(); },
  exTab(k) { UI.exTab = k; renderPanel(); $('#pbody').scrollTop = 0; },
  openDay(d) { UI.tab = 'trip'; UI.sheet = false; UI.backTab = null; App.view(d); $('#pbody').scrollTop = 0; },
  // «Ver en el mapa» de un día: en el celular lleva a la sección Mapa con ese día elegido
  dayMap(d) {
    if (isMobile()) { UI.tab = 'map'; UI.sheet = false; UI.backTab = null; }
    App.view(d);
    if (isMobile()) [60, 320, 700].forEach(ms => setTimeout(resizeMap, ms));
  },
  editPref: openPrefEdit,
  savePref,
  search(v) { UI.q = v; if (UI.near) renderNear(); else renderExploreList(); },
  filter(k) {
    S.filters[k] = !S.filters[k]; if (S.filters[k]) S.onlyTrip = false;   // prender un filtro es pedir ver esos lugares
    afterFilterChange();
  },
  filterShow(k) { if (S.onlyTrip) S.filters[k] = false; App.filter(k); },   // «Ver en el mapa» (Explorar): con «Solo mi viaje» figura apagado y tocarlo lo prende
  filterAll(on) { for (const f of FILTERS) S.filters[f.key] = on; if (on) S.onlyTrip = false; afterFilterChange(); },
  onlyTrip() {   // Mapa: «Solo mi viaje» ↔ «Ver otros lugares»
    S.onlyTrip = !S.onlyTrip;
    if (S.onlyTrip && UI.sel && !daysOf(UI.sel).length) UI.sel = null;   // el lugar marcado no está en el viaje: se esconde como los demás
    afterFilterChange();
  },
  filterMenu() { UI.filtersOpen = !UI.filtersOpen; renderFilters(); },
  // v58.54 · Estaciones de transporte público en el mapa: el botón las muestra u oculta todas; cada fila de los filtros, un medio
  trToggle() { S.tr.on = !S.tr.on; save(); renderFilters(); renderMap({ plans: mapPlans() }); toast(S.tr.on ? 'Estaciones a la vista: acercá el mapa para verlas' : hayEstDelViaje() ? 'Estaciones ocultas: quedan las que usa tu viaje' : 'Estaciones ocultas'); },
  trFilter(k) { if (!GRUPOS_TR.some(g => g.k === k)) return; S.tr[k] = !S.tr[k]; save(); renderFilters(); renderMap({ plans: mapPlans() }); },
  _estaciones() { return drawnStations(); },          // (pruebas) las estaciones que tiene ahora el mapa
  _irAEstacion(nombre) { return goToStation(nombre); },   // (pruebas) lleva el mapa a una estación y dice dónde quedó en la página
  // (pruebas) v58.55: los tramos de un día con la línea que se les encontró, y el resumen del día (estaciones usadas, km hasta las estaciones)
  _rutas(d) { const p = PLANS[d]; return p && p.sim ? [...p.sim.steps.map(x => x.leg), p.sim.back].filter(Boolean).map(l => ({ modo: l.mode, min: l.min, label: l.label || '', r: rutaDeTramo(l, jCity(d), prof()), est: l.estKm || 0, capped: !!l.capped })) : null; },   // v58.58: est y capped, lo que decidió el armado
  _rutasDia(d) { const p = PLANS[d]; return p && p.sim ? rutasDelDia(p.sim, jCity(d), prof()) : null; },
  togglePanel() { setCollapsed(!UI.collapsed); },
  // lista ↔ mapa
  hover(id) {
    if (UI.hover === id) return;
    UI.hover = id;
    if (id) pedirRutaPaseo(BY_ID[id]);
    highlight();
  },
  select(id) {
    if (UI.walkFrom) { handleItemClick(id, true); return; }   // eligiendo el destino de una caminata propia
    const it = BY_ID[id]; if (!it) return;
    if (UI.sel === id) UI.sel = null;
    else { UI.sel = id; pedirRutaPaseo(it); showItem(it); toMapScreen(); }
    syncRows(); highlight();
  },
  clearSel() { if (UI.sel) { UI.sel = null; syncRows(); highlight(); } },
  // ubicación, Cerca de mí, próxima reserva y Modo Viaje
  locate() {
    UI.pin = true;
    const me = getMe();
    if (me) { setMe(me); flyMe(me); if (geoStatus() !== 'on' && !isFake()) startGeo(); return; }
    GEO_FLY = true; startGeo(); toast('Buscando tu ubicación…');
  },
  near() { UI.near = !UI.near; if (UI.near && !getMe()) startGeo(); else if (!UI.near) maybeStopGeo(); renderNear(); },
  nearCenter() { const c = getCity(S.trip.city).center; setFake({ lat: c[1], lng: c[0] }); UI.near = true; renderNear(); },
  nearReal() { setFake(null); if (!getMe()) startGeo(); renderNear(); },
  nextBook() { const b = nextBooking(); if (!b) return; if (b.kind === 'ticket') openTicket(b.id); else App.tab('dest'); },
  mv() { openMV(); },
  mvGps() { UI.pin = true; startGeo(); renderMV(); },
  mvDone(r) { mvMark(r, 'done'); },
  mvSkip(r) { mvMark(r, 'skip'); },
  mvUndo(r) {
    const k = UI.mv && UI.mv.k; if (k == null) return;
    setMark(k, r, null); if (lastOf(k) === r) setLast(k, null);
    save(); renderLiveBar(); renderMV();
  },
  mvRecalc() {
    const k = UI.mv && UI.mv.k; if (k == null) return;
    const r = liveRecalc(k); save(); renderMV(); okToast(`Recalculé lo que falta desde las ${fmt(nowInfo().min)}`); mvOffer(k, r.bad);
  },
  mvEnd() {
    const k = UI.mv && UI.mv.k; if (k == null) return;
    const left = pendingOf(k).length, go = () => { setEnded(k, true); save(); renderLiveBar(); renderMV(); $('#modal').scrollTop = 0; };
    if (left) openDialog({ icon: ic('flag', 26), title: '¿Finalizar el día?', text: `Te quedan ${left} visita${left > 1 ? 's' : ''} sin marcar: van a figurar como «sin visitar».`, yes: 'Finalizar', no: 'Seguir', onYes: go });
    else go();
  },
  mvReopen() { const k = UI.mv && UI.mv.k; if (k == null) return; setEnded(k, false); save(); renderLiveBar(); renderMV(); },
  mvMove(csv) { if (live().sim) { toast(SIM_NOMOVE, 4200); return; } UI.mv = { k: UI.mv.k, mode: 'move', roots: csv.split(',') }; renderMV(); $('#modal').scrollTop = 0; },
  mvBack() { UI.mv.mode = 'main'; renderMV(); },
  mvMoveTo(k2) {
    if (live().sim) { toast(SIM_NOMOVE, 4200); return; }
    const k = UI.mv.k, all = UI.mv.roots;
    // se vuelve a comprobar acá (no solo al mostrar la lista): una visita con entrada de ese día no se mueve sin gestionar la reserva
    const kept = all.filter(r => hasTicketToday(r, k)), roots = all.filter(r => !hasTicketToday(r, k));
    const snap = JSON.stringify({ a: S.assign, m: S.live });
    for (const r of roots) {
      const old = getAssign(r, k);
      if (!getAssign(r, k2)) S.assign.push({ uid: uid(), id: r, day: k2, ...(old && old.outside ? { outside: true } : {}), ...(old && old.time ? { time: old.time } : {}), ...keepPause({ pause: groupPause(k, r) }) });   // conserva «solo por fuera», la hora que elegiste y la pausa de después
      removeAssign(r, k); setMark(k, r, null);
    }
    refresh();
    if (!dayEnded(k)) liveRecalc(k);
    UI.mv.mode = 'main'; UI.mv.roots = null;
    if (!save()) { const o = JSON.parse(snap); S.assign = o.a; S.live = o.m; refresh(); renderMV(); return; }
    renderLiveBar(); renderMV();
    const note = kept.length ? ` ${kept.length === 1 ? 'Una visita tiene' : kept.length + ' visitas tienen'} entrada de hoy y no se movió: revisá la reserva.` : '';
    if (!roots.length) toast('Esas visitas tienen entrada para hoy: no se pasan solas a otro día.' + (kept.length ? ' Revisá la reserva en «Entradas».' : ''), 4500);
    else okToast((roots.length === 1 ? `Pasé «${BY_ID[roots[0]].name}» al ${dlab(k2)}` : `Pasé ${roots.length} lugares al ${dlab(k2)}`) + '.' + note, note ? 5000 : undefined);
  },
  simStart() {
    const p = PLANS[0], d0 = p && p.order.length ? Math.floor(p.sim.dayStart / 5) * 5 : 9 * 60;
    startSim(d0); save(); renderPanel(); renderNextBook(); openMV(activeK()); okToast(`Simulación: hoy es el ${dlab(0)}`);
  },
  simStop() { stopSim(); save(); if (UI.mv) closeModal(true); refresh(); okToast('Terminó la simulación: tu viaje quedó como estaba', 3600); },
  simTime(v) { if (!/^\d{1,2}:\d{2}$/.test(v || '')) return; setSimMin(hm(v)); save(); renderMV(); renderNextBook(); renderLiveBar(); },
  simAdd(m) { setSimMin(Math.min(24 * 60 - 1, nowInfo().min + m)); save(); renderMV(); renderNextBook(); renderLiveBar(); },
  ticket: openTicket,
  printTicket() { window.print(); },
  qrOpen() {   // solo el QR, a toda la pantalla
    const q = document.querySelector('.tkmodal .qr svg'); if (!q) return;
    $('#qrbig').innerHTML = q.outerHTML; $('#qrfull').classList.add('open');
  },
  qrClose() { $('#qrfull').classList.remove('open'); },
  daySheet(where) { openDaySheet(where); },
  dayGo(v) { closeModal(true); App.view(v); },   // (no se llama pickDay: ese nombre ya lo usa Entradas para elegir el día de una reserva)
  view(v) {
    if (typeof v === 'number' && jCity(v) !== S.trip.city) { switchCity(jCity(v)); if (UI.cityFilter) UI.cityFilter = jCity(v); }   // un día de otra ciudad: el mapa va a esa ciudad
    UI.view = v; UI.walkOpen = null; if (typeof v === 'number') UI.ticketDay = v; refresh({ fit: true });
  },
  // v58.50: el resumen de la caminata del viaje (se abre desde la etiqueta de km de «Tu itinerario»)
  walkSummary() {
    const t = tripWalk(); if (!t.dias) return;
    // el día más caminado puede ser un día de cambio de ciudad (dos jornadas, una fecha): se nombran las ciudades de las jornadas con visitas, porque el total es de todas
    const mx = t.max, donde = mx ? dlab(mx.d) + (isMulti() ? ' · ' + listTxt([...new Set(mx.ds.map(d => cityName(jCity(d))))]) : '') : '';
    const row = (k, lab, val, sub) => `<div class="wsrow" data-k="${k}"><span class="wsl">${lab}${sub ? `<small>${sub}</small>` : ''}</span><b>${val}</b></div>`;
    openModal(`<h2>${ic('footprints', 20)} Caminata del viaje</h2>
      <div class="wsum">${row('total', 'Total del viaje', fmtTotal(t.total))}${row('promedio', 'Promedio por día', fmtTotal(t.promedio), `${t.dias} ${t.dias === 1 ? 'día' : 'días'} con visitas`)}${mx ? row('max', 'Día más caminado', fmtTotal(mx.total), `${esc(donde)} · ${fmtDay(tripDate(mx.d))}`) : ''}</div>
      <p class="small wsnote">${PLANS.some(p => p.order.length && visto(walkOf(p.sim).estaciones) > 0) ? 'Incluye traslados a pie, paseos, un mínimo estimado de 200 m por lugar visitado y lo que se camina hasta las estaciones (estimado).' : 'Incluye traslados a pie, paseos y un mínimo estimado de 200 m por lugar visitado.'} En museos grandes, parques y excursiones se camina más.</p>
      ${mx ? `<button class="btn block wsgo" onclick="App.close();App.view(${mx.d})">Ver el ${dlab(mx.d)}</button>` : ''}`, 'pop');
  },
  // v58.50: abre o cierra el desglose de «A pie» del día, sin volver a dibujar el itinerario
  walkToggle(d) {
    UI.walkOpen = UI.walkOpen === d ? null : d;
    const bd = $('#walkbd'), bt = $('.statcard .scwalk'), on = UI.walkOpen === d;
    if (bd) bd.hidden = !on;
    if (bt) bt.setAttribute('aria-expanded', String(on));
  },
  cityMenu: openCityMenu,
  cityFilter(c) {
    UI.cityFilter = c;
    if (c) { switchCity(c); UI.view = 'all'; goToCity(); }
    else if (typeof UI.view === 'number') UI.view = 'all';
    save(); refresh({ fit: !!c });
  },
  showCity(id) { switchCity(id); if (UI.cityFilter) UI.cityFilter = id; UI.view = 'all'; closeModal(); save(); goToCity(); refresh({ fit: true }); },
  // ciudades y fechas (ctx 'trip' = viaje actual, 'new' = viaje nuevo que se está armando)
  legDates(ctx, id) { const l = legsFor(ctx).find(x => x.id === id); if (l) openCalendar({ ctx, legId: id, city: l.city, s: l.start, e: l.end }); },
  // v58.62: «Agregar otra ciudad» abre directo en el país de la última ciudad elegida («← Países» lleva a los demás). Desde «N días sin destino» (afterId: la ciudad
  // anterior a esos días) abre en el país de esa ciudad, y el calendario, en el mes de esos días.
  legAdd(ctx, afterId) {
    const legs = legsFor(ctx), gap = afterId ? tripGaps(legs).find(g => g.after === afterId) : null;
    const base = gap ? legs.find(l => l.id === gap.after) : (ctx === 'new' && NT && legs.find(l => l.id === NT.last)) || [...legs].sort((a, b) => a.start.localeCompare(b.start)).pop();
    CCTRY = base ? getCity(base.city).country : null;
    openCityPicker(false, ctx, true, false, { ref: gap ? gap.start : null });
  },
  legMenu(id) { rvMenu(id); },
  legChange(id) {   // «Cambiar ciudad» en «Revisá tu viaje»: se elige otra ciudad (abre en el país de la que estaba) y quedan las mismas fechas
    const l = NT && NT.legs.find(x => x.id === id); if (!l) return;
    CCTRY = getCity(l.city).country;
    openCityPicker(false, 'new', true, false, { replace: id });
  },
  legRemove(ctx, id) {
    const legs = legsFor(ctx), l = legs.find(x => x.id === id); if (!l || legs.length < 2) return;
    if (ctx === 'new') { NT.legs = NT.legs.filter(x => x.id !== id); openNewTripLegs(); return; }
    const n = S.assign.filter(a => { const j = jour(a.day); return j && j.legId === id; }).length;
    openDialog({ icon: ic('trash-2', 22), title: 'Quitar ciudad', danger: true,
      text: `¿Querés quitar <b>${esc(cityName(l.city))}</b> (${fmtRange(l)}) de tu viaje?${n ? `<br><span class="small">Se quitan los ${n} lugar(es) que marcaste ahí. Las entradas compradas no se borran.</span>` : ''}`,
      yes: 'Sí, quitar', no: 'No, volver',
      onYes: () => { const tkIn = ticketsInTrip(); editLegs(legs2 => { legs2.splice(legs2.findIndex(x => x.id === id), 1); }); afterLegsChange(); refresh({ fit: true }); toast(`${cityName(l.city)} quitada del viaje`); tkOutNote(tkIn); } });
  },
  calPick(iso) {
    const c = CAL; if (!c) return;
    c.err = '';
    if (!c.s || c.e) { c.s = iso; c.e = null; }
    else if (iso < c.s) { c.s = iso; }
    else c.e = iso;
    renderCalendar();
  },
  calMonth(n) { if (n < 0 && !canGoBack(CAL.month, todayIso())) return; const [y, m] = CAL.month.split('-').map(Number), d = new Date(y, m - 1 + n, 1); CAL.month = isoOf(d).slice(0, 7); renderCalendar(); },
  calOk,
  calBack() {
    const c = CAL; CAL = null;
    if (c.ctx === 'new') { if (NT.legs.length) openNewTripLegs(); else openCityPicker(NT.first, 'new', true); }
    else { closeModal(); resumeWizard('ventana'); }
  },
  newTripLegs() { openNewTripLegs(); },
  async startTrip() {
    if (!NT || !NT.legs.length || NT.busy) return;
    const nt = NT; nt.busy = true;   // v58.8: las ciudades del viaje se bajan antes de empezarlo (y un segundo toque no lo empieza dos veces)
    const otra = () => {   // «Reintentar»: si mientras bajaban se fue a otra sección, primero se vuelve a «Revisá tu viaje»
      if (NT === nt && nt.vista) App.planTrip();
      if (NT === nt && !nt.vista) App.startTrip();
    };
    const ok = (await needCities({ trip: { legs: nt.legs } }, { retry: otra })).ok;
    nt.busy = false;
    if (!ok || NT !== nt || nt.vista) return;   // nt.vista (v58.70): mientras bajaban se fue a otra sección; al volver, «Continuar» sigue ahí
    nt.first = noTrip();   // si mientras tanto entró otro viaje, este va aparte: nunca lo pisa
    if (!S.onboarded) S.onboarded = true;   // el primer viaje: desde acá ya hay un viaje de verdad
    finishNewTrip(NT.legs, null);
  },
  open(id, fly) { handleItemClick(id, fly); },
  close() { const f = recorrido(); if (f === 'new' && (isMobile() || NT.espera)) ntPausar(); closeModal(); if (!resumeWizard('ventana')) salirDeInicio(f); },   // si la ventana se había abierto desde «Planificación inteligente» (el calendario), se vuelve al mismo paso
  renderPop(id) { renderPopDays(id); },
  pickDay(id, d) {
    if (noTrip()) { askTrip('Elegí tus destinos y fechas para marcar este lugar en un día.'); return; }
    const days = daysOf(id);
    if (days.includes(d)) { removeAssign(id, d); save(); refresh(); if (BY_ID[id]) renderPopDays(id); else closeModal(); okToast(`Quitado del ${dlab(d)}`); return; }
    if (days.length) { renderPopDays(id, { d }); return; }
    addAssign(id, d); afterAssignChange(id, d);
  },
  confirmDup(id, d, mode) {
    let pz = {};   // v58.52: al mover el lugar a otro día, la pausa de después va con él
    if (mode === 'move') { pz = keepPause(S.assign.find(a => a.id === id && cleanPause(a.pause))); S.assign = S.assign.filter(a => a.id !== id); }
    addAssign(id, d); Object.assign(S.assign[S.assign.length - 1], pz); afterAssignChange(id, d);
  },
  unassignAll(id) {
    const it = BY_ID[id];
    if (it.custom) { deleteCustomWalk(id); save(); closeModal(); refresh(); okToast('Paseo a pie eliminado'); return; }
    S.assign = S.assign.filter(a => a.id !== id); save(); refresh(); renderPopDays(id); okToast('Quitado de tu viaje');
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
      const offerOut = canOutside(BY_ID[id]);   // «Visita exterior» solo en lo que se ve de verdad por fuera (un museo no)
      openDialog({ icon: ic('lock', 22), title: 'No se puede entrar a esa hora',
        text: `<b>${esc(BY_ID[id].name)}</b>: ${closedWhy}.<br><span class="small">No se guardó el cambio. Elegí otro horario${offerOut ? ', o dejalo como «Visita exterior»' : ''}.</span>`,
        yes: 'Elegir otro horario', no: offerOut ? 'Visita exterior' : '', onYes: again, onDismiss: again,
        onNo: offerOut ? () => { const b = getAssign(id, d); if (!b) return; b.outside = true; UI.askTime = { id, d, value: v }; afterOptChange(id); App.saveTime(id, d); } : null });
      return;
    }
    const ov = findOverlap(id, iso(tripDate(d)), v, a.outside);
    if (ov) {   // no se guarda: vuelve al horario que se quiso poner, marcado, para elegir uno nuevo
      UI.askTime = { id, d, value: v, err: true };
      if (OPEN_ID) renderPopDays(OPEN_ID);
      warnOverlap(id, ov, () => { const el = $('#tm_' + d); if (el) { el.focus(); try { el.showPicker && el.showPicker(); } catch (e) { /* algunos navegadores no abren el selector sin un clic */ } } });
      return;
    }
    a.time = v; delete a.after; UI.askTime = null; afterOptChange(id); toast(`${dlab(d)}: ${BY_ID[id].name} a las ${v}`);
  },
  // quitar un lugar de un día (con confirmación)
  // Pasar al otro día lo que no entra en su horario (botón «Mover al Día N» de la tarjeta del día): no se ofrece para lo que tiene entrada u horario fijado
  fitMove(id, d, k) {
    const a = getAssign(id, d), it = BY_ID[id];
    if (!a || !it || a.time || S.tickets.some(t => t.placeId === id && dIdx(t.date, t.placeId) === d)) return;
    if (getAssign(id, k)) { toast(`${it.name} ya está en el ${dlab(k)}`); return; }
    if (tx(() => { a.day = k; delete a.after; })) { refresh(); okToast(`${it.name}: pasó al ${dlab(k)}`); }
  },
  // Un lugar que quedó dos veces el mismo día (solo pasa con una copia o un enlace viejos): queda una sola visita
  dedupe(id, d) {
    const it = BY_ID[id]; let did = false;
    // (v58.52: la visita que queda conserva la pausa que ese lugar tenía en el día: la que usaba el armado)
    if (tx(() => { const pz = groupPause(d, id); did = dedupeDay(d, id); const a = did && getAssign(id, d); if (a) { if (pz) a.pause = pz; else delete a.pause; } }) && did) { refresh(); okToast(`${it ? it.name : 'El lugar'}: quedó una sola visita en el ${dlab(d)}`); }
  },
  askRemove(id, d) {
    const it = BY_ID[id]; if (!it) return;
    const tk = S.tickets.some(t => t.placeId === id && dIdx(t.date, t.placeId) === d);
    openDialog({ icon: ic('trash-2', 22), title: 'Quitar del día', danger: true,
      text: `¿Estás seguro de que querés quitar <b>${esc(it.name)}</b> del <b>${dlab(d)}</b>?${tk ? '<br><span class="small">Tu entrada comprada para ese día no se cancela: sigue en la pestaña Entradas.</span>' : ''}`,
      yes: 'Sí, quitar', no: 'No, volver',
      onYes: () => { const name = it.name; removeAssign(id, d); save(); refresh(); okToast(`${name} quitado del ${dlab(d)}`); } });
  },
  dlg(ans) { closeDialog(ans); },
  clearTime(id, d) { const a = getAssign(id, d); if (a) delete a.time; afterOptChange(id); toast('Hora quitada: la app elige la mejor'); },
  clearAfter(id, d) { const a = getAssign(id, d); if (a) delete a.after; afterOptChange(id); toast('Listo: la app elige el mejor momento del día'); },
  setOutside(id, d, v) {
    const a = getAssign(id, d); if (!a) return;
    if (!v) {
      const why = entryBlock(BY_ID[id], d, a.time);
      if (why) {   // cerrado ese día o a esa hora: no se puede elegir «Entrar»
        openDialog({ icon: ic('lock', 22), title: 'No se puede entrar',
          text: `<b>${esc(BY_ID[id].name)}</b>: ${why}.<br><span class="small">${a.time ? 'Cambiá el horario para poder entrar, o dejalo como visita exterior.' : 'Elegí otro día para poder entrar, o dejalo como visita exterior.'}</span>`,
          yes: a.time ? 'Cambiar el horario' : 'Entendido', no: a.time ? 'Dejar como visita exterior' : '',
          onYes: a.time ? () => { const r = rootOf(BY_ID[id]); if (OPEN_ID !== r.id) openItem(r.id); App.askTime(id, d); } : null });
        return;
      }
      delete a.outside;
    } else a.outside = true;
    afterOptChange(id); toast(v ? `${BY_ID[id].name}: visita exterior (~${OUTSIDE_MIN} min)` : `${BY_ID[id].name}: visita interior`);
  },
  walkFrom(id) { if (noTrip()) { askTrip('Elegí tus destinos y fechas para crear paseos a pie.'); return; } UI.walkFrom = id; UI.pickHotel = false; UI.pickPlace = false; closeModal(); toMapScreen(true); renderBanner(); toast('Ahora tocá en el mapa el lugar de destino'); },
  // v58.52 · pausas entre lugares (la ventana y las filas del día). La pausa por horario de antes ya no se crea ni se cambia: solo se elimina (cutRemove)
  pauseAdd(d) {
    const p = PLANS[d], gaps = p ? dayGaps(p.sim.steps) : [];
    if (!gaps.length) { toast('Sumá al menos dos lugares a este día para poner una pausa entre ellos.', 4200); return; }
    pauseOpen(d, (gaps.find(g => !groupPause(d, g.id)) || gaps[0]).id);   // arranca en el primer hueco libre
  },
  pauseEdit(d, id) { if (getAssign(id, d)) pauseOpen(d, id); },
  // al elegir otro hueco: si ya tiene pausa se cargan sus datos (y se ofrece quitarla); si se viene de una pausa a un hueco libre, los campos vuelven a empezar
  pausePick(id) {
    if (!PZ) return;
    const has = groupPause(PZ.d, id), m = $('#pz_min'), n = $('#pz_name');
    if (has) { m.value = String(has.m); n.value = has.n || ''; } else if (PZ.fromPause) { m.value = '30'; n.value = ''; }
    PZ.id = id; PZ.fromPause = !!has;
    $('#pz_tag').textContent = has ? 'Cambiar la pausa' : 'Agregar una pausa';
    $('#pz_del').hidden = !has;
  },
  pauseApply() {
    if (!PZ) return;
    const sel = document.querySelector('#modal input[name=pz_gap]:checked'), id = sel ? sel.value : PZ.id;
    const p = cleanPause({ m: +($('#pz_min') || {}).value, n: ($('#pz_name') || {}).value });
    if (!p || !getAssign(id, PZ.d)) { closeModal(); return; }
    PZ.id = id; PZ.m = p.m; PZ.n = p.n || '';
    const r = pauseTrial(PZ.d, id, p.m);
    if (r && r.lost.length) { PZ.trial = r; pauseWarn(); return; }   // se pierde algo: antes de guardar se avisa y se da a elegir
    pauseSave(PZ.d, id, p);
  },
  pauseDel() { if (PZ) pauseSave(PZ.d, PZ.id, null); },
  pauseBack() { if (PZ) { PZ.trial = null; pauseForm(); } },
  pauseKeep() { if (PZ) pauseSave(PZ.d, PZ.id, cleanPause({ m: PZ.m, n: PZ.n })); },
  pauseBest() { if (PZ && PZ.trial) pauseSave(PZ.d, PZ.id, PZ.trial.best ? cleanPause({ m: PZ.trial.best, n: PZ.n }) : null); },
  pauseOut() {
    if (!PZ || !PZ.trial) return;
    const outs = pauseOuts(PZ.d, PZ.id, PZ.m, PZ.trial.lost);
    if (outs) pauseSave(PZ.d, PZ.id, cleanPause({ m: PZ.m, n: PZ.n }), outs);
  },
  // desde la fila del día: dejarla en la duración recomendada o quitarla (m = 0), o pasar a «solo por fuera» lo que hoy hace perder
  pauseSet(d, id, m) { const cur = groupPause(d, id); if (cur) pauseSave(d, id, m ? cleanPause({ m, n: cur.n }) : null); },
  pauseOutside(d, id) {
    const x = PLANS[d] && dayPauses(d, PLANS[d]).find(y => y.id === id && y.active), outs = x && pauseOuts(d, id, x.m, x.lost);
    if (outs) pauseSave(d, id, cleanPause({ m: x.m, n: x.n }), outs);
  },
  cutRemove(d) { setCut(d, null); save(); refresh({ fit: true }); okToast(`${dlab(d)}: sin pausa`); },
  createWalk(from, to, d) {
    const cw = { id: 'cw-' + Date.now().toString(36), from, to };
    S.customWalks.push(cw); registerCustomWalk(cw); addAssign(cw.id, d);
    requestRoute([BY_ID[from], BY_ID[to]]);
    if (!save()) return; closeModal(); refresh(); okToast(`Paseo a pie agregado al ${dlab(d)}`);
    // se abre el lugar de destino con la hora a la que llegás caminando, como sugerencia de hora de inicio
    const st = PLANS[d] && PLANS[d].sim.steps.filter(s => rootOf(s.it).id === cw.id).pop();
    const fromStep = PLANS[d] && PLANS[d].sim.steps.find(s => rootOf(s.it).id === from);
    const arr = st ? st.end : (fromStep ? fromStep.end : 600) + BY_ID[cw.id].visit;
    UI.arrive = { id: to, d, from, time: fmt(Math.min(23 * 60 + 55, Math.ceil(arr / 5) * 5)) };
    openItem(to, true);
  },
  useArrival() {
    const A = UI.arrive; if (!A) return;
    if (!daysOf(A.id).includes(A.d)) { addAssign(A.id, A.d); save(); refresh(); }
    UI.askTime = { id: A.id, d: A.d, value: A.time };
    renderPopDays(A.id);
    App.saveTime(A.id, A.d);
    const a = getAssign(A.id, A.d);
    if (a && a.time === A.time) { UI.arrive = null; renderPopDays(A.id); }
  },
  arriveDismiss() { const id = UI.arrive && UI.arrive.id; UI.arrive = null; if (id) renderPopDays(id); },
  lightbox: openLightbox,
  lbClose: closeLightbox,
  lbGo,
  phScroll(n) { const el = $('#photos'); if (el) el.scrollBy({ left: n * el.clientWidth / 2, behavior: 'smooth' }); },
  deleteWalk(id) { deleteCustomWalk(id); save(); closeModal(); refresh(); okToast('Paseo a pie eliminado'); },
  cancelModes() { const was = UI.pickHotel || UI.walkFrom || UI.pickPlace, wasPlace = UI.pickPlace, wasHotel = !!UI.pickHotel; UI.pickHotel = false; UI.walkFrom = null; UI.pickPlace = false; renderBanner(); if (was) backFromMap(); if (wasPlace && PL) openPlaceForm(); if (wasHotel) resumeWizard(); },
  legPref(key, mode) { if (['walk', 'transit', 'taxi', 'auto'].includes(mode)) S.legPrefs[key] = mode; else delete S.legPrefs[key]; save(); refresh(); },
  moveInput,
  // (pruebas) v58.56: los tramos de un día con su precio de taxi (null si no hay) y las líneas de taxi del presupuesto
  _taxi(d) { const p = PLANS[d]; return p && p.sim ? [...p.sim.steps.map(x => x.leg), p.sim.back].filter(Boolean).map(l => ({ modo: l.mode, min: l.min, forzado: !!l.forced, precio: precioTaxi(jCity(d), l.straight, S.budget.people || 1) })) : null; },
  _taxiLineas() { return taxiLines(); },
  // (pruebas) lo que mira el tope de entradas del asistente en un día, por persona, y lo que suma el taxi de ese día: el taxi no entra en lo primero
  _gastoEntradas(d) { return { entradas: dayEntryPP(d), taxi: taxiLines().filter(l => l.day === d).reduce((a, l) => a + l.amount, 0) }; },
  // (viaje de una ciudad) mover la llegada manteniendo la cantidad de días, o cambiar la cantidad de días
  setStart(v) {
    if (!v) return;
    const tkIn = ticketsInTrip();
    editLegs(legs => { const dv = daysBetween(legs[0].start, v); legs.forEach(x => { x.start = addDaysIso(x.start, dv); x.end = addDaysIso(x.end, dv); }); });
    const n = fixClosed(); afterLegsChange(); refresh(); if (n) toast(`${n} lugar(es) cierran en esos días: pasaron a «Visita exterior»`, 4200);
    tkOutNote(tkIn);
  },
  setDays(n) {
    const tkIn = ticketsInTrip();
    editLegs(legs => { const l = legs[legs.length - 1]; l.end = addDaysIso(l.start, Math.max(0, legLen(l) - 1 + (n - S.trip.days))); });
    afterLegsChange(); refresh({ fit: true }); tkOutNote(tkIn);
  },
  dropOutside() { S.assign = S.assign.filter(a => a.day < S.trip.days); save(); refresh(); },
  searchHotel() {
    const l = S.trip.legs.find(x => x.id === hotelCtx()); if (!l) return;
    const q = ($('#hq').value || '').trim();
    if (q.length < 3) return toast('Escribí la dirección o el nombre del hotel');
    cancelHotelSearch();                                   // una búsqueda nueva reemplaza a la anterior (y corta su pedido)
    const id = HSEARCH, ctl = new AbortController(), legId = l.id, c = getCity(l.city);
    HCTL = ctl;
    $('#hres').innerHTML = '<div class="small">Buscando…</div>';
    // ¿Sigue vigente esta búsqueda? (no se buscó otra cosa, no se cambió de ciudad ni de pantalla)
    const vigente = () => id === HSEARCH && hotelCtx() === legId && !!$('#hres');
    geocode(q, c, { signal: ctl.signal }).then(list => {
      if (!vigente()) return;
      HCTL = null; HRES = list; HRES_FOR = { id, leg: legId };
      $('#hres').innerHTML = list.length ? list.map((r, i) => `<button class="hopt" onclick="App.chooseHotel(${i})">${ic('map-pin')} ${esc(r.label)}</button>`).join('')
        + (list.some(r => r.src === 'maptiler') ? '<div class="small">© MapTiler © OpenStreetMap contributors</div>' : '')   // el crédito que pide MapTiler
        : `<div class="small">No se encontraron resultados para esta dirección. Probá con calle, número y "${esc(c.name)}".</div>`;
    }).catch(e => {
      if ((e && e.code === 'cancelada') || !vigente()) return;
      HCTL = null;
      $('#hres').innerHTML = hotelSearchError(e && e.code);
    });
  },
  chooseHotel(i) {
    const f = HRES_FOR, l = f && S.trip.legs.find(x => x.id === f.leg);
    if (!f || f.id !== HSEARCH || hotelCtx() !== f.leg || !l) { toast('Esa búsqueda ya no está vigente. Buscá de nuevo.'); return; }
    const r = cleanPlace(HRES[i]);                         // el resultado se controla de nuevo justo antes de guardarlo
    if (!r) { toast('Ese resultado no sirve. Probá con otro o señalá el alojamiento en el mapa.'); return; }
    const guardar = () => {
      if (!S.trip.legs.includes(l)) return;
      const h = { lat: r.lat, lng: r.lng, label: r.label.split(',').slice(0, 3).join(',') };
      if (wzSubIs('hotel')) { const q = $('#hq'); WZ.sub.sel = h; WZ.sub.q = q ? q.value : ''; wzRender(true); return; }   // en el asistente queda elegido; se guarda con «Guardar alojamiento»
      l.hotel = h;
      cancelHotelSearch(); UI.hotelEditing = false; noSenalarHotel(); save(); refresh({ fit: l.city === S.trip.city }); okToast('Alojamiento guardado');
    };
    const c = getCity(l.city), km = c && c.center ? kmBetween(r, { lat: c.center[1], lng: c.center[0] }) : 0;
    if (km > FAR_KM) {                                     // un resultado de otra ciudad o país: se pregunta antes de guardarlo
      openDialog({ icon: ic('map-pin', 26), title: '¿Usar este alojamiento?', yes: 'Sí, usarlo', no: 'Elegir otro', onYes: guardar,
        text: `<b>${esc(r.label.split(',').slice(0, 2).join(','))}</b> queda a unos ${Math.round(km)} km del centro de ${esc(cityName(l.city))}. ¿Querés usarlo igual?` });
      return;
    }
    guardar();
  },
  // «Agregar» / «Cambiar» el alojamiento de una ciudad: abre la búsqueda en su tarjeta
  hotelEdit(id) {
    cancelHotelSearch(); noSenalarHotel(); UI.hotelEditing = id; renderPanel();
    const q = $('#hq'); if (q) { q.scrollIntoView({ block: 'center' }); q.focus({ preventScroll: true }); }
  },
  hotelCancel() { cancelHotelSearch(); noSenalarHotel(); UI.hotelEditing = false; renderPanel(); },
  // desde Inicio (resumen o «Siguiente paso»): va a la primera ciudad que no tiene alojamiento
  hotelNext() {
    const l = [...S.trip.legs].sort((a, b) => a.start.localeCompare(b.start)).find(x => !x.hotel);
    cancelHotelSearch();
    UI.tab = 'dest'; UI.sheet = false; UI.backTab = null; UI.hotelEditing = l ? l.id : false;
    renderBadges(); renderPanel(); $('#pbody').scrollTop = 0;
    if (l) { const q = $('#hq'); if (q) { q.scrollIntoView({ block: 'center' }); q.focus({ preventScroll: true }); } }
  },
  pickHotel(id) {
    cancelHotelSearch();
    const l = S.trip.legs.find(x => x.id === id) || curLeg();
    if (l && l.city !== S.trip.city) { switchCity(l.city); if (UI.cityFilter) UI.cityFilter = l.city; UI.view = 'all'; save(); goToCity(); refresh({ fit: true }); }
    UI.pickHotel = l ? l.id : true; UI.walkFrom = null; UI.pickPlace = false; toMapScreen(true); renderBanner(); toast(isMobile() ? 'Tocá en el mapa donde está tu alojamiento' : 'Hacé clic en el mapa');
  },
  clearHotel(id) { const l = S.trip.legs.find(x => x.id === id); if (l) l.hotel = null; cancelHotelSearch(); noSenalarHotel(); UI.hotelEditing = false; save(); refresh(); },
  // revisión de caminatas (?revisar)
  auditRetry() { AUDIT_LIST.forEach(x => { if (routeInfo(x.pts).state === 'failed') forgetFail(x.pts); }); if (AUDIT_DRAW) AUDIT_DRAW(); },
  async diagCopy() {
    const el = $('#diagtxt'); if (!el) return;
    if (await copyText(el.textContent)) toast('Diagnóstico copiado: pegalo en el chat');
    else { const r = document.createRange(); r.selectNodeContents(el); const g = getSelection(); g.removeAllRanges(); g.addRange(r); toast('No pude copiarlo solo: quedó seleccionado, copialo vos'); }
  },
  auditCopy() {
    const show = () => { const b = $('#auditcopy'); if (b) { b.innerHTML = `<textarea class="audittxt" readonly rows="8"></textarea>`; const t = b.querySelector('textarea'); t.value = AUDIT_TXT; t.select(); } };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(AUDIT_TXT).then(() => toast('Resultados copiados: pegalos en el chat'), show);
    else show();
  },
  wizard: openWizard,
  wzNext,
  wzBack,
  wzSub(name, arg) { wzSubOpen(name, arg); },
  wzSave: wzSubSave,
  wzMov(open) { WZ.movOpen = !!open; },
  wzAdv(open) { WZ.advOpen = !!open; },
  // paso 2: marcar un día, abrirlo en la lista, y sus horas (k) o las del horario general (pre 'wg'). Lo que se toca vale en el momento.
  wzDayOn(k, on) { const d = WZ.days[k]; if (!d) return; d.on = !!on && !d.skipped; wzDayDraw(k); },
  wzDayAb(k) {
    const d = WZ.days[k]; if (!d || d.skipped) return;
    if (WZ.abre.has(d.ref)) WZ.abre.delete(d.ref); else WZ.abre.add(d.ref);
    wzDayDraw(k);
    const w = wzDayEl(k); if (w && WZ.abre.has(d.ref)) w.scrollIntoView({ block: 'nearest' });
  },
  wzTime(pre, f, el, k) {
    const h = pre === 'wg' ? WZ.gen : WZ.days[k]; if (!h) return;
    if (f === 'fill') { if (!el.value) el.value = h.fillFrom; h.fillAt = el.value; }
    else if (f === 'from') { const rec = !el.value; if (rec) el.value = fmt(INICIO_RECOMENDADO); h.from = Math.min(FROM_MAX, hm(el.value)); if (rec) h.rf = true; else delete h.rf; }   // un campo vaciado vuelve a la hora recomendada
    else { h.hard = !!el.value; if (h.hard) h.until = hm(el.value); delete h.ru; wzTopePinta(pre, h, k); }   // vacío = sin límite. Lo que se cambia a mano deja de ser «recomendado»
    if (f !== 'until' && h.ru) { const i = $(`#${pre}_until${wzSfx(k)}`); h.until = wzTopeRec(h); if (i) i.value = fmt(h.until); }   // la de terminar, si nadie la tocó, acompaña a un arranque tarde
    if (pre === 'wg') wzGenPinta(); else wzDayTouch(k);
  },
  // v58.71: el primer toque en «Terminar antes de las», si no tiene límite, lo pone en una hora de la que partir (v58.72: la recomendada). «mousedown»: ver trFields
  wzTope(ev, pre, k) {
    const h = pre === 'wg' ? WZ.gen : WZ.days[k], i = $(`#${pre}_until${wzSfx(k)}`);
    // una hora a medio escribir no se pisa mientras se la escribe; si quedó a medias y se salió del campo, ya dice «Sin límite» y se propone de nuevo
    if (!h || !i || i.value || (ev && ev.button) || (document.activeElement === i && i.validity && i.validity.badInput)) return;
    h.until = wzTopeRec(h); h.hard = true; h.ru = true; i.value = fmt(h.until);
    wzTopePinta(pre, h, k); if (pre === 'wg') wzGenPinta(); else wzDayTouch(k);
  },
  wzSinTope(pre, k) {
    const h = pre === 'wg' ? WZ.gen : WZ.days[k], i = $(`#${pre}_until${wzSfx(k)}`); if (!h) return;
    h.hard = false; delete h.ru; if (i) i.value = '';
    wzTopePinta(pre, h, k); if (pre === 'wg') wzGenPinta(); else wzDayTouch(k);
    const f = pre === 'wg' ? $('#wg_lim') : $('#wd_gen_' + k); if (f) f.focus({ preventScroll: true });   // el botón que se tocó ya no está (no al campo de la hora: en el teléfono abriría su selector)
  },
  // «Completar / Replanificar» y «Usar horario general» de un día
  wzDayF(k, f, v) {
    const d = WZ.days[k]; if (!d) return;
    if (f === 'mode') { d.mode = v === 'fill' ? 'fill' : 'redo'; d.fillAt = d.fillFrom; if (d.own && d.ru) d.until = wzTopeRec(d); }   // al volver a «Completar» se repone la hora en que terminan tus visitas
    else if (f === 'gen') {    // su horario propio arranca con las horas del general; si el día arranca tan tarde que esa hora de terminar no alcanza, con una que sí
      d.own = !v; const g = WZ.gen; d.from = g.from; d.hard = g.hard; d.until = g.until; delete d.rf; delete d.ru; if (g.rf) d.rf = true; if (g.ru) d.ru = true;
      if (d.own && wzConTope(d) && (d.ru || wzDayError(d))) { d.until = wzTopeRec(d); d.ru = true; }   // (la puso la app: no es una hora elegida)
    }
    wzDayDraw(k);
  },
  wzDates() { if (S.trip.legs.length === 1) App.wzCal(S.trip.legs[0].id); else wzSubOpen('dates'); },
  wzCal(id) { if (!S.trip.legs.some(l => l.id === id)) return; wzLeave('cal'); App.legDates('trip', id); },   // el calendario de siempre; al confirmar o cancelar se vuelve al paso 2
  // alojamiento
  wzLeg(id) { if (wzSubIs('hotel') && S.trip.legs.some(l => l.id === id)) { WZ.sub.leg = id; WZ.sub.sel = null; WZ.sub.edit = false; WZ.sub.q = ''; wzRender(); } },
  wzHotelEdit() { if (wzSubIs('hotel')) { WZ.sub.edit = true; wzRender(true); const q = $('#hq'); if (q) q.focus({ preventScroll: true }); } },
  wzHotelClear() {
    const s = wzSubIs('hotel') ? WZ.sub : null, l = s && S.trip.legs.find(x => x.id === s.leg); if (!l || !l.hotel) return;
    const antes = l.hotel; l.hotel = null;
    if (!save()) { l.hotel = antes; return; }
    wzRefresh(); wzRender(true); okToast('Alojamiento quitado');
  },
  wzHotelMap() { const s = wzSubIs('hotel') ? WZ.sub : null; if (!s || !s.leg) return; const id = s.leg; wzLeave('map'); closeModal(true); App.pickHotel(id); },
  // paso 3: interruptores y contadores
  wzToggle(f, on) {
    if (f === 'walks') { WZ.walks = !on ? false : tripCities().some(wzQuierePaseos) ? null : true;   // volver a prenderlo es volver a lo que dicen los intereses
      const b = $('#wzwalkn'); if (b) b.innerHTML = wzWalkBox(); }
  },
  wzStepN(f, d) {
    const box = document.querySelector(`.wzstepper[data-f="${f}"]`); if (!box) return;
    const min = +box.dataset.min, max = +box.dataset.max, lim = wzSubIs('lim') ? WZ.sub : null;
    const cur = f === 'paseo' ? WZ.walkN : lim ? lim.per[f] : null; if (cur == null) return;
    const v = Math.max(min, Math.min(max, cur + (d > 0 ? 1 : -1)));
    if (f === 'paseo') WZ.walkN = v; else lim.per[f] = v;
    box.querySelector('output').textContent = v;
    box.querySelector('[data-d="-1"]').disabled = v <= min; box.querySelector('[data-d="1"]').disabled = v >= max;
  },
  wzStrict(v) { if (wzSubIs('lim')) WZ.sub.strict = !!v; },
  // imprescindibles y lugares a excluir
  wzPickCity(c) { if (!wzSubIs('pick') || !tripCities().includes(c)) return; WZ.sub.city = c; WZ.sub.cat = 'all'; WZ.sub.q = ''; wzRender(); },
  wzPickCat(c) { if (!wzSubIs('pick')) return; WZ.sub.cat = c; wzPickPaint(); },
  wzPickQ(v) { if (!wzSubIs('pick')) return; WZ.sub.q = String(v || ''); wzPickPaint(); },
  wzPick(id, on) {
    if (!wzSubIs('pick') || !BY_ID[id]) return;
    const s = WZ.sub; if (on) s.set.add(id); else s.set.delete(id);
    const row = document.querySelector(`#${s.kind}box .mrow input[value="${id}"]`); if (row) row.closest('.mrow').classList.toggle('on', !!on);
    wzPickTabs();
  },
  // «Marcar todos» / «Quitar todos»: sobre lo que está a la vista
  wzPickMany(on) { if (!wzSubIs('pick')) return; const s = WZ.sub; for (const it of wzPickVis(s)) { if (on) s.set.add(it.id); else s.set.delete(it.id); } wzPickPaint(); },
  // excursiones
  wzExc(id, on) { if (!wzSubIs('exc') || !BY_ID[id]) return; if (on) WZ.sub.set.add(id); else WZ.sub.set.delete(id); wzExcMark(); },
  wzExcNone() { if (!wzSubIs('exc')) return; WZ.sub.set.clear(); wzExcMark(); },
  // tope diario por persona
  wzCapMode(m) { if (!wzSubIs('cap')) return; WZ.sub.mode = m === 'max' ? 'max' : 'none'; wzRender(true); if (m === 'max') { const i = $('#w_cap'); if (i) i.focus({ preventScroll: true }); } },
  wzCapIn(v) { if (!wzSubIs('cap')) return; WZ.sub.val = String(v || ''); const g = $('#wzcapgrp'); if (g) g.textContent = wzCapGroup(v); },
  runWizard,
  thinkSkip() { if (THINK) { THINK.stop = true; const b = THINK.el.querySelector('.th-skip'); if (b) b.disabled = true; } },
  early(d) { openEarly(d); },
  clearStart(d) { const r = refOfK(d); if (!r || !S.starts || S.starts[r.ref] == null) return; const prev = S.starts[r.ref], h0 = S.autoPrefs.hours; delete S.starts[r.ref]; if (h0) S.autoPrefs.hours = forgetStart(h0, r.ref); if (!save()) { S.starts[r.ref] = prev; if (h0) S.autoPrefs.hours = h0; return; } refresh(); okToast('Hora de inicio quitada'); },
  clearLimit(d) { const r = refOfK(d); if (!r || !S.limits[r.ref]) return; const prev = S.limits[r.ref], h0 = S.autoPrefs.hours; delete S.limits[r.ref]; if (h0) S.autoPrefs.hours = forgetLimit(h0, r.ref); if (!save()) { S.limits[r.ref] = prev; if (h0) S.autoPrefs.hours = h0; return; } refresh(); okToast('Límite quitado'); },   // v58.49: el asistente tampoco lo vuelve a poner
  earlyCat(c) { if (EARLY) { EARLY.cat = c; renderEarly(); } },
  earlyAdd(id) {
    if (!EARLY || !BY_ID[id]) return;
    const d = EARLY.d, c = earlyCands(d, EARLY.queue.fuera).find(x => x.it.id === id);
    const add = () => {
      addAssign(id, d); fixClosed();
      if (!save()) return;
      refresh(); okToast(`Agregado al ${dlab(d)}: ${BY_ID[id].name}`, 2200);
      renderEarly();
    };
    // una excepción a tus límites solo se aplica si la aceptás, mostrando antes la consecuencia
    if (c && c.over.length) openDialog({ icon: ic('triangle-alert', 22), title: 'Pasa tus límites', text: `Si agregás <b>${esc(BY_ID[id].name)}</b>, ${esc(c.over.join(' y '))}. ¿Querés agregarlo igual?`, yes: 'Agregar igual', no: 'No agregar', onYes: add });
    else add();
  },
  earlyDone() {
    const q = EARLY ? EARLY.queue : []; EARLY = null; closeModal();
    if (q.length) { q.shift(); setTimeout(() => askEarly(q), 250); }
  },
  trOpen: openTransfer, trSave, trDelete, trSkip, trAuto, trLive, trTocar,
  budget: openBudget, bItem, bSave, bDel, bAmount, bPeople, setCur, bRates, bTog,
  // v39: compartir, sin conexión y copia de seguridad
  share: openShare, shHotel(on) { SH.hotel = !!on; }, shPdf: sharePdf, shText: shareText, shLink: shareLink,
  async shCopy() { const ta = $('#shUrl'); if (ta) ta.select(); toast(await copyText(SH.link) ? 'Enlace copiado' : 'No pude copiarlo: mantené apretado el texto para copiarlo'); },
  async shSend() { try { await navigator.share({ title: tripTitle(), url: SH.link }); } catch (e) { /* cancelado */ } },
  shImport: importShared, shClose() { VW = null; clearHash(); closeModal(true); },
  appInfo: openAppInfo, bkSave: () => saveBackup(), bkSaveFull: () => saveBackup(null, true), dlFile, bkChoose: chooseBackup, bkSaveSel: saveBackupSel, bkPick: pickBackup,
  async offRefresh() {
    toast('Actualizando…', 6000);
    const x = await refreshOffline();
    const MSG = { 'al-dia': 'Listo: la app está al día y completa en tu teléfono', incompleto: `No pude completar la app: faltan ${x.falta || 'algunos'} archivos. Probá de nuevo con mejor conexión`, fallo: 'No pude bajar la versión nueva completa: sigue la anterior, que funciona. Probá de nuevo con mejor conexión', tarda: 'La versión nueva todavía se está bajando: probá de nuevo en un rato', 'sin-red': 'No pude actualizar: revisá tu conexión', 'sin-sw': 'Todavía no se preparó para usar sin internet: abrí la app con conexión y esperá unos segundos', 'sin-respuesta': 'No pude comprobar lo guardado: probá de nuevo', 'otra-version': 'Ya hay una versión nueva guardada' };
    if (x.r === 'actualizada' || x.r === 'otra-version') { toast('La versión nueva ya está guardada'); openDialog({ icon: ic('refresh-cw', 26), title: 'Hay una versión nueva', text: 'Ya quedó guardada completa en tu teléfono. Recargá la app para usarla. Tus viajes no se tocan.', yes: 'Recargar', no: 'Después', onYes: () => location.reload() }); }
    else toast(MSG[x.r] || MSG['sin-respuesta'], x.r === 'al-dia' ? 2600 : 5200);
    drawOffline(); appCardLoad();
  },
  async offClear() { await clearViewed(); const ok = await clearRoutes(); toast(ok ? 'Borré el mapa y las fotos guardados' : 'No pude borrar los trazados guardados. Probá de nuevo.'); drawOffline(); },
  offReset() { openDialog({ icon: ic('refresh-cw', 26), danger: true, title: '¿Restablecer lo guardado?', text: 'Se borra todo lo guardado para usar sin conexión y se vuelve a preparar la próxima vez que abras la app con internet. Tus viajes no se tocan.', yes: 'Restablecer', no: 'Cancelar', onYes: async () => { await resetOffline(); const ok = await clearRoutes(); toast(ok ? 'Listo. Se vuelve a preparar al abrir la app con conexión.' : 'Restablecí lo demás, pero no pude borrar los trazados guardados. Probá de nuevo.', 4200); drawOffline(); appCardLoad(); } }); },
  get _plans() { return PLANS; },
  get _wz() { return WZ_LAST; },   // para revisar los recorridos calculados (pruebas)
  _early(d) { return earlyCands(d).map(c => c.it.id); },   // lo que se ofrecería sumar a un día que termina temprano (pruebas)
  // v58.53 · Caminatas 3: la ventana de los días que superan la preferencia de caminata
  excPick, excAll() { if (EXC) EXC.rows.filter(r => r.fix.ok).forEach(r => excPick(r.d, 'fix')); },
  // (pruebas) las filas de esa ventana para los días dados, como al terminar el armado: cuentan como «creadas en esta corrida» las entradas con `auto`
  _exceso(days, abrir = true, { must = [], spare = [], next = null, sum = '' } = {}) {
    const o = excOpts(days, must, spare);
    return abrir ? walkAsk(days, o, next || (() => {}), sum) : walkFixes(days, o);
  },
  // (pruebas) lo que sigue al terminar el armado, con estos datos: avisos (textos de la ventana «Itinerario listo») y los días «armados»
  _final(days, { head = '', avisos = [], must = [], spare = [] } = {}) { afterWizard({ head, avisos, chosen: new Set(days), pace: prof().pace, walkOpts: excOpts(days, must, spare) }); },
  _drawnLines(geo) { return drawnLines(geo); },   // geo (v58.67): con el tipo y los puntos de cada línea
  _walkLine(id) { return walkLine(id); },   // v58.21: la línea que dibuja el mapa para un paseo o un tramo (pruebas y hoja de paseos)
  // preferencias, ajustes y ciudad
  fitInput,
  savePrefs: pfSave,
  pfTab(t) { pfCapture(); PF.tab = t; renderPrefs(); },
  pfDirty() { if (PF) PF.dirty = true; },
  pfReset() { PF.drafts[PF.tab] = null; PF.dirty = false; renderPrefs(); },
  editTripPrefs() { openPrefs({ mode: 'edit', tab: S.trip.city }); },
  useGeneral() { delete S.cityPrefs[S.trip.city]; applyInterestFilters(S.prefs); save(); refresh(); okToast('Usando tus preferencias generales'); },
  newTrip() {
    const b = borrador(); if (!b) { planTrip(); return; }
    openDialog({ icon: ic('map-pin', 22), title: 'Tenés un viaje a medio armar', text: `<b>${esc(borradorTxt(b))}</b>. ¿Seguís con ese o empezás otro de cero?`, yes: 'Seguir con ese viaje', no: 'Empezar de nuevo', onYes: () => planTrip(), onNo: () => App.planNuevo(true), onDismiss: () => {} });
  },
  planTrip,
  planNuevo(ya) {   // «Empezar de nuevo» (ya: se acaba de preguntar)
    const b = borrador(), va = () => { NT = null; planTrip(); };
    if (!b || ya) va(); else preguntaDescartar(b, '¿Empezar de nuevo?', 'Empezar de nuevo', va);
  },
  planDescartar() { const b = borrador(); if (b) preguntaDescartar(b, '¿Descartar este viaje?', 'Descartar', () => { NT = null; UI.volver = null; renderPanel(); }); },
  atras: volverAtras,
  wizFree() { const c = $('#w_free'); WZ.free = !!(c && c.checked); if (!WZ.free) { WZ.outside = false; wizFreeNote(); return; } wizFreeNote(); askOutside(); },
  askOutside() { askOutside(); },
  async exploreCity(id) {
    if (!noTrip() || !getCity(id).ready || EXPLORING === id) return;
    if (!isLoaded(id)) {   // v58.8: la ciudad se baja antes de mostrarla (un segundo toque mientras baja no hace nada)
      EXPLORING = id; const r = await needCities({ trip: { legs: [{ city: id }] } }, { retry: () => App.exploreCity(id) }); EXPLORING = null;
      if (!r.ok || !noTrip()) return;
    }
    S.trip.legs[0].city = id; syncTrip();   // el viaje de ejemplo acompaña a la ciudad que se está mirando
    applyCity(S.trip.city); UI.sel = null; UI.hover = null; UI.q = ''; UI.view = 'all';
    applyInterestFilters(prof()); if (!save()) return; closeModal(true); goToCity(); refresh({ fit: true });
  },
  optToggle() {   // v58.16: despliega o pliega «¿Cómo optimizamos tu recorrido?» en el lugar (sin redibujar Mi viaje, así el foco del botón no se pierde)
    UI.optOpen = !UI.optOpen;
    const c = $('#optcard'), h = c && c.querySelector('.foldhead'), b = $('#optbody');
    if (c) c.classList.toggle('open', UI.optOpen);
    if (h) h.setAttribute('aria-expanded', UI.optOpen ? 'true' : 'false');
    if (b) b.hidden = !UI.optOpen;
  },
  cityFind(v) { PKQ = String(v == null ? '' : v); pkRender(); },
  cityClear() { const i = $('#citysearch'); PKQ = ''; if (i) { i.value = ''; i.focus(); } pkRender(); },   // la ✕ del buscador: borra, vuelve a la primera pantalla y deja el cursor ahí
  cityCountry(name) {   // tocar un país muestra sus ciudades (con su foto); «← Todos los países» vuelve a la lista
    CCTRY = name || null; PKQ = '';
    const q = $('#citysearch'); if (q) q.value = '';
    pkRender(); const m = $('#modal'); if (m) m.scrollTop = 0;
    pkCountryThumbs(); pkFocus();
  },
  calChange() {   // «Cambiar» en las fechas: vuelve a elegir la ciudad, en la pantalla de su país
    const c = CAL; if (!c) return; CAL = null;
    openCityPicker(PICK.first, c.ctx, true, false, { ref: c.ref });
  },
  // «Ver [ciudad] como destino» (ficha de una excursión que también es una ciudad): empieza un viaje nuevo a esa ciudad, con el calendario abierto
  // (v58.70: con un viaje a medio armar, la ciudad se suma a ese)
  destino(id) { const c = getCity(id); if (!c.ready || c.id !== id) return; const b = borrador(); if (b) { b.vista = { pant: 'pick', top: 0, pais: null, q: '', pick: {} }; } planTrip(); App.pickCity(id); if (b && b.legs.length) toast('Se suma al viaje que estás armando'); },
  pickCity(id) {
    if (!getCity(id).ready) return;
    CCTRY = getCity(id).country;   // si se cancela el calendario, se vuelve a las ciudades de ese país
    if (PICK.replace && PICK.ctx === 'new' && NT) {   // «Cambiar ciudad»: la ciudad cambia y las fechas quedan
      const l = NT.legs.find(x => x.id === PICK.replace);
      if (l) { l.city = id; NT.last = l.id; openNewTripLegs(); return; }
    }
    openCalendar({ ctx: PICK.ctx, city: id, ref: PICK.ref });
  },
  reset() { openTripMenu(activeTripId(), 'delete'); },
  tripMenu(id) { openTripMenu(id); },
  tripOpen(id) { switchToTrip(id); },
  tripRename() { openTripMenu(TM.id, 'rename'); setTimeout(() => { const i = $('#tname'); if (i) i.focus(); }, 60); },
  tripRenameOk() { const i = $('#tname'), ok = renameTrip(TM.id, i ? i.value : ''); closeModal(true); refresh(); if (ok) toast('Nombre guardado'); },
  tripDel() { openTripMenu(TM.id, 'delete'); },
  tripDup() {
    const id = duplicateTrip(TM.id, `${TM.name} (copia)`);
    closeModal(true);
    if (!id) { toast('No hay espacio para guardar otro viaje en este dispositivo.', 4200); return; }
    refresh(); toast('Viaje duplicado');
  },
  async tripDeleteOk() {
    const id = TM.id, was = id === activeTripId();
    if (was) {   // v58.8: las ciudades del viaje que pasa a abrirse (o París, si era el único) tienen que estar cargadas antes de borrar
      if (BUSY_DEL) return;
      BUSY_DEL = true; const need = await needCities(nextAfterRemove(id) || freshState(), { retry: () => App.tripDeleteOk() }); BUSY_DEL = false;
      if (!need.ok) return;
    }
    if (was) { S.customWalks.forEach(c => unregisterCustomWalk(c.id)); unregMine(S.myPlaces); }
    const undo = () => {   // no se pudo guardar el cambio: el viaje sigue como estaba
      if (was) { S.customWalks.forEach(registerCustomWalk); S.myPlaces.forEach(registerMyPlace); }
      closeModal(true); refresh(); toast('No pude eliminar el viaje: no hay espacio para guardar el cambio. No se borró nada.', 4600);
    };
    const res = removeTrip(id);
    if (res === false) { undo(); return; }
    if (res === 'last') {
      // era el único viaje: se empieza de cero (si no se puede guardar, no se borra nada)
      if (!resetState()) { undo(); return; }
      setTimeout(gcFiles, 300);
      syncTrip(); applyCity(S.trip.city); UI.view = 'all'; UI.ticketDay = 0; UI.tab = 'home'; UI.sheet = false; UI.sel = null; UI.hover = null; UI.cityFilter = null;
      otroViaje(); closeModal(true); refresh({ fit: true }); toast('Viaje eliminado');
      return;
    }
    setTimeout(gcFiles, 300);
    if (was) afterTripSwitch(); else { closeModal(true); refresh(); }
    toast('Viaje eliminado');
  },
  compare: (...a) => noTrip() ? askTrip('Elegí tus destinos y fechas para ver y reservar entradas.') : openCompare(...a),
  checkout: (...a) => noTrip() ? askTrip('Elegí tus destinos y fechas para reservar entradas.') : openCheckout(...a),
  ckTotal,
  buy: confirmBuy,
  manual: (...a) => noTrip() ? askTrip('Elegí tus destinos y fechas para registrar entradas.') : openManual(...a),
  saveManual,
  ticketDay(d) { UI.ticketDay = d; renderPanel(); },
  // v37: favoritos, filtros de la lista, lugares propios y notas
  fav(id) {
    const i = S.favs.indexOf(id), on = i < 0;
    if (on) S.favs.push(id); else S.favs.splice(i, 1);
    save();
    document.querySelectorAll(`.heart[data-id="${id}"]`).forEach(b => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Quitar de favoritos' : 'Agregar a favoritos'); });
    renderX(); if (UI.xf.fav) afterXChange();
    toast(on ? 'Agregado a favoritos: el armado automático lo prefiere' : 'Quitado de favoritos');
  },
  xf(k) {
    const x = UI.xf, items = ITEMS.filter(it => it.cat !== 'paseo');
    if (k === 'clear') UI.xf = emptyX();
    else if ((k === 'must' || k === 'acc') && !x[k] && !cityHas(items, k)) { toast(`Todavía no cargamos ${k === 'must' ? 'los imprescindibles' : 'la accesibilidad'} de ${cityName(S.trip.city)}. Se suman ciudad por ciudad.`, 4200); return; }
    else if (k === 'd1' || k === 'd2' || k === 'd3') x.dur = x.dur === k ? null : k;
    else x[k] = !x[k];
    if (S.onlyTrip && k !== 'clear' && (x[k] || x.dur === k)) { S.onlyTrip = false; save(); renderFilters(); requestRoutesForView(); }   // prender Favoritos, Gratis… es pedir ver esos lugares
    renderX(); afterXChange();
  },
  noteSave(id, v) {
    clearTimeout(App._nt); App._nt = setTimeout(() => { const t = cleanNote(v).trim(); if (t) S.notes[id] = t; else delete S.notes[id]; save(); }, 350);
  },
  placeNew() {
    if (noTrip()) { askTrip('Elegí tus destinos y fechas para agregar un lugar propio.'); return; }
    PL = { city: S.trip.city, name: '', cat: 'restaurante', lat: null, lng: null, visit: 60, price: null, note: '' };
    openPlaceForm();
  },
  placeEdit(id) {
    const p = S.myPlaces.find(x => x.id === id); if (!p) return;
    PL = { id, city: p.city, name: p.name, cat: p.cat, lat: p.lat, lng: p.lng, visit: p.visit || 60, price: p.price, note: p.note || '' };
    openPlaceForm();
  },
  plCat(k) { if (!PL) return; PL.cat = k; document.querySelectorAll('.plcat').forEach(b => { const on = b.dataset.k === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); },
  plPick() {
    if (!PL) return; syncPL();
    UI.pickPlace = true; UI.pickHotel = false; UI.walkFrom = null;
    closeModal(); toMapScreen(true); renderBanner(); toast(isMobile() ? 'Tocá en el mapa donde está el lugar' : 'Hacé clic en el mapa donde está el lugar');
  },
  plMe() {
    if (!PL) return; syncPL();
    const me = getMe();
    if (!me) { startGeo(); toast('Buscando tu ubicación… probá de nuevo en unos segundos', 3600); return; }
    PL.lat = me.lat; PL.lng = me.lng; openPlaceForm();
  },
  plCancel() { PL = null; closeModal(); },
  plSave() {
    if (!PL) return; syncPL();
    const name = cleanName(PL.name);
    if (!name) { toast('Escribí el nombre del lugar'); const e = $('#plName'); if (e) e.focus(); return; }
    if (PL.lat == null) { toast('Marcá dónde está el lugar'); return; }
    const pr = parseFloat(String(PL.price == null ? '' : PL.price).replace(',', '.'));
    const p = { id: PL.id || 'u' + Date.now().toString(36), city: PL.city, name, cat: PL.cat, lat: PL.lat, lng: PL.lng, visit: PL.visit || 60, price: pr >= 0 ? +pr.toFixed(2) : null, note: cleanNote(PL.note).trim() };
    const k = S.myPlaces.findIndex(x => x.id === p.id), isNew = k < 0, snap = begin();
    if (isNew) { S.myPlaces.push(p); if (!S.favs.includes(p.id)) S.favs.push(p.id); } else S.myPlaces[k] = p;   // un lugar propio arranca como favorito
    if (!commit(snap)) { toast('No se pudo guardar el lugar. Probá de nuevo.', 4200); return; }   // el formulario sigue abierto con lo que escribiste
    registerMyPlace(p); PL = null; closeModal(true); refresh();
    UI.sel = p.id; openItem(p.id, true); toast(isNew ? 'Lugar agregado. Elegí el día para sumarlo a tu viaje' : 'Cambios guardados');
  },
  placeDel(id) {
    const it = BY_ID[id]; if (!it || !it.mine) return;
    if (S.tickets.some(t => t.placeId === id)) { toast('Primero eliminá las entradas de este lugar'); return; }
    openDialog({ icon: ic('trash-2', 26), danger: true, title: '¿Eliminar este lugar?', text: `<b>${esc(it.name)}</b> se saca de tus días y de tu lista.`, yes: 'Eliminar', no: 'Cancelar', onYes: () => {
      if (!tx(() => { S.assign = S.assign.filter(a => a.id !== id); S.myPlaces = S.myPlaces.filter(p => p.id !== id); S.favs = S.favs.filter(f => f !== id); delete S.notes[id]; })) { toast('No se pudo eliminar el lugar: no se borró nada.', 4200); return; }
      if (UI.sel === id) UI.sel = null;
      unregisterMyPlace(id); closeModal(true); refresh(); toast('Lugar eliminado'); } });
  },
  delTicket(id) {
    const t = S.tickets.find(x => x.id === id); if (!t) return;
    const go = () => {
      const gone = ((S.tickets.find(x => x.id === id) || {}).files || []).map(f => f.id);
      if (!tx(() => { S.tickets = S.tickets.filter(x => x.id !== id); })) { closeModal(true); refresh(); toast('No se pudo eliminar la entrada: no se borró nada.', 4200); return; }
      gcFiles(gone); refresh(); toast('Entrada eliminada');
    };
    if ((t.files || []).length) openDialog({ icon: ic('trash-2', 26), danger: true, title: '¿Eliminar la entrada?', text: 'Se borran también sus archivos adjuntos de este dispositivo.', yes: 'Eliminar', no: 'Cancelar', onYes: go });
    else go();
  },
  tkFilter(f) { UI.tkFilter = f; renderTickets(); },
  tkUsed(id, reopen) {
    const t = S.tickets.find(x => x.id === id); if (!t) return;
    if (!tx(() => { const x = S.tickets.find(y => y.id === id); if (x) x.used = !x.used; })) return;
    const u = (S.tickets.find(y => y.id === id) || {}).used;
    if (UI.tab === 'tickets') renderTickets(); renderNextBook();
    if (reopen) openTicket(id); else toast(u ? 'Entrada marcada como utilizada' : 'Entrada marcada como pendiente');
  },
  async tkAttach(id, input) {
    const t = S.tickets.find(x => x.id === id); if (!t) return;
    const fs = [...input.files]; input.value = '';
    let bad = '';
    const added = [];
    for (const f of fs) { try { added.push(await putFile(f)); } catch (e) { bad = attachErr(f, e); } }
    if (added.length && !tx(() => { const x = S.tickets.find(y => y.id === id); if (x) (x.files = x.files || []).push(...added); })) {
      forgetUrls(added.map(f => f.id)); delFiles(added.map(f => f.id)).catch(() => {});   // nadie los usa todavía
      toast('No se pudo guardar el archivo: no se agregó nada.', 4200); return;
    }
    const cur = S.tickets.find(y => y.id === id); if (cur) renderFiles(cur);
    if (UI.tab === 'tickets') renderTickets();
    toast(bad || (added.length > 1 ? `${added.length} archivos guardados` : 'Archivo guardado'));
  },
  tkFileDel(id, fid) {
    const t = S.tickets.find(x => x.id === id), f = t && (t.files || []).find(x => x.id === fid); if (!f) return;
    openDialog({ icon: ic('trash-2', 26), danger: true, title: '¿Quitar el archivo?', text: `<b>${esc(f.name)}</b> se borra de este dispositivo.`, yes: 'Quitar', no: 'Cancelar',
      onYes: () => {
        if (!tx(() => { const x = S.tickets.find(y => y.id === id); if (x) x.files = (x.files || []).filter(z => z.id !== fid); })) { toast('No se pudo quitar el archivo: sigue guardado.', 4200); return; }
        gcFiles([fid]); const cur = S.tickets.find(y => y.id === id); if (cur) renderFiles(cur); if (UI.tab === 'tickets') renderTickets();
      } });
  },
  imgFull(fid) {
    urlOf(fid).then(u => { if (!u) return; $('#qrbig').innerHTML = `<img src="${u}" alt="Archivo adjunto">`; $('#qrfull').classList.add('open'); });
  },
  tkPay(id) {
    const t = S.tickets.find(x => x.id === id); if (!t) return;
    const v = parseFloat(String($('#tkPrice').value || '').replace(',', '.'));
    const cur = $('#tkCur').value, empty = String($('#tkPrice').value || '').trim() === '';
    if (!tx(() => {
      const x = S.tickets.find(y => y.id === id); if (!x) return;
      const prev = x.price > 0 ? { status: 'pagado', fx: x.fx, amount: x.price, cur: x.cur } : null;
      x.price = empty || !(v >= 0) ? null : +v.toFixed(2); x.cur = cur; x.pv = 2;           // vacío = no se sabe · 0 = gratis
      const fx = x.price > 0 ? fxFor(prev, { status: 'pagado', amount: x.price, cur }) : null; if (fx) x.fx = fx; else delete x.fx;
    })) return;
    if (UI.tab === 'tickets') renderTickets(); openTicket(id); toast('Importe guardado');
  },
  tkCal(id) {
    const t = S.tickets.find(x => x.id === id), e = t && ticketEvent(t); if (!e) return;
    saveIcs(`entrada-${slug((BY_ID[t.placeId] || {}).name || 'lugar')}-${t.date}.ics`, buildIcs([e]));
    toast('Listo: abrí el archivo para agregarlo al calendario');
  },
  tkCalAll() {
    const evs = S.tickets.filter(t => !t.used).map(ticketEvent).filter(Boolean);
    if (!evs.length) return toast('No hay entradas pendientes');
    saveIcs('entradas-belanco.ics', buildIcs(evs));
    toast(`Listo: ${evs.length} entrada${evs.length > 1 ? 's' : ''} para el calendario`);
  },
  manFiles(input) {
    let bad = '';
    for (const f of [...input.files]) {
      if (!kindOfFile(f)) bad = attachErr(f, new Error('tipo'));
      else if (f.size > MAX_MB * 1048576) bad = attachErr(f, new Error('tamaño'));
      else MF.push(f);
    }
    input.value = ''; renderMF(); if (bad) toast(bad);
  },
  manDrop(i) { MF.splice(i, 1); renderMF(); },
  qtyFix(el) { el.value = clampQty(el.value); },   // la cantidad de personas queda siempre entera, de 1 a 20
};

function handleItemClick(id, fly) {
  if (BY_ID[id] && BY_ID[id].virtual) id = rootOf(BY_ID[id]).id;
  if (UI.walkFrom) {
    const it = BY_ID[id];
    if (id === UI.walkFrom || it.path || it.custom || it.cat === 'excursion') { toast('Elegí otro lugar de la ciudad como destino'); return; }
    const from = UI.walkFrom; UI.walkFrom = null; renderBanner(); backFromMap();
    openNewWalk(from, id);
    return;
  }
  openItem(id, fly);
}

document.addEventListener('keydown', e => {
  if (lightboxOpen() && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { lbGo(e.key === 'ArrowLeft' ? -1 : 1); return; }
  if (e.key !== 'Escape' || THINK) return;
  if (lightboxOpen()) { closeLightbox(); return; }
  if (UI.sheet && !$('#modal').classList.contains('open') && !dialogOpen()) { App.sheet(false); return; }
  if ($('#qrfull').classList.contains('open')) { App.qrClose(); return; }
  if (dialogOpen()) { closeDialog(null); return; }
  const rvm = $('#modal.open .rvmenu:not([hidden])');   // v58.62: con el menú de tres puntos de «Revisá tu viaje» abierto, Esc cierra el menú (no la ventana, que se llevaba el viaje a medio armar)
  if (rvm) { const b = $('#rvmore_' + rvm.id.slice(7)); rvMenu(null); if (b) b.focus({ preventScroll: true }); return; }
  if ($('#modal').classList.contains('open')) { if (wzOpen()) { if (WZ.sub) wzBack(); else wzSalir(); } else App.close(); }   // en una subpantalla del asistente, Esc vuelve al paso
  else if (UI.filtersOpen) { UI.filtersOpen = false; renderFilters(); }
  else App.clearSel();
  App.cancelModes();
});
document.addEventListener('click', e => {
  if (UI.filtersOpen && !e.composedPath().some(el => el.id === 'filters')) { UI.filtersOpen = false; renderFilters(); }   // (composedPath: el menú se redibuja al marcar y el clic ya no 'está' dentro)
});

/* ---------------- celular: la lista de Explorar sobre el mapa ---------------- */
// En el celular el mapa solo se ve en la sección Mapa. La lista de Explorar sube desde abajo (como una hoja) y se cierra
// con la manija (tocándola o arrastrándola hacia abajo), con la X o al elegir un lugar.
const isMobile = () => window.matchMedia('(max-width: 900px)').matches;
// Lleva a la sección Mapa cuando algo necesita ver el mapa (marcar un lugar, elegir el alojamiento, el destino de un paseo a pie).
// keepBack: guarda de dónde venías para volver cuando termina
function toMapScreen(keepBack) {
  if (!isMobile() || (UI.tab === 'map' && !UI.sheet)) return;
  if (keepBack && UI.tab !== 'map') UI.backTab = UI.tab;
  const was = UI.tab; UI.tab = 'map'; UI.sheet = false;
  renderBadges(); if (was !== 'map') renderPanel();
  [60, 320].forEach(ms => setTimeout(resizeMap, ms));
}
function backFromMap() {
  if (!UI.backTab) return;
  UI.tab = UI.backTab; UI.backTab = null; UI.sheet = false;
  renderBadges(); renderPanel();
}
(function initGrab() {
  const g = $('#grab'), panel = document.querySelector('.panel');
  let d = null;
  g.addEventListener('pointerdown', e => {
    if (!isMobile() || e.button) return;
    try { g.setPointerCapture(e.pointerId); } catch (_) {}
    d = { y0: e.clientY, dy: 0 }; panel.classList.add('dragging');
  });
  g.addEventListener('pointermove', e => {
    if (!d) return;
    d.dy = Math.max(0, e.clientY - d.y0);
    panel.style.transform = `translateY(${d.dy}px)`;
  });
  const up = () => {
    if (!d) return;
    const x = d; d = null; panel.classList.remove('dragging'); panel.style.transform = '';
    if (x.dy < 6 || x.dy > 70) App.sheet(false);   // un toque o un arrastre hacia abajo: se cierra; si no, vuelve a su lugar
  };
  g.addEventListener('pointerup', up);
  g.addEventListener('pointercancel', () => { d = null; panel.classList.remove('dragging'); panel.style.transform = ''; });
  g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); App.sheet(false); } });
})();

/* ---------------- revisión de caminatas (abrir la app con ?revisar) ----------------
   Pide la ruta a pie de cada caminata de todas las ciudades con el servicio real y muestra cuáles están bien,
   cuáles la app tuvo que corregir sola (volvían sobre sus pasos) y cuáles siguen con problemas. */
async function openAudit(param) {
  // ?revisar=roma,londres revisa solo esas ciudades (por id o por nombre); ?revisar solo, todas (param es lo que vino después del «=»)
  const want = String(param || '').split(',').map(x => norm(x.trim())).filter(Boolean);
  const CS = CITIES.filter(c => c.ready && (!want.length || want.includes(c.id) || want.includes(norm(c.name))));
  await prepareState({ trip: { legs: CS.map(c => ({ city: c.id })) } });   // v58.8: la revisión mira las caminatas de todas esas ciudades: se bajan primero
  // v58.21: los paseos que traen su recorrido guardado (traza) no se piden: ya se controlaron al generarlos
  const todos = CS.flatMap(c => cityItems(c.id).filter(it => it.path && !it.virtual).map(it => ({ c, it, pts: ptsOf(it) })));
  const list = todos.filter(x => !x.it.traza), guardados = todos.length - list.length;
  // De a una caminata por vez: el servicio gratuito de rutas rechaza los pedidos si llegan muchos juntos.
  // Si una falla, se espera a que se pueda reintentar (sin mandar otras) y se vuelve a pedir esa misma.
  const GAP = 1200;
  let last = 0, timer = null;
  const feed = rows => {
    if (routeStatus().pending || Date.now() - last < GAP) return;
    const fails = rows.filter(x => x.r.state === 'failed');
    const next = fails.find(x => retryIn(x.pts) === 0) || (!fails.length && rows.find(x => x.r.state === 'none'));
    if (next) { last = Date.now(); requestRoute(next.pts); }
  };
  const ICON = { ok: ic('circle-check'), fixed: ic('wrench'), bad: ic('triangle-alert'), failed: ic('circle-x'), pending: ic('hourglass'), none: ic('hourglass') };
  const near = x => {   // puntos de la caminata (contados desde 1) cerca de donde la ruta repite
    const kx = 111320 * Math.cos(x.pts[0].lat * Math.PI / 180), ky = 110540;
    return x.pts.map((p, i) => x.r.at.some(([lng, lat]) => Math.hypot((lng - p.lng) * kx, (lat - p.lat) * ky) < 150) ? i + 1 : 0).filter(Boolean);
  };
  const nums = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1] : String(a[0]);
  const txt = x => {
    const r = x.r;
    if (r.state === 'ok') return `bien${r.rep > 0.02 ? ` (repite ${Math.round(r.rep * 1000)} m: cruces)` : ''}`;
    if (r.state === 'fixed') return `corregida sola: salteó ${r.fixed} punto${r.fixed > 1 ? 's' : ''} (repetía ${Math.round((r.rep0 || 0) * 1000)} m)`;
    if (r.state === 'bad') { const n = near(x); return `repite ${Math.round(r.rep * 1000)} m${n.length ? ` cerca de ${n.length > 1 ? 'los puntos' : 'el punto'} ${nums(n)} (de ${x.pts.length})` : ''}: hay que revisarla`; }
    if (r.state === 'failed') { const s = Math.ceil(retryIn(x.pts) / 1000); return s ? `el servicio de rutas está ocupado: reintento en ${s} s` : 'reintentando…'; }
    return r.state === 'pending' ? 'calculando…' : 'en espera';
  };
  const draw = () => {
    const el = $('#audit'); if (!el) { clearTimeout(timer); return; }
    const rows = list.map(x => ({ ...x, r: routeInfo(x.pts) }));
    feed(rows);
    const n = st => rows.filter(x => x.r.state === st).length, wait = n('pending') + n('none') + n('failed');
    AUDIT_TXT = rows.map(x => `${x.c.name} · ${x.it.id} · ${x.r.state}${x.r.state === 'bad' ? ` · repite ${Math.round(x.r.rep * 1000)} m · puntos ${near(x).join(',') || '?'} de ${x.pts.length}` : ''}${x.r.state === 'fixed' ? ` · salteó ${x.r.skipped.map(i => i + 1).join(',') || x.r.fixed} de ${x.pts.length} · repetía ${Math.round((x.r.rep0 || 0) * 1000)} m` : ''}`).join('\n');
    el.innerHTML = `<p class="auditsum">${wait ? `${ic('hourglass')} Faltan ${wait} de ${rows.length}… ` : `${ic('circle-check')} Listo. `}${n('ok')} bien · ${n('fixed')} corregidas solas · ${n('bad')} con problemas</p>
      ${guardados ? `<p class="small">${guardados} paseo${guardados > 1 ? 's traen' : ' trae'} su recorrido guardado: no hace falta pedirlo${guardados > 1 ? 's' : ''}.</p>` : ''}
      <div class="auditacts">${n('failed') ? `<button class="btn sm line" onclick="App.auditRetry()">${ic('repeat', 15)} Reintentar ahora</button>` : ''}<button class="btn sm line" onclick="App.auditCopy()">${ic('file-text', 15)} Copiar resultados</button></div>`;
    $('#auditlist').innerHTML = CS.map(c => `<h3>${esc(c.name)}</h3><ul class="auditlist">${rows.filter(x => x.c === c).map(x => `<li class="${x.r.state}">${ICON[x.r.state]} <b>${esc(x.it.name)}</b> <span class="small">${txt(x)}</span></li>`).join('')}</ul>`).join('');
    if (wait) timer = setTimeout(draw, 1000);
    AUDIT_DRAW = draw;
  };
  AUDIT_LIST = list;
  openModal(`<h2>${ic('search')} Revisión de caminatas</h2><p class="small">Pido la ruta a pie de cada caminata de todas las ciudades, de a una, y reviso que no vuelva sobre sus pasos. Tarda varios minutos: dejá esta ventana abierta.</p><div id="audit"></div><div id="auditcopy"></div><div id="auditlist"></div>`, 'wide');
  draw();
}
let AUDIT_TXT = '', AUDIT_LIST = [], AUDIT_DRAW = null;

/* ---------------- inicio ---------------- */
initMap($('#map'), {
  openItem: id => handleItemClick(id, false),
  onCityBubble: id => App.exploreCity(id),   // v58.15: un globo de ciudad (sin viaje) lleva a esa ciudad
  onLocate: () => App.locate(),
  onMapClick(p) {
    if (UI.pickPlace) { if (PL) { PL.lat = p.lat; PL.lng = p.lng; } UI.pickPlace = false; renderBanner(); backFromMap(); if (PL) openPlaceForm(); toast('Ubicación marcada'); return; }
    if (!UI.pickHotel) { App.clearSel(); return; }   // un clic en el mapa vacío desmarca el lugar marcado
    const hl = S.trip.legs.find(x => x.id === UI.pickHotel) || curLeg();
    hl.hotel = { lat: p.lat, lng: p.lng, label: 'Ubicación marcada en el mapa' };
    cancelHotelSearch(); UI.pickHotel = false; UI.hotelEditing = false; backFromMap(); save(); refresh(); okToast('Alojamiento marcado');
    resumeWizard();   // si se pidió desde «Planificación inteligente», se vuelve al paso 2
  },
});
window.addEventListener('resize', resizeMap);
window.addEventListener('resize', fondo);
setCollapsed(false);
upgradeBudget();   // gastos y entradas guardados con versiones anteriores pasan al formato nuevo (día estable, «no se sabe» ≠ gratis)
if (fixClosed()) save();   // lo guardado antes que ahora está cerrado a esa hora/día pasa a «Solo por fuera»
UI.tab = 'home';
// v58.15: «← Volver a la app» de los textos legales (Acerca de, Términos, Privacidad) abre Ajustes → Ayuda e información (?ir=ayuda); el parámetro no queda en la dirección
{ const q = new URLSearchParams(location.search); if (q.get('ir') === 'ayuda') { UI.tab = 'settings'; UI.setPage = 'ayuda'; q.delete('ir'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); } }   // (solo se quita «ir»: lo demás de la dirección, como ?revisar, se conserva)
refresh({ fit: S.assign.length > 0 });
// v58.8: si al abrir no bajó una ciudad del viaje, o el viaje usa una ciudad que esta versión no tiene, se avisa (la app ya arrancó y se puede usar)
if (arranque.failed.length) setTimeout(() => cityFail(arranque.failed, reloadCities), 700);
else if (arranque.unknown.length) setTimeout(unknownNotice, 700);
completeOrphans();
// v58.17 (A6): ?revisar pide la ruta a pie de cada caminata al servicio de rutas y gasta del cupo diario que compartimos entre todos: un enlace no puede hacerlo solo.
// Se pregunta primero; con «Cancelar», la ✕, Esc o tocando afuera no se pide nada. En cualquier caso la dirección queda sin «revisar» (no pregunta de nuevo al recargar).
if (/[?&]revisar\b/.test(location.search)) {
  const cuales = new URLSearchParams(location.search).get('revisar');
  setTimeout(async () => {
    const si = await preguntar({ icon: ic('search', 26), danger: true, title: '¿Revisar las caminatas?',
      text: 'Este enlace pide la ruta a pie de cada caminata de las ciudades, una por una. Tarda varios minutos y gasta del cupo diario de rutas que compartimos entre todos. Si no lo pediste vos, tocá «Cancelar».',
      yes: 'Revisar caminatas', no: 'Cancelar' });
    const u = new URL(location.href); u.searchParams.delete('revisar'); history.replaceState(null, '', u.pathname + u.search + u.hash);
    if (si) openAudit(cuales);
  }, 600);
}
// Si el teléfono no puede guardar (sin lugar, navegación privada…), se avisa: nunca se hace de cuenta que quedó guardado
let lastSaveWarn = 0;
onSaveState(un => { const b = $('#savebar'); if (b) b.classList.toggle('show', un); });
onSaveFail(() => { if (Date.now() - lastSaveWarn < 15000) return; lastSaveWarn = Date.now(); toast('No pude guardar: el dispositivo no tiene lugar. Liberá espacio o hacé una copia de seguridad (Ajustes → Aplicación).', 7000); });
// v58.17 (A6): ?nosw borra todo lo guardado para usar sin conexión: antes se pregunta (mismo cartel que «Restablecer» de Ajustes)
initOffline({ confirmar: () => preguntar({ icon: ic('refresh-cw', 26), danger: true, title: '¿Restablecer lo guardado?',
  text: 'Este enlace pide borrar todo lo guardado para usar sin conexión y volver a prepararlo. Tus viajes no se tocan. Si no lo pediste vos, tocá «Cancelar».', yes: 'Restablecer', no: 'Cancelar' }) });
warmCities([...new Set([...loadedIds(), ...tripEntries().flatMap(en => stateCities(tripState(en.id) || {}))])]);   // v58.8: las ciudades que están en uso y las de todos tus viajes quedan guardadas para abrirlas sin internet
// Cuenta: si quien ingresó o salió cambia (otra pestaña, sesión vencida o cerrada), la pantalla se actualiza
auth.onChange(() => { renderBadges(); if (UI.tab === 'profile' || UI.tab === 'settings') renderPanel(); });
auth.start();
onNetChange(netBar);
openSharedFromHash();
window.addEventListener('hashchange', openSharedFromHash);
// (sin viaje todavía: se entra a Inicio y se puede mirar la app; el recuadro de arriba lleva a elegir destino y fechas)
// la pantalla de inicio (logo + barra de carga, en index.html) se despide cuando ya está dibujada la primera pantalla
// (se espera un instante a las rutas guardadas, para que los horarios no cambien delante de tus ojos al reabrir sin internet)
Promise.race([routesReady, new Promise(r => setTimeout(r, 1500))]).then(() => requestAnimationFrame(() => requestAnimationFrame(() => { if (window.__splashDone) window.__splashDone(); })));
window.addEventListener('pagehide', () => { flushRoutes(); });
