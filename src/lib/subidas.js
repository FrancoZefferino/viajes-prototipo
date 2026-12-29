// v58.61 · SUBIDAS en funicular, teleférico y tren de montaña (definido con Franco el 29/12/2026).
// La app no sabe de alturas: un mirador a 400 m del centro puede estar 350 m más arriba. En las ciudades cargadas (src/data/subidas.js, que
// sale de scripts/subidas/) cada subida dice su estación de abajo, sus paradas y qué lugares del catálogo quedan arriba. La regla:
//   · a un lugar de arriba se llega SOLO por su subida: hasta la estación de abajo (a pie o en transporte, como cualquier tramo), la espera,
//     el viaje y lo que se camina arriba desde la parada;
//   · arriba solo se camina (no hay transporte, taxi ni auto) y los lugares de una misma subida van juntos, el mismo día y en un solo viaje;
//   · las cumbres y los glaciares a los que no se va de paseo (y los casos dudosos) el armado no los elige nunca: siguen en el mapa;
//   · la subida principal de una ciudad puede ser obligatoria: su lugar principal entra siempre al armado (se puede sacar a mano).
// Minutos, precios y cierres salen del sitio oficial de cada medio, con la fecha en que se leyeron; lo que no se confirmó se estima y se dice.
// Este archivo no decide nada del día: solo contesta preguntas. Quien arma (lib/optimizer.js y lib/autoplan.js) y quien muestra lo consultan.
// En una ciudad sin subidas todas las consultas devuelven null, false o una lista vacía: nada cambia.
import { SUBIDAS } from '../data/subidas.js';
import { distKm } from './utils.js';

export const ESPERA_MIN = 10;      // lo que se espera en la estación antes de subir o de bajar. ESTIMADO (las frecuencias van de continuo a cada 24 min)
export const PIE_KMH = 4.5;        // la misma velocidad a pie que usa el armado (WALK_SPEED, lib/optimizer.js)
export const PIE_FACTOR = 1.3;     // de la línea recta a lo que se camina, igual que un tramo a pie sin ruta real
const MEDIO = { funi: 'funicular', tele: 'teleférico', tren: 'tren' };

// índice: id del lugar (o del paseo) → { c: ciudad, s: la subida, k: índice de su parada, pie: minutos a pie oficiales desde la parada o null }
const DE = new Map(), POR_ID = new Map(), FUERA = new Map();
for (const [c, v] of Object.entries(SUBIDAS)) {
  for (const s of v.s || []) { POR_ID.set(s.id, s); for (const [id, x] of Object.entries(s.l || {})) DE.set(id, { c, s, k: x[0], pie: x[1] ?? null }); }
  for (const id of v.f || []) FUERA.set(id, c);
}
const tiene = c => typeof c === 'string' && Object.prototype.hasOwnProperty.call(SUBIDAS, c);

export const haySubidas = city => tiene(city) && (SUBIDAS[city].s || []).length > 0;
export const subidasDe = city => (tiene(city) ? SUBIDAS[city].s || [] : []);
export const subidaPorId = id => POR_ID.get(id) || null;
// ¿Dónde está esto? Un lugar, un paseo (o uno de sus tramos, o el paseo en sentido inverso: valen por su paseo) o la posición en la que termina
// un paseo de arriba (simulate la marca con `de`). null = abajo (el alojamiento, una posición sola y todo lo demás).
// «Donde estoy» en el Modo Viaje: si se sale de la última visita hecha, la pantalla lo dice con `de` (el id de ese lugar): quien terminó una
// visita de arriba sigue arriba. Una posición sin `de` no dice en qué nivel está (no se usa solo la altura ni la cercanía en el mapa).
// Una caminata propia («caminar desde acá hasta…») no tiene ficha en los datos: empieza donde está su primer lugar y termina donde está el
// segundo (al revés si se hace en sentido inverso).
const raizDe = o => (o ? o.parent || o.id || o.de || null : null);
export const arribaDe = o => {
  if (typeof o === 'string') return DE.get(o) || null;
  if (!o) return null;
  if (o.custom && o.from && o.to) return DE.get(o.rev ? o.to : o.from) || null;
  const k = raizDe(o);
  return k ? DE.get(k) || null : null;
};
// De dónde es el final de un paseo (lo que simulate anota en `de` al terminar de caminarlo): el paseo mismo o, en una caminata propia, el
// lugar donde termina
export const finalDe = it => (it.custom && it.from && it.to ? (it.rev ? it.from : it.to) : it.parent || it.id);
// La subida de un lugar (su id), o null. Los lugares con la misma subida van el mismo día
export const grupoDe = id => { const n = DE.get(id); return n ? n.s.id : null; };
export const mismoNivel = (a, b) => { const A = arribaDe(a), B = arribaDe(b); return A === B || (!!A && !!B && A.s === B.s && A.k === B.k); };
// Lugares que el armado no elige nunca en esta ciudad (cumbres, glaciares y casos dudosos)
export const fueraDelArmado = city => (tiene(city) ? [...(SUBIDAS[city].f || [])] : []);
export const esFueraDelArmado = id => FUERA.has(id);
// El lugar principal de cada subida obligatoria de la ciudad: entra siempre al armado
export const obligatoriasDe = city => subidasDe(city).filter(s => s.ob && s.pr).map(s => s.pr);

