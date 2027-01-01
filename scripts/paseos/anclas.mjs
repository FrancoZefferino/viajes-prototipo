// v58.21 · Anclas de los paseos a pie: los puntos por donde tiene que pasar un recorrido.
// Ninguna coordenada sale de memoria: cada ancla es una referencia a un dato ya bajado, y acá se la busca.
//   b:<id>                 un lugar de Belanco de esa ciudad (por ejemplo b:wd-Q644464)
//   wd:Q…                  una fila de Wikidata bajada por el importador (raw/<ciudad>.wd.json)
//   osm:n…                 un nodo de OpenStreetMap (un mirador, una fuente, una escalera)
//   osm:w… / osm:r…        una vía o una relación de OpenStreetMap: su punto medio si es una línea, su centro si es un área
//   osm:w…@0.25            el punto a esa fracción (0 a 1) del largo de la vía
// Este archivo no usa internet: lee lo que dejó scripts/importador/descargar.mjs (etapas wikidata, osmn y paseosf).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const KY = 110.57, kxOf = lat => 111.32 * Math.cos(lat * Math.PI / 180);
const r6 = v => +(+v).toFixed(6);

// el punto a la fracción f (0 a 1) del largo de una línea [[lat, lng], …]
export function puntoEn(g, f) {
  const kx = kxOf(g[0][0]), acc = [0];
  for (let i = 1; i < g.length; i++) acc.push(acc[i - 1] + Math.hypot((g[i][1] - g[i - 1][1]) * kx, (g[i][0] - g[i - 1][0]) * KY));
  const meta = acc[acc.length - 1] * f;
  for (let i = 1; i < g.length; i++) {
    if (meta <= acc[i]) {
      const seg = acc[i] - acc[i - 1], u = seg > 0 ? (meta - acc[i - 1]) / seg : 0;
      return [r6(g[i - 1][0] + u * (g[i][0] - g[i - 1][0])), r6(g[i - 1][1] + u * (g[i][1] - g[i - 1][1]))];
    }
  }
  return [r6(g[g.length - 1][0]), r6(g[g.length - 1][1])];
}
const cerrada = g => g.length > 3 && g[0][0] === g[g.length - 1][0] && g[0][1] === g[g.length - 1][1];

// cómo se llama un elemento de OpenStreetMap; sin nombre, qué es (para que los informes se entiendan)
const QUE_ES = ['tourism', 'historic', 'man_made', 'bridge', 'leisure', 'natural', 'amenity', 'place', 'highway', 'railway', 'waterway'];
export function nombreOsm(e) {
  const t = e.t || {};
  const n = t['name:es'] || t.name || t['name:en'];
  if (n) return String(n);
  const k = QUE_ES.find(c => t[c]);
  return k ? `(sin nombre: ${k}=${t[k]})` : `(sin nombre: ${e.k})`;
}

// ref → { ref, nombre, lat, lng }. Si la referencia no está en los datos bajados o está mal escrita, tira un error que la nombra.
export function resolver(ref, datos) {
  const mal = motivo => { throw new Error(`«${ref}»: ${motivo}`); };
  if (typeof ref !== 'string') mal('la referencia tiene que ser un texto');
  let m = /^b:([A-Za-z0-9_-]+)$/.exec(ref);
  if (m) {
    const it = (datos.belanco || {})[m[1]];
    if (!it) mal('no hay un lugar de Belanco con ese id en esta ciudad');
    return { ref, nombre: it.name, lat: it.lat, lng: it.lng };
  }
  m = /^wd:(Q\d+)$/.exec(ref);
  if (m) {
    const f = (datos.wd || {})[m[1]];
    if (!f) mal('no está en las filas de Wikidata bajadas para esta ciudad');
    return { ref, nombre: f.nombre || f.es || f.en || m[1], lat: f.lat, lng: f.lng };
  }
  m = /^osm:([nwr]\d+)(?:@(\d+(?:\.\d+)?))?$/.exec(ref);
  if (m) {
    const e = (datos.osm || {})[m[1]];
    if (!e) mal('no está en los elementos de OpenStreetMap bajados para esta ciudad');
    const linea = Array.isArray(e.g) && e.g.length >= 2 ? e.g : null;
    if (m[2] != null) {
      const f = +m[2];
      if (!(f >= 0 && f <= 1)) mal('la fracción va de 0 a 1');
      if (!linea) mal('la fracción solo sirve en una vía que trae su recorrido');
      const p = puntoEn(linea, f);
      return { ref, nombre: nombreOsm(e), lat: p[0], lng: p[1] };
    }
    if (linea && !cerrada(linea)) { const p = puntoEn(linea, 0.5); return { ref, nombre: nombreOsm(e), lat: p[0], lng: p[1] }; }
    if (typeof e.lat !== 'number' || typeof e.lng !== 'number') mal('el elemento bajado no trae coordenadas');
    return { ref, nombre: nombreOsm(e), lat: e.lat, lng: e.lng };
  }
  return mal('no tiene la forma b:<id>, wd:Q…, osm:n…, osm:w… u osm:r… (con @fracción opcional en una vía)');
}

// Los lugares de la ciudad tal como los usa la app (sin sus paseos). También los repetidos (v58.69): un paseo puede pasar por uno (la Fuente de Neptuno, en su plaza).
export async function lugaresDe(ciudad) {
  const { rawOf } = await import('../ciudades-fuente.mjs');
  const D = await import('../../src/data/index.js');
  if (!D.isLoaded(ciudad)) D.registerCity(ciudad, await rawOf(ciudad));
  return D.cityAll(ciudad).filter(it => it.cat !== 'paseo');
}

// Junta todo lo bajado de una ciudad: { belanco, wd, osm, wikis, wv }. Lo usan el generador y la etapa que pide los trazados (paseost):
// una sola lectura de las fuentes, para que un ancla no pueda resolverse distinto al trazar que al generar.
//   belanco: lugares de Belanco por id · wd: filas de Wikidata por Q · osm: elementos de OpenStreetMap por clave (n…, w…, r…)
//   wikis: títulos de Wikipedia que figuran en esos datos (con espacios) · wv: los artículos de Wikivoyage bajados { es: [artículo…], en: […] }
export async function cargarDatos(rawDir, ciudad, { lugares } = {}) {
  const leer = (f, vacio) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : vacio);
  const lista = lugares || await lugaresDe(ciudad);
  const belanco = {}, wd = {}, osm = {}, wikis = new Set();
  const titulo = s => String(s).replace(/_/g, ' ').trim();
  for (const it of lista) { if (it.cat === 'paseo') continue; belanco[it.id] = it; if (it.wiki) wikis.add(titulo(it.wiki)); }
  for (const f of leer(join(rawDir, ciudad + '.wd.json'), [])) { if (!f || !f.q) continue; wd[f.q] = f; if (f.en) wikis.add(titulo(f.en)); }
  for (const e of leer(join(rawDir, ciudad + '.osmn.json'), [])) if (e && e.k) osm[e.k] = e;
  for (const e of leer(join(rawDir, 'paseos', ciudad + '.osm.json'), [])) if (e && e.k) osm[e.k] = e;
  const wv = leer(join(rawDir, 'paseos', ciudad + '.wv.json'), null) || {}, articulos = v => (Array.isArray(v) ? v.filter(Boolean) : []);
  return { belanco, wd, osm, wikis, wv: { es: articulos(wv.es), en: articulos(wv.en) } };
}
