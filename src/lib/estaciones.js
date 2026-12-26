// v58.54 · Caminatas 4, parte A · Estaciones de transporte público en el mapa: de los datos de la ciudad a lo que se dibuja.
// Los datos los genera scripts/transporte/ con OpenStreetMap (ver su LEEME.md) y llegan dentro del archivo de cada ciudad:
//   tr = { v, o: [lat, lng], e: [[medio, nombre, dLat, dLng]], l: [[medio, número, color, [secuencias de estaciones]]], bus }
//   El lugar de una estación es o + [dLat, dLng] / 100000 (enteros desde un origen: pesa menos y conserva 5 decimales).
// Acá no hay mapa ni pantalla: son funciones puras (se prueban en tests/unit/transporte.test.mjs). El nombre de una estación viene de afuera:
// quien lo muestre lo pone como texto, nunca como HTML.

// Los medios, en el orden en que los guarda el generador (scripts/transporte/armar.mjs: la prueba comprueba que coinciden).
export const MEDIOS_TR = ['metro', 'tranvia', 'tren', 'funi', 'tele', 'barco'];
export const NOMBRE_TR = { metro: 'Metro', tranvia: 'Tranvía', tren: 'Tren', funi: 'Funicular', tele: 'Teleférico', barco: 'Barco' };
// Los filtros del mapa (uno por dato de S.tr). Funicular y teleférico comparten filtro y color.
export const GRUPOS_TR = [
  { k: 'metro', label: 'Metro', medios: ['metro'], color: '#1d5fd1' },
  { k: 'tranvia', label: 'Tranvía', medios: ['tranvia'], color: '#0f8a5f' },
  { k: 'tren', label: 'Tren', medios: ['tren'], color: '#4b5563' },
  { k: 'cable', label: 'Funicular y teleférico', medios: ['funi', 'tele'], color: '#7c3aed' },
  { k: 'barco', label: 'Barco', medios: ['barco'], color: '#0e7fa8' },
];
const GRUPO_DE = Object.fromEntries(GRUPOS_TR.flatMap(g => g.medios.map(m => [m, g.k])));
export const grupoDeMedio = m => GRUPO_DE[m] || null;
export const colorDeMedio = m => (GRUPOS_TR.find(g => g.k === GRUPO_DE[m]) || {}).color || '#4b5563';
// Si no entran todas en la pantalla, cuáles van primero: el metro, el tren, el barco, el funicular y el teleférico, y al final el tranvía (son muchas paradas)
const PESO = { metro: 0, tren: 1, barco: 2, funi: 3, tele: 3, tranvia: 4 };

const origen = tr => (tr && Array.isArray(tr.o) && Number.isFinite(tr.o[0]) && Number.isFinite(tr.o[1]) ? tr.o : null);
const r5 = v => +v.toFixed(5);
// Dónde está la estación número i: { lat, lng }, o null
export function lugarDe(tr, i) {
  const o = origen(tr), e = o && Array.isArray(tr.e) ? tr.e[i] : null;
  return e && validaE(e) ? { lat: r5(o[0] + e[2] / 1e5), lng: r5(o[1] + e[3] / 1e5) } : null;
}
const validaE = e => Array.isArray(e) && MEDIOS_TR[e[0]] !== undefined && Number.isFinite(e[2]) && Number.isFinite(e[3]);
const validaL = l => Array.isArray(l) && MEDIOS_TR[l[0]] !== undefined && Array.isArray(l[3]);
const tiene = (l, i) => l[3].some(sec => Array.isArray(sec) && sec.includes(i));

// Los filtros que tiene sentido ofrecer en una ciudad: solo los de los medios que tiene.
export function gruposDe(tr) {
  if (!tr || !Array.isArray(tr.e)) return [];
  const hay = new Set(tr.e.filter(validaE).map(e => GRUPO_DE[MEDIOS_TR[e[0]]]));
  return GRUPOS_TR.filter(g => hay.has(g.k)).map(g => g.k);
}

