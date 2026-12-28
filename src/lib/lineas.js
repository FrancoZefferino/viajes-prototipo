// v58.55 · Caminatas 4, parte B · Qué línea tomar en un tramo en transporte (definido con Franco el 26/12/2026).
// Con las estaciones y los recorridos de la ciudad (parte A: src/lib/estaciones.js, datos de OpenStreetMap) se busca cómo unir las dos puntas de un tramo:
//   1. una línea directa entre una estación cercana a la salida y otra cercana al destino;
//   2. si no hay, una combinación (una sola): dos líneas que se cruzan en una estación, o en dos que están a 150 m o menos. También gana la combinación
//      si la directa da una vuelta enorme: cuando combinando la cuenta gruesa baja más de un cuarto de hora (MIN_AHORRO_COMBINAR);
//   3. si ninguna línea une los dos puntos, se dice una estación cercana a la salida («sin recorrido»); y si no hay estación cerca de alguna punta, nada.
// La estación se elige por lo que sirve, no por la distancia. «Cerca» es el tramo máximo a pie del nivel del viajero, con tope de 800 m.
// ESTO NO ES EL ARMADO: no decide qué tramos van en transporte ni cuántos minutos llevan (eso es src/lib/optimizer.js y no se toca). Solo agrega,
// a un tramo que el armado ya puso en transporte, qué línea se puede tomar. No hay horarios: que una línea una dos estaciones no dice si pasa a esa hora.
// v58.58 · OJO: desde esta versión el total «A pie» del día suma lo que se camina hasta las estaciones (kmHastaEstaciones de rutaDeTramo, que el
// armado anota en cada tramo). Tocar «cerca», A_PIE, MAX_A_PIE o qué línea se elige, o cargar las estaciones de una ciudad, no cambia tramos,
// minutos ni el orden del día, pero SÍ cambia ese total y, con él, qué días se avisan como por encima del máximo de caminata.
// v58.59 · OJO: con ese total el armado ordena los DÍAS por cansancio (lib/reparto.js: los días 3, 6 y 9 del viaje son los que menos se
// caminan). Así que lo de arriba también puede cambiar qué día va primero; nunca qué lugares se eligen, los tramos ni el orden dentro del día.
// Son funciones puras (se prueban en tests/unit/lineas.test.mjs). Los nombres vienen de afuera: quien los muestre los pone como texto, nunca como HTML.
import { MEDIOS_TR, NOMBRE_TR } from './estaciones.js';
import { distKm } from './utils.js';
import { walkLimits } from './prefs.js';
import { cityTransport } from '../data/index.js';
import { getCity } from '../data/cities.js';

export const CERCA_MAX_KM = 0.8;
// «Cerca», en km, a partir del tramo máximo a pie del nivel (300 m en el 1, 500 m en el 2 y 800 m desde el 3)
export const cercaDe = legKm => { const v = +legKm; return Number.isFinite(v) && v > 0 ? Math.min(CERCA_MAX_KM, v) : 0; };
const VECINAS_KM = 0.15;      // dos estaciones a esta distancia sirven para combinar
const MIN_VIAJE_KM = 0.3;     // menos que esto no es un viaje: son dos estaciones del mismo lugar
const MAX_A_PIE = 0.5;        // lo que se camina hasta las estaciones (en línea recta) no pasa de esta parte del tramo: si no, la línea no ahorra nada
const A_PIE = 1.3;            // la app estima así lo que se camina sin una ruta real: la línea recta por 1,3
// Para comparar candidatos entre sí (los minutos que muestra el tramo NO salen de acá): caminar, cada parada y lo que cuesta combinar
const MIN_KM = 60 / 4.5 * A_PIE, MIN_PARADA = 2, MIN_COMBINAR = 5;
// «Directa primero» tiene un límite: si combinando la cuenta gruesa baja MÁS que esto (minutos), gana la combinación. Sin el límite, en Londres mandaba
// 25 paradas por la línea Circle (casi toda la vuelta) del museo V&A a Portobello Road, cuando combinando son 10 (revisión del 26/12/2026, ronda 2).
// Un cuarto de hora: por menos que eso, no combinar sigue valiendo la pena.
const MIN_AHORRO_COMBINAR = 15;

