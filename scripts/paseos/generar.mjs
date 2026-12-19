#!/usr/bin/env node
// v58.21 · Genera los paseos a pie de una ciudad con datos abiertos. No usa internet.
//
//   definiciones (scripts/paseos/definiciones/<ciudad>.mjs)   lo que escribe una persona: anclas, nombres, texto y de dónde sale cada hecho
// + lo bajado (rama importador-datos, carpeta raw/)            lugares, Wikidata, OpenStreetMap, Wikivoyage y el recorrido que calculó el servicio de rutas
// → src/data/paseos/<ciudad>.js                                los paseos que pasan todos los controles (entran a la app)
// → scripts/paseos/controles/<ciudad>.json                     el rastro de cada uno: anclas, valores medidos, avisos, huella del recorrido crudo, descartados
//
// Un paseo con una falla no se escribe: queda en «descartados» con su motivo. Una ciudad puede terminar con un paseo o con ninguno.
// Generar dos veces con lo mismo da exactamente lo mismo (no hay fechas de hoy ni orden al azar).
//
// Uso:  node scripts/paseos/generar.mjs --raw <dir de raw> [--out src/data/paseos] [--controles scripts/paseos/controles] [--informe <archivo.md>]
//                                         [--defs scripts/paseos/definiciones] [ciudad …]
//   sin ciudades: todas las que tienen definiciones.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { trazaDe, resumenDe, largoKm } from './geo.mjs';
import { resolver, cargarDatos } from './anclas.mjs';
import { controlar, minutos, REFERENCIAS } from './controles.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url)), RAIZ = resolve(AQUI, '..', '..');
const DIR_DEFS = join(AQUI, 'definiciones'), DIR_OUT = join(RAIZ, 'src', 'data', 'paseos'), DIR_CTRL = join(AQUI, 'controles');
const sha256 = s => createHash('sha256').update(s).digest('hex');
const titulo = s => String(s).replace(/_/g, ' ').trim().toLocaleLowerCase('en');

// De dónde sale un hecho: «osm:w123», «wikidata:Q42» o «wikivoyage:es:Oslo». Devuelve el nombre de la fuente si está en lo bajado; si no, null.
export function fuenteDe(fuente, datos) {
  const s = String(fuente || '');
  let m = /^osm:([nwr]\d+)$/.exec(s);
  if (m) return (datos.osm || {})[m[1]] ? 'OpenStreetMap' : null;
  m = /^wikidata:(Q\d+)$/.exec(s);
  if (m) return (datos.wd || {})[m[1]] || (datos.belanco || {})['wd-' + m[1]] ? 'Wikidata' : null;
  m = /^wikivoyage:(es|en):(.+)$/.exec(s);
  if (m) return ((datos.wv || {})[m[1]] || []).some(a => a && a.titulo && titulo(a.titulo) === titulo(m[2])) ? 'Wikivoyage' : null;
  return null;
}

const mismosPuntos = (puntos, anclas) => Array.isArray(puntos) && puntos.length === anclas.length
  && puntos.every((p, i) => Math.abs(p[0] - anclas[i].lat) < 1e-6 && Math.abs(p[1] - anclas[i].lng) < 1e-6);

