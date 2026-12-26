// v58.54 · Caminatas 4, parte A · De lo crudo (raw/transporte/<ciudad>.json) a los datos que usa la app, con el control de la ciudad.
// Un solo generador para todas las ciudades: lo único propio de una ciudad son sus ajustes (scripts/transporte/ajustes.mjs). Sin red. Ver LEEME.md.

// Los medios, en orden fijo: en los datos cada estación y cada línea guarda el índice de su medio en esta lista.
export const MEDIOS = ['metro', 'tranvia', 'tren', 'funi', 'tele', 'barco'];
export const NOMBRE_MEDIO = { metro: 'Metro', tranvia: 'Tranvía', tren: 'Tren', funi: 'Funicular', tele: 'Teleférico', barco: 'Barco' };
// Tope de peso por ciudad. Es una alarma: la ciudad que lo pasa no se escribe hasta que alguien la mira (ver LEEME.md).
export const TOPE_BYTES = 30000;
// Distancias, en metros
const UNIR_M = 250;        // dos estaciones del mismo medio y el mismo nombre a menos de esto son una sola (las dos manos de una parada)
const PARADA_NOMBRE_M = 300;   // una parada de una línea es la estación del mismo medio y el mismo nombre que esté a menos de esto
const PARADA_CERCA_M = 100;    // … o, si no hay, la estación del mismo medio que esté a menos de esto (aunque se llame distinto o no tenga nombre)

const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const metros = (a, b) => { const ky = 111320, kx = 111320 * Math.cos(((a.lat + b.lat) / 2) * Math.PI / 180); return Math.hypot((a.lat - b.lat) * ky, (a.lng - b.lng) * kx); };
const r5 = v => +(+v).toFixed(5);
const menor = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const ORD = { n: 0, w: 1, r: 2 };
const porClave = (a, b) => ORD[a.k[0]] - ORD[b.k[0]] || +a.k.slice(1) - +b.k.slice(1);
// «2» antes que «10» y «T3a» antes que «T3b»: los números de línea se comparan por tramos de letras y de cifras
const natural = (a, b) => {
  const x = String(a).match(/\d+|\D+/g) || [], y = String(b).match(/\d+|\D+/g) || [];
  for (let i = 0; i < Math.min(x.length, y.length); i++) {
    const nx = /^\d/.test(x[i]), ny = /^\d/.test(y[i]);
    const c = nx && ny ? +x[i] - +y[i] || menor(x[i], y[i]) : menor(x[i], y[i]);
    if (c) return c;
  }
  return x.length - y.length;
};

// El color de una línea: solo «#rrggbb» o «#rgb» (con o sin #). Lo demás («red», dos colores juntos) queda vacío: nunca llega a la página algo sin validar.
export function colorDe(v) {
  const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(String(v || '').trim());
  if (!m) return '';
  const h = m[1].toLowerCase();
  return h.length === 3 ? h.replace(/./g, c => c + c) : h;
}

// Qué medio es una estación, por sus etiquetas. null: no es una estación de pasajeros.
function medioDeEstacion(t) {
  if (t.amenity === 'ferry_terminal') return 'barco';
  if (t.aerialway === 'station') return 'tele';
  if (t.railway === 'tram_stop') return 'tranvia';
  if (t.railway !== 'station' && t.railway !== 'halt') return null;
  if (t.station === 'funicular' || t.funicular === 'yes') return 'funi';
  if (/^(subway|light_rail|monorail)$/.test(t.station || '') || t.subway === 'yes' || t.light_rail === 'yes' || t.monorail === 'yes') return 'metro';
  if (t.tram === 'yes' && t.train !== 'yes') return 'tranvia';
  return 'tren';
}
// Por qué una estación no entra (o null si entra)
function fueraEstacion(t, medio) {
  if (medio === 'barco' && (t.tourism || t.attraction === 'boat_ride' || t.mooring === 'cruise')) return 'barco turístico';
  if (medio === 'tren' && (/^(miniature|freight)$/.test(t.station || '') || /^(freight|industrial|military|test)$/.test(t.usage || ''))) return 'no es una estación de pasajeros';
  return null;
}
// Qué medio es un recorrido y, si no entra, por qué
function medioDeRuta(t) {
  const r = t.route;
  if (r === 'subway' || r === 'light_rail' || r === 'monorail') return { medio: 'metro' };
  if (r === 'tram') return { medio: 'tranvia' };
  if (r === 'funicular') return { medio: 'funi' };
  if (r === 'aerialway') return { medio: 'tele' };
  if (r === 'ferry') return t.tourism ? { medio: 'barco', motivo: 'barco turístico' } : { medio: 'barco' };
  if (r === 'train') {
    if (/(^|;)\s*commuter\s*(;|$)/.test(t.service || '') || /^(suburban|urban)$/.test(t.passenger || '')) return { medio: 'tren' };
    if (/night/.test(t.service || '')) return { medio: 'tren', motivo: 'tren nocturno' };
    return { medio: 'tren', motivo: t.service || t.passenger ? 'tren de larga distancia o regional' : 'tren sin tipo de servicio' };
  }
  return { medio: null, motivo: 'no es transporte de pasajeros' };
}
// Lo que se saca a mano: { medio, motivo, …etiqueta: valor exacto }. Vale para líneas y para estaciones.
const sacada = (ajustes, medio, t) => ((ajustes && ajustes.fuera) || []).find(a => a.medio === medio && Object.keys(a).filter(k => k !== 'medio' && k !== 'motivo').every(k => t[k] === a[k]));
const nombreRuta = t => String(t.ref || t.name || '').trim().slice(0, 48);
const queRuta = t => `${t.route} ${[t.ref, t.name].filter(Boolean).join(' · ') || '(sin nombre)'}`.slice(0, 110);