const punto = p => !!p && Number.isFinite(p.lat) && Number.isFinite(p.lng);
const esCircular = sec => sec.length > 2 && sec[0] === sec[sec.length - 1];   // también un ida y vuelta guardado como A-B-A (la lancha de Hallstatt)
// Cuántas paradas hay de la posición p a la q de la secuencia s de una línea, o null si no se puede viajar en ese sentido. Una secuencia se viaja
// siempre hacia su final; hacia su principio, solo si los datos no dicen que es de una sola mano (l.vuelta). En un lazo de una sola mano se cuenta en
// el sentido en que gira (el S41 de Berlín va en sentido horario: no sirve «por el lado corto» para ir al revés).
function paradasDe(l, s, p, q) {
  const sec = l.secs[s], vuelta = l.vuelta[s];
  if (esCircular(sec)) { const n = sec.length - 1, d = (((q - p) % n) + n) % n; return d === 0 ? null : vuelta ? Math.min(d, n - d) : d; }
  return q > p ? q - p : q < p && vuelta ? p - q : null;
}

// Lo que se arma una vez por ciudad: dónde está cada estación, las líneas con sus secuencias y por cuáles pasa cada estación
const INDICES = new WeakMap();
function indice(tr) {
  if (!tr || typeof tr !== 'object') return null;
  if (INDICES.has(tr)) return INDICES.get(tr);
  let ix = null;
  const o = Array.isArray(tr.o) && Number.isFinite(tr.o[0]) && Number.isFinite(tr.o[1]) ? tr.o : null;
  if (o && Array.isArray(tr.e) && Array.isArray(tr.l)) {
    const est = tr.e.map((e, i) => (Array.isArray(e) && MEDIOS_TR[e[0]] !== undefined && Number.isFinite(e[2]) && Number.isFinite(e[3])
      ? { i, m: MEDIOS_TR[e[0]], n: String(e[1] || ''), lat: o[0] + e[2] / 1e5, lng: o[1] + e[3] / 1e5 } : null));
    const lineas = [], pasa = new Map(), P = Array.isArray(tr.p) ? tr.p : [];
    // la punta de una secuencia en un sentido: null = la estación del extremo; [nombres] = las que dicen los datos (vacío: no se sabe). Ver scripts/transporte/armar.mjs
    const nombreP = n => (Number.isInteger(n) && typeof P[n - 1] === 'string' && P[n - 1] ? [P[n - 1]] : []);
    const punta = v => (v === 0 ? null : Array.isArray(v) ? [...new Set(v.flatMap(nombreP))] : nombreP(v));
    for (const l of tr.l) {
      if (!Array.isArray(l) || MEDIOS_TR[l[0]] === undefined || !Array.isArray(l[3])) continue;
      const k = lineas.length, medio = MEDIOS_TR[l[0]], ref = String(l[1] || '');
      // sin el quinto dato, toda la línea termina en sus estaciones de los extremos; si está pero no tiene dos valores por secuencia, no se sabe
      const p4 = l[4] === undefined ? j => [null, null] : Array.isArray(l[4]) && l[4].length === 2 * l[3].length ? j => [punta(l[4][2 * j]), punta(l[4][2 * j + 1])] : j => [[], []];
      // -1 «hacia el principio»: esa secuencia no se viaja al revés (es de una sola mano). Sin el dato, o mal formado, se viaja en los dos sentidos
      const va = Array.isArray(l[4]) && l[4].length === 2 * l[3].length ? j => l[4][2 * j + 1] !== -1 : () => true;
      const todas = l[3].map((s, j) => ({ sec: Array.isArray(s) ? s.filter(i => Number.isInteger(i) && est[i]) : [], pt: p4(j), vuelta: va(j) })).filter(x => x.sec.length >= 2);
      const secs = todas.map(x => x.sec);
      lineas.push({ k, medio, ref, nombre: medio + '|' + ref, color: /^[0-9a-f]{6}$/.test(String(l[2] || '')) ? '#' + l[2] : '', secs, puntas: todas.map(x => x.pt), vuelta: todas.map(x => x.vuelta) });
      secs.forEach((sec, s) => sec.forEach((i, p) => { if (!pasa.has(i)) pasa.set(i, []); pasa.get(i).push({ k, s, p }); }));
    }
    ix = { est, lineas, pasa, conLinea: [...pasa.keys()].map(i => est[i]), vecinas: new Map(), cache: new Map() };
  }
  INDICES.set(tr, ix);
  return ix;
}
// Las estaciones con alguna línea a «km» o menos de un punto (en línea recta), de la más cercana a la más lejana: [{ i, w }]
function cercanas(ix, p, km) {
  const dLat = km / 110;
  return ix.conLinea.filter(e => Math.abs(e.lat - p.lat) <= dLat).map(e => ({ i: e.i, w: distKm(p, e) })).filter(x => x.w <= km).sort((x, y) => x.w - y.w || x.i - y.i);
}
function vecinas(ix, i) {
  if (!ix.vecinas.has(i)) ix.vecinas.set(i, cercanas(ix, ix.est[i], VECINAS_KM).filter(x => x.i !== i));
  return ix.vecinas.get(i);
}
// Hacia dónde va el tren que sirve: la punta de cada secuencia de esa línea que pasa por las dos estaciones, en el sentido del viaje. La punta es la
// estación del extremo de la secuencia, salvo que los datos digan otra (una línea que sigue fuera de la ciudad: el RER A de París se guarda hasta
// «Saint-Maur Créteil» y va a «Boissy-Saint-Léger»). Una línea circular no tiene punta.
// «el» es el pedazo elegido ({ k, s, p, q }: línea, secuencia y las dos posiciones): ahí el sentido es el del viaje que se eligió. Importa cuando una
// estación aparece dos veces en la secuencia (la línea Circle de Londres pasa dos veces por Edgware Road): buscar la primera aparición daba la dirección
// al revés. En las demás secuencias de la línea se mira el par de apariciones con menos paradas, entre los sentidos que se pueden viajar.
function hacia(ix, el, de, a) {
  const out = [], nombre = ix.lineas[el.k].nombre;
  for (const l of ix.lineas) {
    if (l.nombre !== nombre) continue;
    l.secs.forEach((sec, s) => {
      if (esCircular(sec)) return;
      let p = -1, q = -1;
      if (l.k === el.k && s === el.s) { p = el.p; q = el.q; }
      else {
        let menos = Infinity;
        for (let i = 0; i < sec.length; i++) if (sec[i] === de) for (let j = 0; j < sec.length; j++) if (sec[j] === a) { const n = paradasDe(l, s, i, j); if (n !== null && n < menos) { menos = n; p = i; q = j; } }
      }
      if (p < 0 || q < 0 || p === q) return;
      const pt = l.puntas[s][q > p ? 0 : 1];
      // nunca la estación donde uno sube: un tren que termina ahí mismo (Circle saliendo de Edgware Road) no orienta a nadie. Sin dirección antes que una inútil
      for (const n of pt === null ? [ix.est[q > p ? sec[sec.length - 1] : sec[0]].n] : pt) if (n && n !== ix.est[de].n && !out.includes(n)) out.push(n);
    });
  }
  return out;
}
// Un viaje en una línea. el = { k, s, p, q }: la línea, la secuencia y las posiciones de las dos estaciones en ella
function viaje(ix, el, paradas) {
  const l = ix.lineas[el.k], sec = l.secs[el.s], de = sec[el.p], a = sec[el.q];
  return { medio: l.medio, ref: l.ref, color: l.color, de: { i: de, n: ix.est[de].n }, a: { i: a, n: ix.est[a].n }, paradas, hacia: hacia(ix, el, de, a) };
}
// Las estaciones cercanas al destino, por secuencia: «línea|secuencia» → [{ i, p, w }]
function porSecuencia(ix, SB) {
  const m = new Map();
  for (const eb of SB) for (const oc of ix.pasa.get(eb.i)) { const key = oc.k + '|' + oc.s; if (!m.has(key)) m.set(key, []); m.get(key).push({ i: eb.i, p: oc.p, w: eb.w }); }
  return m;
}
function directa(ix, SA, mapB, tope) {
  let best = null;
  for (const ea of SA) for (const oc of ix.pasa.get(ea.i)) {
    const lst = mapB.get(oc.k + '|' + oc.s);
    if (!lst) continue;
    const l = ix.lineas[oc.k];
    for (const eb of lst) {
      if (eb.i === ea.i || eb.p === oc.p || ea.w + eb.w > tope || distKm(ix.est[ea.i], ix.est[eb.i]) < MIN_VIAJE_KM) continue;
      const par = paradasDe(l, oc.s, oc.p, eb.p);
      if (par === null) continue;   // esa secuencia no se viaja en ese sentido
      const costo = (ea.w + eb.w) * MIN_KM + par * MIN_PARADA;
      if (!best || costo < best.costo - 1e-9) best = { costo, el: { k: oc.k, s: oc.s, p: oc.p, q: eb.p }, de: ea, a: eb, par };
    }
  }
  return best;
}
function combinada(ix, SA, mapB, tope) {
  let best = null;
  for (const ea of SA) for (const o1 of ix.pasa.get(ea.i)) {
    const l1 = ix.lineas[o1.k], sec1 = l1.secs[o1.s];
    for (let px = 0; px < sec1.length; px++) {
      const x = sec1[px];
      if (px === o1.p || x === ea.i) continue;
      const par1 = paradasDe(l1, o1.s, o1.p, px);
      if (par1 === null) continue;
      for (const y of [{ i: x, w: 0 }, ...vecinas(ix, x)]) for (const o2 of ix.pasa.get(y.i) || []) {
        const l2 = ix.lineas[o2.k], lst = l2.nombre === l1.nombre ? null : mapB.get(o2.k + '|' + o2.s);   // una línea no combina consigo misma
        if (!lst) continue;
        for (const eb of lst) {
          if (eb.i === y.i || eb.p === o2.p || eb.i === ea.i || eb.i === x || ea.w + eb.w + y.w > tope) continue;
          const par2 = paradasDe(l2, o2.s, o2.p, eb.p);
          if (par2 === null) continue;
          const costo = (ea.w + eb.w + y.w) * MIN_KM + (par1 + par2) * MIN_PARADA + MIN_COMBINAR;
          if (!best || costo < best.costo - 1e-9) best = { costo, el1: { k: o1.k, s: o1.s, p: o1.p, q: px }, de: ea, x, par1, el2: { k: o2.k, s: o2.s, p: o2.p, q: eb.p }, y, a: eb, par2 };
        }
      }
    }
  }
  return best;
}