// Una definición + su recorrido crudo → { paseo, fallas, avisos, registro }. Con alguna falla, paseo es null.
// ctx: { ruta, datos, ciudad: { id, walkFactor }, otros: [{ id, traza }], idsUsados: Set }
export function armarPaseo(def, { ruta, datos, ciudad, otros = [], idsUsados = new Set() }) {
  const fallas = [], no = () => ({ paseo: null, fallas, avisos: [], registro: null });
  if (!def || typeof def.id !== 'string') { fallas.push('definición: falta el id'); return no(); }
  for (const k of ['nombre', 'desde', 'hasta', 'desc', 'tip']) if (typeof def[k] !== 'string') fallas.push(`definición: falta «${k}»`);
  for (const k of ['anclas', 'nombra', 'hechos']) if (!Array.isArray(def[k])) fallas.push(`definición: «${k}» tiene que ser una lista`);
  if (fallas.length) return no();

  // anclas y lugares que el texto nombra: todos tienen que estar en lo bajado
  const buscar = (refs, que) => refs.map(r => { try { return resolver(r, datos); } catch (e) { fallas.push(`${que} ${e.message}`); return null; } });
  const anclas = buscar(def.anclas, 'ancla'), nombrados = buscar(def.nombra, 'lugar nombrado');

  // hechos: cada uno con una fuente que se pueda ir a mirar en lo bajado
  if (!def.hechos.length) fallas.push('hechos: el texto no cita ninguna fuente');
  const citadas = new Set();
  for (const h of def.hechos) {
    const f = h && typeof h.dato === 'string' && h.dato.trim() ? fuenteDe(h.fuente, datos) : null;
    if (f) citadas.add(f);
    else fallas.push(`hecho «${h && h.dato}»: su fuente (${h && h.fuente}) no está en los datos bajados o no tiene la forma osm:…, wikidata:Q… o wikivoyage:<idioma>:<artículo>`);
  }
  const fuentes = REFERENCIAS.filter(r => citadas.has(r));
  if (def.refs != null && JSON.stringify([...def.refs].sort()) !== JSON.stringify([...fuentes].sort())) {
    fallas.push(`refs: la definición dice [${def.refs.join(', ')}] y los hechos citan [${fuentes.join(', ')}] (además de OpenStreetMap)`);
  }

  // el recorrido crudo: tiene que existir y haberse pedido con estas mismas anclas, en estos mismos lugares
  if (!ruta) fallas.push('sin trazado: todavía no se le pidió al servicio de rutas el recorrido de este paseo');
  else if (JSON.stringify(ruta.anclas) !== JSON.stringify(def.anclas)) fallas.push('trazado viejo: el recorrido guardado se pidió con otras anclas; hay que pedirlo de nuevo');
  else if (!anclas.includes(null) && !mismosPuntos(ruta.puntos, anclas)) fallas.push('trazado viejo: las anclas cambiaron de lugar desde que se pidió el recorrido; hay que pedirlo de nuevo');
  if (fallas.length) return no();

  const resp = ruta.respuesta || {}, r0 = resp.code === 'Ok' && Array.isArray(resp.routes) ? resp.routes[0] : null;
  const coords = r0 && r0.geometry && r0.geometry.coordinates;
  if (!Array.isArray(coords) || coords.length < 2) { fallas.push(`trazado: el servicio de rutas contestó «${resp.code || 'nada'}» y no dio un recorrido`); return no(); }

  const traza = trazaDe(coords), km = +largoKm(traza).toFixed(2);
  const paseo = { id: def.id, name: def.nombre, wiki: def.wiki ? String(def.wiki).trim().replace(/ /g, '_') : null, km, visit: minutos(km, ciudad.walkFactor),
    desc: def.desc, tip: def.tip, desde: def.desde, hasta: def.hasta };
  if (def.dir != null) paseo.dir = def.dir;
  if (def.deSiempre != null) paseo.deSiempre = def.deSiempre;   // v58.22: uno de los paseos de siempre, revisado: conserva su id (ver controles.mjs)
  paseo.fuentes = fuentes; paseo.path = resumenDe(traza); paseo.traza = traza;

  const c = controlar(paseo, { ciudad, anclas, nombrados, otros, idsUsados, wikis: datos.wikis, ruta: { code: resp.code, distance: r0.distance } });
  if (c.fallas.length) { fallas.push(...c.fallas); return no(); }
  const conDist = (lista, medidos) => lista.map((a, i) => ({ ref: a.ref, nombre: a.nombre, lat: a.lat, lng: a.lng, distM: medidos[i].distM }));
  const registro = { anclas: conDist(anclas, c.valores.anclas), nombrados: conDist(nombrados, c.valores.nombrados), hechos: def.hechos, valores: c.valores, avisos: c.avisos,
    ruta: { sha256: sha256(JSON.stringify(ruta.respuesta)), pedido: ruta.pedido || null, cuando: ruta.cuando || null, distanciaM: r0.distance } };
  return { paseo, fallas, avisos: c.avisos, registro };
}

function archivoDe(ciudad, paseos) {
  const cuerpo = paseos.map(p => ['  {', ...Object.keys(p).map(k => `    ${k}: ${JSON.stringify(p[k])},`), '  },'].join('\n')).join('\n');
  return `// Paseos a pie de ${ciudad.name || ciudad.id}. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/${ciudad.id}.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/${ciudad.id}.json.
export const PASEOS = [
${cuerpo}
];
`;
}

function informeDe(ciudad, paseos, registro, descartados) {
  const dudosos = paseos.filter(p => registro.paseos[p.id].avisos.length);
  const out = [`## ${ciudad.name || ciudad.id} (${ciudad.id})`, '',
    `Generados: ${paseos.length} · con avisos (dudosos): ${dudosos.length} · descartados: ${descartados.length}`, ''];
  if (paseos.length) {
    out.push('| Paseo | km | min | puntos (traza → resumen) | avisos |', '|---|---|---|---|---|');
    for (const p of paseos) {
      const av = registro.paseos[p.id].avisos;
      out.push(`| \`${p.id}\` ${p.name} | ${String(p.km).replace('.', ',')} | ${p.visit} | ${p.traza.length} → ${p.path.length} | ${av.length ? 'DUDOSO: ' + av.join(' · ') : '—'} |`);
    }
    out.push('');
  }
  if (descartados.length) {
    out.push('**Descartados** (no entran a la app):', '');
    for (const d of descartados) out.push(`- \`${d.id}\`: ${d.fallas.join(' | ')}`);
    out.push('');
  }
  return out.join('\n');
}