// Los puntos del mapa. f = S.tr ({ on, metro, tranvia, tren, cable, barco }). Propiedades: i (número de estación), m (medio), g (grupo), n (nombre), p (orden: menor va primero).
// usadas (v58.55): los números de las estaciones que usa el viaje que se ve. Esas van siempre, aunque «Estaciones» esté apagado o su medio filtrado, y llevan u = 1.
export function estacionesGeo(tr, f, usadas) {
  const features = [];
  const o = origen(tr), U = new Set(Array.isArray(usadas) ? usadas : []), todas = !!f && f.on !== false;
  if (!o || !Array.isArray(tr.e) || (!todas && !U.size)) return { type: 'FeatureCollection', features };
  const lineas = (Array.isArray(tr.l) ? tr.l : []).filter(validaL), cuantas = new Map();
  for (const l of lineas) for (const i of new Set(l[3].flat())) cuantas.set(i, (cuantas.get(i) || 0) + 1);
  tr.e.forEach((e, i) => {
    if (!validaE(e)) return;
    const m = MEDIOS_TR[e[0]], g = GRUPO_DE[m], u = U.has(i);
    if (!u && (!todas || f[g] === false)) return;
    features.push({ type: 'Feature', geometry: { type: 'Point', coordinates: [r5(o[1] + e[3] / 1e5), r5(o[0] + e[2] / 1e5)] },
      properties: { i, m, g, n: String(e[1] || ''), p: PESO[m] * 100 + 99 - Math.min(99, cuantas.get(i) || 0), ...(u ? { u: 1 } : {}) } });
  });
  return { type: 'FeatureCollection', features };
}

// Las líneas que pasan por una estación: [{ medio, ref, color }]. El color se vuelve a validar acá: solo «#rrggbb», o vacío.
// Dos líneas del mismo medio que se llaman igual (pasa con las que no tienen número) salen una sola vez.
export function lineasDe(tr, i) {
  if (!tr || !Array.isArray(tr.l)) return [];
  const out = [];
  for (const l of tr.l) {
    if (!validaL(l) || !tiene(l, i)) continue;
    const x = { medio: MEDIOS_TR[l[0]], ref: String(l[1] || ''), color: /^[0-9a-f]{6}$/.test(String(l[2] || '')) ? '#' + l[2] : '' };
    const ya = out.find(y => y.medio === x.medio && y.ref === x.ref);
    if (!ya) out.push(x); else if (!ya.color) ya.color = x.color;
  }
  return out;
}

// Lo que la ventanita de una estación dice debajo de sus líneas. Los datos son de OpenStreetMap y pueden estar incompletos: no se muestran como si
// fueran la lista entera (en Venecia a varias líneas de vaporetto les faltan sus paradas). Del tren solo se cargan las líneas de cercanías.
// Sin líneas, la nota habla de lo que Belanco tiene cargado y no de lo que hay: muchas veces la línea existe y es el generador el que no la carga
// (un tren que no dice su tipo de servicio, una estación gemela a pocos metros que es la que la lleva).
export function notaDeLineas(medio, cuantas) {
  if (medio === 'tren') return cuantas > 0 ? 'Solo trenes de cercanías, según OpenStreetMap: puede faltar alguno.' : 'No tenemos cargados los trenes de esta estación.';
  return cuantas > 0 ? 'Líneas según OpenStreetMap: puede faltar alguna.' : 'No tenemos cargadas las líneas de esta estación.';
}

// ¿Un color («#rrggbb») es claro? Para elegir la letra que va encima: oscura sobre claro, blanca sobre oscuro.
export const esClaro = hex => { const n = parseInt(String(hex).slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150; };

// El dibujo de un tramo en transporte, por cómo nombra la ciudad su transporte: 'ship' (vaporetto o barco), 'bus' (el ómnibus es lo primero que tiene) o 'tram-front'.
export const iconoDeTramo = label => { const t = String(label || ''); return /^(vaporetto|barco)/.test(t) ? 'ship' : /^ómnibus/.test(t) ? 'bus' : 'tram-front'; };