// Cómo ir de «a» a «b» en una línea. Devuelve:
//   { tipo: 'ruta', viajes: [{ medio, ref, color, de: { i, n }, a: { i, n }, paradas, hacia: [nombres] }] (uno o dos), aPieKm (línea recta), usadas: [estaciones] }
//   { tipo: 'sin-recorrido', cercana: { i, n, medio, km } }: hay estación cerca de las dos puntas, pero ninguna línea las une ni con una combinación
//   null: no hay estación (con alguna línea) cerca de una de las dos puntas, la línea que sirve obliga a caminar más de la mitad del tramo, o faltan datos
export function buscarRuta(tr, a, b, cercaKm) {
  const ix = indice(tr), c = +cercaKm;
  if (!ix || !punto(a) || !punto(b) || !(c > 0) || distKm(a, b) < MIN_VIAJE_KM) return null;
  const SA = cercanas(ix, a, c), SB = cercanas(ix, b, c);
  // No se ofrece una línea que obligue a caminar más de la mitad del tramo (en Hallstatt, para un tramo de 700 m proponía un barco con 1,8 km a pie)
  const tope = distKm(a, b) * MAX_A_PIE;
  if (!SA.length || !SB.length || SA[0].w + SB[0].w > tope) return null;
  const mapB = porSecuencia(ix, SB), d = directa(ix, SA, mapB, tope);
  // Directa primero. La combinación se mira si no hay directa, o si la directa es tan larga que una combinación podría ahorrar más de MIN_AHORRO_COMBINAR
  // (la combinación más corta posible cuesta lo de combinar y dos paradas)
  const m = !d || d.costo > MIN_AHORRO_COMBINAR + MIN_COMBINAR + 2 * MIN_PARADA ? combinada(ix, SA, mapB, tope) : null;
  if (d && !(m && m.costo < d.costo - MIN_AHORRO_COMBINAR)) return { tipo: 'ruta', viajes: [viaje(ix, d.el, d.par)], aPieKm: d.de.w + d.a.w, usadas: [d.de.i, d.a.i] };
  if (m) return { tipo: 'ruta', viajes: [viaje(ix, m.el1, m.par1), viaje(ix, m.el2, m.par2)], aPieKm: m.de.w + m.y.w + m.a.w, usadas: [...new Set([m.de.i, m.x, m.y.i, m.a.i])] };
  // Hay una línea que une los dos puntos, pero obliga a caminar más de la mitad del tramo: no se ofrece, y tampoco se dice «no encontramos una línea»
  // (sería falso: la revisión del 26/12/2026 contó que así eran la mayoría de esos avisos). Nada: el tramo queda como antes.
  if (directa(ix, SA, mapB, Infinity) || combinada(ix, SA, mapB, Infinity)) return null;
  const e = ix.est[SA[0].i];
  return { tipo: 'sin-recorrido', cercana: { i: e.i, n: e.n, medio: e.m, km: SA[0].w } };
}