export const comoSeDice = (s, k) => (s.p[k] && s.p[k].como) || s.como || `${MEDIO[s.m] || 'subida'} ${s.n}`;
// De una parada a otra sin bajar: cómo se dice ese trecho (el `tr` de cada parada que se pasa; si alguna no lo trae, el nombre de la subida)
function entreParadas(s, ka, kb) {
  const lo = Math.min(ka, kb), hi = Math.max(ka, kb), out = [];
  for (let k = lo + 1; k <= hi; k++) { const t = s.p[k].tr; if (!t) return comoSeDice(s, hi); if (!out.includes(t)) out.push(t); }
  return out.join(' y ');
}
const punto = ll => ({ lat: ll[0], lng: ll[1] });
// Lo que se camina arriba entre la parada y un punto: { km, min }. min solo si el sitio oficial lo dice (si no, lo calcula quien arma, con la
// pendiente de la ciudad). El punto puede ser el lugar o el final de un paseo.
// (o.de = una posición de la que se sale; con o.aqui esa posición es el lugar mismo, y valen los minutos oficiales)
function pieArriba(n, o) {
  if (n.pie != null && (!o.de || o.aqui) && !o.end && !o.path) return { km: n.pie / 60 * PIE_KMH, min: n.pie };
  return { km: distKm(punto(n.s.p[n.k].ll), o) * PIE_FACTOR, min: null };
}