// La etiqueta de la ciudad para los tramos en transporte: metro, tranvía, ómnibus y barco regular, los que tenga y en ese orden (tren, funicular y
// teleférico no entran: llevan a un punto, no recorren la ciudad). Metro y tranvía cuentan con una línea o con 3 estaciones; el ómnibus, con 3 paradas;
// el barco, con una línea. '' si no hay nada: la app dice «transporte público».
export function etiquetaDe(datos) {
  const lineas = m => datos.l.filter(l => MEDIOS[l[0]] === m).length, est = m => datos.e.filter(e => MEDIOS[e[0]] === m).length;
  const hay = [];
  if (lineas('metro') || est('metro') >= 3) hay.push('metro');
  if (lineas('tranvia') || est('tranvia') >= 3) hay.push('tranvía');
  if (datos.bus >= 3) hay.push('ómnibus');
  if (lineas('barco')) hay.push('barco');
  if (hay.length < 2) return hay.join('');
  const ultimo = hay[hay.length - 1];
  return hay.slice(0, -1).join(', ') + (/^h?[oó]/i.test(ultimo) ? ' u ' : ' o ') + ultimo;
}

// crudo (lo que deja reducirTransporte) + ajustes de la ciudad → { datos, control }.
//   datos:   { v: 1, e: [[medio, nombre, lat, lng]], l: [[medio, número, color, [secuencias de estaciones]]], bus: cantidad de paradas de ómnibus }
//   control: { medios: { metro: { est, lineas }, … }, sinLinea: { medio: n }, bus, descartes: [{ que, motivo, n }], bytes, etiqueta }
export function armarTransporte(crudo, ajustes = {}) {
  const descartes = new Map();
  const descarta = (que, motivo) => { const k = que + '\n' + motivo, d = descartes.get(k); if (d) d.n++; else descartes.set(k, { que, motivo, n: 1 }); };

  // 1. Estaciones de OpenStreetMap, unidas por medio y nombre
  const est = [];   // { medio, nombre, nm, lat, lng, pts: [{lat,lng}], lineas: Set }
  const nueva = (medio, nombre, p) => { const e = { medio, nombre, nm: norm(nombre), lat: p.lat, lng: p.lng, pts: [p], lineas: new Set() }; est.push(e); return e; };
  for (const x of [...(crudo.est || [])].sort(porClave)) {
    const t = x.t || {}, medio = medioDeEstacion(t);
    if (!medio) continue;
    const nombre = String(t.name || '').trim();
    const a = sacada(ajustes, medio, t), motivo = a ? a.motivo : fueraEstacion(t, medio);
    if (motivo) { descarta(`estación ${nombre || '(sin nombre)'}`, motivo); continue; }
    const p = { lat: x.lat, lng: x.lng }, nm = norm(nombre);
    const igual = nm && est.find(e => e.medio === medio && e.nm === nm && metros(e, p) <= UNIR_M);
    if (igual) { igual.pts.push(p); igual.lat = igual.pts.reduce((s, q) => s + q.lat, 0) / igual.pts.length; igual.lng = igual.pts.reduce((s, q) => s + q.lng, 0) / igual.pts.length; }
    else nueva(medio, nombre, p);
  }
  // Una parada de una línea → su estación (o una nueva, si OpenStreetMap no tiene la estación)
  const estacionDe = (medio, lat, lng, nombre) => {
    const p = { lat, lng }, nm = norm(nombre);
    let mejor = null, d = Infinity;
    if (nm) for (const e of est) if (e.medio === medio && e.nm === nm) { const m = metros(e, p); if (m <= PARADA_NOMBRE_M && m < d) { mejor = e; d = m; } }
    if (!mejor) for (const e of est) if (e.medio === medio) { const m = metros(e, p); if (m <= PARADA_CERCA_M && m < d) { mejor = e; d = m; } }
    return mejor || nueva(medio, String(nombre || '').trim(), p);
  };

  // 2. Líneas: los recorridos que entran, juntados por medio, número y red
  const lineas = new Map();   // clave → { medio, ref, red, color, secs: [[estaciones]] }
  for (const x of [...(crudo.rutas || [])].sort(porClave)) {
    const t = x.t || {}, m = medioDeRuta(t);
    if (!m.medio) continue;
    const a = sacada(ajustes, m.medio, t), motivo = a ? a.motivo : m.motivo || ((x.p || []).length < 2 ? 'sin paradas en la ciudad' : null);
    if (motivo) { descarta(queRuta(t), motivo); continue; }
    const sec = [];
    for (const [lat, lng, nombre] of x.p) { const e = estacionDe(m.medio, lat, lng, nombre); if (sec[sec.length - 1] !== e) sec.push(e); }
    if (sec.length < 2) { descarta(queRuta(t), 'sin paradas en la ciudad'); continue; }
    const ref = nombreRuta(t) || '?', k = m.medio + '\n' + ref + '\n' + (t.ref ? String(t.network || '') : '');
    if (!lineas.has(k)) lineas.set(k, { medio: m.medio, ref, red: String(t.network || ''), color: '', secs: [] });
    const l = lineas.get(k);
    if (!l.color) l.color = colorDe(t.colour);
    l.secs.push(sec);
  }

  // 3. Qué estaciones quedan: las que tienen línea y las que tienen nombre (un terminal de barco, solo si pasa una línea)
  for (const l of lineas.values()) for (const s of l.secs) for (const e of s) e.lineas.add(l);
  const quedan = est.filter(e => e.lineas.size || (e.nombre && e.medio !== 'barco'))
    .sort((a, b) => MEDIOS.indexOf(a.medio) - MEDIOS.indexOf(b.medio) || menor(a.nombre, b.nombre) || a.lat - b.lat || a.lng - b.lng);
  const idx = new Map(quedan.map((e, i) => [e, i]));

  // 4. Secuencias de cada línea: no se repite la misma, su inversa ni una contenida en otra
  const dentroDe = (corta, larga) => { for (let i = 0; i + corta.length <= larga.length; i++) if (corta.every((v, j) => larga[i + j] === v)) return true; return false; };
  const L = [...lineas.values()].sort((a, b) => MEDIOS.indexOf(a.medio) - MEDIOS.indexOf(b.medio) || natural(a.ref, b.ref) || menor(a.red, b.red)).map(l => {
    const todas = l.secs.map(s => s.map(e => idx.get(e))).sort((a, b) => b.length - a.length);   // estable: a igual largo, el orden de los recorridos
    const quedanS = [];
    for (const s of todas) { const inv = [...s].reverse(); if (!quedanS.some(q => dentroDe(s, q) || dentroDe(inv, q))) quedanS.push(s); }
    quedanS.sort((a, b) => b.length - a.length || menor(a.join(','), b.join(',')) || 0);
    return [MEDIOS.indexOf(l.medio), l.ref, l.color, quedanS];
  });

  const datos = { v: 1, e: quedan.map(e => [MEDIOS.indexOf(e.medio), e.nombre, r5(e.lat), r5(e.lng)]), l: L, bus: (crudo.bus || []).length };
  const medios = {}, sinLinea = {};
  for (const m of MEDIOS) medios[m] = { est: quedan.filter(e => e.medio === m).length, lineas: L.filter(l => MEDIOS[l[0]] === m).length };
  for (const e of quedan) if (!e.lineas.size) sinLinea[e.medio] = (sinLinea[e.medio] || 0) + 1;
  const control = { medios, sinLinea, bus: datos.bus, descartes: [...descartes.values()].sort((a, b) => menor(a.motivo, b.motivo) || menor(a.que, b.que)),
    bytes: Buffer.byteLength(JSON.stringify(datos)), etiqueta: etiquetaDe(datos) };
  return { datos, control };
}