// La ruta de un tramo del día. Solo para un tramo que el armado puso en transporte dentro de la ciudad: uno a pie, uno largo «en tren», el viaje a
// una excursión y el cruce de una isla a otra quedan como están. El resultado se guarda (la pantalla se redibuja seguido): la misma pregunta devuelve el mismo objeto.
const MAX_GUARDADAS = 400;
export function rutaDeTramo(l, cityId, profile) {
  if (!l || l.mode !== 'transit' || l.exc || l.boat || !punto(l.from) || !punto(l.to)) return null;
  // Ciudades de islas (Venecia): «cerca» se mide en línea recta y no ve el agua. De San Marcos a la Giudecca proponía bajar en Zattere, del otro lado del
  // canal, y Salute y Giglio están a 250 m en línea recta y a más de 1 km a pie. Hasta tener distancias a pie de verdad a cada estación, no se sugiere línea.
  if (((getCity(cityId) || {}).transit || {}).water) return null;
  const tr = cityTransport(cityId), ix = indice(tr);
  if (!ix) return null;
  const c = cercaDe(walkLimits(profile).leg), f5 = v => v.toFixed(5), key = `${c}|${f5(l.from.lat)},${f5(l.from.lng)}>${f5(l.to.lat)},${f5(l.to.lng)}`;
  if (!ix.cache.has(key)) { if (ix.cache.size >= MAX_GUARDADAS) ix.cache.clear(); ix.cache.set(key, buscarRuta(tr, l.from, l.to, c)); }
  const r = ix.cache.get(key);
  // Los minutos del tramo son los del armado (una estimación general, no de esta línea). Si solo caminar hasta las estaciones ya lleva eso o más,
  // esta línea no es lo que el armado supuso para el tramo: no se ofrece (el tramo queda con el transporte de la ciudad, como antes).
  if (r && r.tipo === 'ruta' && Number.isFinite(l.min) && l.min > 0 && r.aPieKm * MIN_KM >= l.min) return null;
  return r;
}
// Un día entero (sim = lo que devuelve el armado para ese día): las estaciones que usan sus tramos, cuántos tramos tienen línea y cuántos km se
// caminan hasta las estaciones (estimado). Para el mapa y para el desglose de caminata.
export function rutasDelDia(sim, cityId, profile) {
  const out = { usadas: [], km: 0, conLinea: 0 };
  if (!sim || !Array.isArray(sim.steps)) return out;
  for (const l of [...sim.steps.map(s => s && s.leg), sim.back]) {
    const r = rutaDeTramo(l, cityId, profile);
    if (!r || r.tipo !== 'ruta') continue;
    out.conLinea++; out.km += kmHastaEstaciones(r);
    for (const i of r.usadas) if (!out.usadas.includes(i)) out.usadas.push(i);
  }
  return out;
}