// El tramo entre a y b cuando alguno de los dos está arriba. Devuelve:
//   null                → los dos están abajo: es un tramo como cualquiera
//   { arriba: true }    → los dos están arriba, en la misma parada: se camina y nada más
//   { ... }             → se va por la subida:
//        id, como        la subida (si son dos, las dos unidas con «+») y cómo se dice («funicular Salzbergbahn»)
//        sube            el id de la subida por la que se SUBE en este tramo (null si solo se baja o se pasa de una parada a otra): cuenta los viajes
//        viajeMin        minutos de viaje (los del sitio oficial o estimados: est = true) · esperaMin: lo que se espera (10 min por cada vez)
//        arribaKm        lo que se camina arriba, sumadas las dos puntas. De eso, pieFijoMin son los minutos que da el sitio oficial y
//                        pieLibreKm los km que hay que pasar a minutos (lo hace quien arma, con la pendiente de la ciudad)
//        acc             [desde, hasta]: el tramo que se hace abajo (hasta la estación, desde ella, o entre dos estaciones), o null si no hay
//        paradas         las paradas que toca arriba, para mostrar y para el precio: [{ s: id, k }]
//        desde, hasta    la punta de arriba de cada lado, o null si ese lado está abajo: { s: id, k, km } (km = lo que se camina arriba de ese
//                        lado). Sirve para saber a qué hora se toma la subida y a qué hora la bajada (lib/subidasvista.js)
export function tramoSubida(a, b) {
  if (!DE.size) return null;
  const A = arribaDe(a), B = arribaDe(b);
  if (!A && !B) return null;
  if (A && B && A.s === B.s && A.k === B.k) return { arriba: true };
  const pa = A ? pieArriba(A, a) : null, pb = B ? pieArriba(B, b) : null;
  const comun = { arribaKm: (pa ? pa.km : 0) + (pb ? pb.km : 0), pieFijoMin: (pa && pa.min != null ? pa.min : 0) + (pb && pb.min != null ? pb.min : 0),
    pieLibreKm: (pa && pa.min == null ? pa.km : 0) + (pb && pb.min == null ? pb.km : 0), paradas: [A, B].filter(Boolean).map(n => ({ s: n.s.id, k: n.k })),
    desde: A ? { s: A.s.id, k: A.k, km: pa.km } : null, hasta: B ? { s: B.s.id, k: B.k, km: pb.km } : null };
  if (A && B && A.s === B.s) {   // de una parada a otra de la misma subida
    return { id: A.s.id, como: entreParadas(A.s, A.k, B.k), sube: null, viajeMin: Math.abs(A.s.p[A.k].min - B.s.p[B.k].min), esperaMin: ESPERA_MIN,
      est: !!(A.s.p[A.k].e || B.s.p[B.k].e), acc: null, ...comun };
  }
  if (A && B) {                  // de una subida a otra: se baja, se va de una estación a la otra y se sube
    return { id: A.s.id + '+' + B.s.id, como: comoSeDice(A.s, A.k) + ' y ' + comoSeDice(B.s, B.k), sube: B.s.id, viajeMin: A.s.p[A.k].min + B.s.p[B.k].min, esperaMin: 2 * ESPERA_MIN,
      est: !!(A.s.p[A.k].e || B.s.p[B.k].e), acc: [punto(A.s.ab), punto(B.s.ab)], ...comun };
  }
  const n = A || B;
  return { id: n.s.id, como: comoSeDice(n.s, n.k), sube: B ? n.s.id : null, viajeMin: n.s.p[n.k].min, esperaMin: ESPERA_MIN, est: !!n.s.p[n.k].e,
    acc: B ? [a, punto(n.s.ab)] : [punto(n.s.ab), b], ...comun };
}

// Modo Viaje con GPS: quien terminó la visita `id` (de arriba), ¿sigue arriba? Sí, si su posición está a 300 m o menos de la parada de arriba
// de esa visita, o de un lugar de esa parada cuyo punto esté del lado de arriba (más cerca de la parada que de la estación de abajo: el punto
// de Salzwelten es la boletería, junto a la estación de abajo, y no cuenta). Si no, se toma como abajo. `lugar`: id → lugar del catálogo.
// No alcanza con «más cerca de la parada que de la estación»: en Hallstatt el pueblo entero queda, en el mapa, más cerca de la parada de
// arriba. Límite: una subida con sus dos estaciones a menos de 300 m en el mapa no se puede resolver así (hoy la más corta tiene 466 m).
const SIGUE_KM = 0.3;
export function sigueArriba(id, pos, lugar = () => null) {
  const n = arribaDe(id);
  if (!n || !pos || !Number.isFinite(pos.lat) || !Number.isFinite(pos.lng)) return false;
  const parada = punto(n.s.p[n.k].ll), abajo = punto(n.s.ab);
  if (distKm(parada, pos) <= SIGUE_KM) return true;
  return Object.entries(n.s.l).some(([j, v]) => { const it = v[0] === n.k ? lugar(j) : null; return !!it && Number.isFinite(it.lat) && distKm(it, parada) < distKm(it, abajo) && distKm(it, pos) <= SIGUE_KM; });
}