// Genera los paseos de una ciudad. → { escritos: [id], descartados: [{ id, fallas }], avisos: { id: [aviso] }, informe }
//   defs: las definiciones, en orden · rawDir: la carpeta raw/ bajada · outDir y ctrlDir: dónde se escriben el archivo de paseos y el de controles
//   lugares, ciudad y rutas se pueden pasar para probar; si no, salen de los datos de la app y de raw/paseos/<ciudad>.rutas.json.
export async function generarCiudad(ciudadId, { rawDir, defs, outDir = DIR_OUT, ctrlDir = DIR_CTRL, lugares, ciudad, rutas } = {}) {
  if (!rawDir || !Array.isArray(defs)) throw new Error('generarCiudad: hacen falta rawDir y defs');
  const C = ciudad || (await import('../../src/data/cities.js')).CITIES.find(c => c.id === ciudadId);
  if (!C) throw new Error(`generarCiudad: no existe la ciudad «${ciudadId}»`);
  const datos = await cargarDatos(rawDir, ciudadId, { lugares });
  const fr = join(rawDir, 'paseos', ciudadId + '.rutas.json');
  const R = rutas || (existsSync(fr) ? JSON.parse(readFileSync(fr, 'utf8')) : {});
  const paseos = [], descartados = [], avisos = {}, otros = [], idsUsados = new Set(), registro = { ciudad: ciudadId, paseos: {}, descartados: {} };
  for (const def of defs) {
    const id = def && typeof def.id === 'string' ? def.id : '(sin id)';
    const r = armarPaseo(def, { ruta: R[id], datos, ciudad: { id: ciudadId, walkFactor: C.walkFactor || 1 }, otros, idsUsados });
    if (!r.paseo) { descartados.push({ id, fallas: r.fallas }); registro.descartados[id] = r.fallas; continue; }
    paseos.push(r.paseo); otros.push({ id, traza: r.paseo.traza }); idsUsados.add(id); registro.paseos[id] = r.registro;
    if (r.avisos.length) avisos[id] = r.avisos;
  }
  mkdirSync(ctrlDir, { recursive: true });
  writeFileSync(join(ctrlDir, ciudadId + '.json'), JSON.stringify(registro, null, 1) + '\n');
  const archivo = join(outDir, ciudadId + '.js');
  if (paseos.length) { mkdirSync(outDir, { recursive: true }); writeFileSync(archivo, archivoDe({ id: ciudadId, name: C.name }, paseos)); }
  else rmSync(archivo, { force: true });      // una ciudad sin ningún paseo no deja archivo: la app dice que todavía no tiene
  return { escritos: paseos.map(p => p.id), descartados, avisos, informe: informeDe({ id: ciudadId, name: C.name }, paseos, registro, descartados) };
}

async function main(argv) {
  const op = { raw: null, out: DIR_OUT, controles: DIR_CTRL, informe: null, defs: DIR_DEFS }, ciudades = [];
  for (let i = 0; i < argv.length; i++) {
    const m = /^--(raw|out|controles|informe|defs)$/.exec(argv[i]);
    if (m) op[m[1]] = resolve(argv[++i] || '');
    else if (/^[a-z0-9]+$/.test(argv[i])) ciudades.push(argv[i]);
    else throw new Error(`no entiendo «${argv[i]}»`);
  }
  if (!op.raw || !existsSync(op.raw)) throw new Error('falta --raw <carpeta raw/ bajada de la rama importador-datos>');
  const lista = ciudades.length ? ciudades : (existsSync(op.defs) ? readdirSync(op.defs) : []).filter(f => f.endsWith('.mjs')).map(f => f.slice(0, -4)).sort();
  const partes = [];
  let total = 0, dudosos = 0, fuera = 0;
  for (const c of lista) {
    const f = join(op.defs, c + '.mjs');
    if (!existsSync(f)) throw new Error(`no hay definiciones para «${c}» (${f})`);
    const defs = (await import(pathToFileURL(f).href)).default;
    const r = await generarCiudad(c, { rawDir: op.raw, defs, outDir: op.out, ctrlDir: op.controles });
    total += r.escritos.length; dudosos += Object.keys(r.avisos).length; fuera += r.descartados.length;
    partes.push(r.informe);
    console.log(`${c}: ${r.escritos.length} paseo(s)${Object.keys(r.avisos).length ? `, ${Object.keys(r.avisos).length} con avisos` : ''}${r.descartados.length ? `, ${r.descartados.length} descartado(s)` : ''}`);
    for (const d of r.descartados) console.log(`  ✗ ${d.id}: ${d.fallas.join(' | ')}`);
    for (const [id, av] of Object.entries(r.avisos)) console.log(`  ! ${id}: ${av.join(' | ')}`);
  }
  console.log(`Total: ${total} paseo(s) en ${lista.length} ciudad(es) · ${dudosos} con avisos · ${fuera} descartado(s)`);
  if (op.informe) writeFileSync(op.informe, `# Paseos a pie generados\n\n${partes.join('\n')}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(e => { console.error('generar.mjs: ' + (e && e.message ? e.message : e)); process.exit(1); });
}