// ---- Los textos (sin HTML)
// «Metro 1», «Tranvía T3», «Funicular» (sin número), «Vaporetto 1» (en una ciudad que llama así a su barco). Si el número ya trae el medio, no se repite.
export function nombreViaje(v, etiqueta) {
  if (!v) return '';
  const medio = v.medio === 'barco' && /^vaporetto/i.test(String(etiqueta || '')) ? 'Vaporetto' : NOMBRE_TR[v.medio] || '', ref = String(v.ref || '').trim();
  return !ref ? medio : ref.toLowerCase().startsWith(medio.toLowerCase()) ? ref : `${medio} ${ref}`.trim();
}
// «dirección X», «dirección X o Y», «dirección X, Y o Z». Sin punta (una línea circular) o con más de tres, no se dice.
export function textoHacia(v) {
  const h = (v && Array.isArray(v.hacia) ? v.hacia : []).filter(Boolean);
  return !h.length || h.length > 3 ? '' : 'dirección ' + (h.length === 1 ? h[0] : h.slice(0, -1).join(', ') + ' o ' + h[h.length - 1]);
}
export const textoParadas = n => (n === 1 ? '1 parada' : n > 1 ? `${n} paradas` : '');
// En un renglón: «Metro 1, de A a B» o «Metro 2, de A a B, y Metro 1 hasta C»
export function resumenRuta(r, etiqueta) {
  if (!r || r.tipo !== 'ruta' || !r.viajes || !r.viajes.length) return '';
  const [v, w] = r.viajes;
  return `${nombreViaje(v, etiqueta)}, de ${v.de.n} a ${v.a.n}` + (w ? `, y ${nombreViaje(w, etiqueta)} hasta ${w.a.n}` : '');
}
// Lo que se camina hasta las estaciones de una ruta (y entre las dos de una combinación), en km y estimado como el resto de la app
export const kmHastaEstaciones = r => (r && r.tipo === 'ruta' ? r.aPieKm * A_PIE : 0);
// La cuenta gruesa de lo que lleva una ruta, en minutos: caminar hasta las estaciones, 2 minutos por parada y 5 por combinar (sin esperas). Es la misma
// con la que se elige entre candidatos. NO se muestra como tiempo del tramo: sirve para avisar cuando queda muy por arriba de lo que estimó el armado.
export const minutosDeRuta = r => (r && r.tipo === 'ruta' && Array.isArray(r.viajes) ? r.aPieKm * MIN_KM + r.viajes.reduce((s, v) => s + (v.paradas || 0), 0) * MIN_PARADA + (r.viajes.length - 1) * MIN_COMBINAR : 0);