// ¿La subida de este lugar no funciona ese día? fecha: 'AAAA-MM-DD'. Mira los cierres de la subida, los de las paradas hasta la del lugar y los
// cierres semanales. Devuelve la nota del cierre («cerrado por revisión del 26 al 30 de abril de 2027») o null. Sin fecha, null.
function cierreEn(s, k, fecha) {
  if (typeof fecha !== 'string' || fecha.length !== 10) return null;
  const en = l => (l || []).find(c => fecha >= c[0] && fecha <= c[1]);
  let c = en(s.cierres);
  for (let i = 0; !c && i <= k; i++) c = en(s.p[i].cierres);
  if (c) return c[2];
  if (s.sem) {
    const d = new Date(fecha + 'T12:00:00'), dia = d.getDay(), mes = d.getMonth() + 1;
    const w = s.sem.find(x => x[0] === dia && x[1].includes(mes));
    if (w) return w[2];
  }
  return null;
}
export function cierreDe(o, fecha) { const n = arribaDe(o); return n ? cierreEn(n.s, n.k, fecha) : null; }
// El motivo de un cierre con el nombre de la subida, sin repetirlo: muchas notas ya empiezan por él («funicular de Sunnegga cerrado por…»)
export const motivoDeCierre = (como, nota) => (String(nota).toLowerCase().startsWith(String(como).toLowerCase()) ? nota : `${como}: ${nota}`);
export const subidaCerrada = (o, fecha) => cierreDe(o, fecha) != null;
// Las paradas de la ciudad a las que no se puede subir ese día (va en la clave de la memoria de un día: si cambia, puede cambiar el mejor orden)
export function cerradasEl(city, fecha) {
  if (!haySubidas(city) || !fecha) return '';
  const out = [];
  for (const s of subidasDe(city)) s.p.forEach((p, k) => { if (cierreEn(s, k, fecha) != null) out.push(s.id + ':' + k); });
  return out.join(',');
}

// Cuánto suma al día subir a ver este lugar y volver: dos esperas, dos viajes y lo que se camina arriba, ida y vuelta (minutos, estimado).
// Lo usa el armado para saber cuánto tiempo ocupa el grupo de una subida (se le carga una sola vez, al primero del grupo).
// Un paseo de arriba empieza en un punto y termina en otro: a la ida se camina hasta donde empieza y a la vuelta desde donde termina.
const finDe = it => (it && it.end && !it.custom ? { lat: it.end.lat, lng: it.end.lng, de: it.parent || it.id } : null);
const aMin = km => Math.round(km / PIE_KMH * 60);
export function extraDe(it) {
  const n = arribaDe(it);
  if (!n) return 0;
  const fin = finDe(it), ida = n.pie != null && !fin ? n.pie : aMin(pieArriba(n, it).km), vuelta = fin ? aMin(pieArriba(n, fin).km) : ida;
  return 2 * (ESPERA_MIN + n.s.p[n.k].min) + (Number.isFinite(ida) ? ida : 0) + (Number.isFinite(vuelta) ? vuelta : 0);
}
// Lo que hay que caminar arriba, en km, entre la parada y el lugar `it` (un solo tramo). De un paseo, su punta más lejana: desde donde
// termina hay que volver a pie. 0 si no está arriba
export const kmDesdeParada = it => {
  const n = arribaDe(it);
  if (!n) return 0;
  const fin = finDe(it), a = pieArriba(n, it).km;
  return fin ? Math.max(a, pieArriba(n, fin).km) : a;
};
// Los lugares (y paseos) de una subida, por su id
export const lugaresDe = subidaId => { const s = POR_ID.get(subidaId); return s ? Object.keys(s.l || {}) : []; };

// Para mostrar: lo que se sabe de la subida de un lugar. precio = el de su parada si lo tiene; si no, el general de la subida cuando la parada
// es la última (el pasaje de punta a punta); si no, null («se paga aparte, confirmalo»).
export function infoSubida(o) {
  const n = arribaDe(o);
  if (!n) return null;
  const s = n.s, p = s.p[n.k];
  return { id: s.id, nombre: s.n, medio: s.m, como: comoSeDice(s, n.k), parada: p.n, k: n.k, min: p.min, estimado: !!p.e, obligatoria: !!s.ob, principal: s.pr,
    precio: precioDe(s.id, n.k), sitio: s.sitio, leido: s.leido, hasta: s.hasta || null, siempre: !!s.siempre, pieMin: n.pie };
}
export function precioDe(subidaId, k) {
  const s = POR_ID.get(subidaId);
  if (!s || !s.p[k]) return null;
  const pr = s.p[k].precio || (k === s.p.length - 1 ? s.precio : null);
  return pr ? pr.t : null;
}
