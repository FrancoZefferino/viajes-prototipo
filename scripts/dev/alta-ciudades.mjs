// Alta de ciudades en bloque (Etapas 1 a 4 del catálogo): lee una tabla (scripts/dev/altas/etapa-N.mjs) y agrega cada ciudad que todavía no está
// en los lugares donde hay que darla de alta:
//   src/data/cities.js ......... el índice (nombre, país, centro, zoom, frase, moneda, wikiWord, código de país, caja de búsqueda de alojamiento)
//   src/lib/tz.js .............. la zona horaria
//   scripts/importador/ciudades.mjs ... el importador (CIUDADES) y, si no usa euro, su moneda (MONEDA)
// Es idempotente: una ciudad que ya está no se vuelve a agregar. No toca nada más (monedas nuevas, ranking de países, fuentes: se hacen aparte).
// Uso:  node scripts/dev/alta-ciudades.mjs scripts/dev/altas/etapa-1.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const tabla = process.argv[2];
if (!tabla) { console.error('Uso: node scripts/dev/alta-ciudades.mjs scripts/dev/altas/etapa-N.mjs'); process.exit(2); }
const { ETAPA, PRESETS, ALTAS } = await import(pathToFileURL(resolve(tabla)).href);

const F = { cities: 'src/data/cities.js', tz: 'src/lib/tz.js', imp: 'scripts/importador/ciudades.mjs' };
const txt = Object.fromEntries(Object.entries(F).map(([k, f]) => [k, readFileSync(f, 'utf8')]));
const q = s => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const num = n => String(+n);
const ISO = { '€': 'EUR', '£': 'GBP', 'Kč': 'CZK' };   // los símbolos de siempre (monedas.js, DE_SIMBOLO); el resto se escribe con su código ISO

const yaEstan = new Set([...txt.cities.matchAll(/\{ id: '([a-z]+)',/g)].map(m => m[1]));
const nuevas = ALTAS.filter(a => !yaEstan.has(a[0]));
if (!nuevas.length) { console.log('Nada para agregar: las', ALTAS.length, 'ciudades ya están.'); process.exit(0); }

const lineas = { cities: [], imp: [], tz: [], moneda: [] };
for (const [id, nombre, pais, lng, lat, km, clase, lang, alias, nivel, cur, wiki, cc, tz, walk, frase] of nuevas) {
  const P = PRESETS[clase];
  if (!P) throw new Error(`${id}: clase desconocida «${clase}»`);
  const hw = (1.6 * km) / (111.32 * Math.cos((lat * Math.PI) / 180)), hh = (1.6 * km) / 111.32;
  const viewbox = `${(lng - hw).toFixed(2)},${(lat + hh).toFixed(2)},${(lng + hw).toFixed(2)},${(lat - hh).toFixed(2)}`;
  const zoom = Math.min(13.2, Math.max(12.2, +(13.4 - 0.1 * km).toFixed(1)));
  lineas.cities.push(`  { id: ${q(id)}, name: ${q(nombre)}, country: ${q(pais)}, ready: true, center: [${num(lng)}, ${num(lat)}], zoom: ${zoom}, blurb: ${q(frase)}, cur: ${q(cur)}, wikiWord: ${q(wiki)}, cc: ${q(cc)}, viewbox: ${q(viewbox)}${walk ? `, walkFactor: ${num(walk)}` : ''} },`);
  lineas.imp.push(`  { id: ${q(id)}, nombre: ${q(nombre)}, lng: ${num(lng)}, lat: ${num(lat)}, km: ${num(km)}, lang: ${q(lang)}, alias: [${alias.map(q).join(', ')}], dl: ${P.dl}, minSl: ${P.minSl}, tope: ${P.tope}${P.minimo ? `, minimo: ${P.minimo}` : ''}, famaParque: 0.8, existente: false${nivel !== 1 ? `, nivel: ${num(nivel)}` : ''}, excluir: [] },`);
  lineas.tz.push(`${id}: ${q(tz)}`);
  const iso = ISO[cur] || cur;
  if (iso !== 'EUR') lineas.moneda.push(`${id}: { moneda: ${q(iso)} }`);
}

function insertarAntes(clave, ancla, texto, marcaFinal = '') {
  const i = txt[clave].indexOf(ancla);
  if (i < 0) throw new Error(`${F[clave]}: no encuentro el lugar donde agregar («${ancla.replace(/\n/g, '\\n')}»)`);
  if (txt[clave].indexOf(ancla, i + 1) >= 0) throw new Error(`${F[clave]}: el lugar donde agregar aparece más de una vez`);
  txt[clave] = txt[clave].slice(0, i) + texto + marcaFinal + txt[clave].slice(i);
}
// índice: antes del «];» que cierra LISTA (la línea de comentarios que sigue es la de «cur:»)
insertarAntes('cities', '\n];\n// cur: la moneda', `\n${lineas.cities.join('\n')}`);
// zonas horarias: antes del « };» que cierra TZ (la última entrada no lleva coma: se la pone)
{
  const ancla = ' };\nexport const tzOf';
  const filas = [];
  for (let i = 0; i < lineas.tz.length; i += 4) filas.push('  ' + lineas.tz.slice(i, i + 4).join(', '));
  insertarAntes('tz', ancla, `,\n  // Etapa ${ETAPA} · ${nuevas.length} ciudades más\n${filas.join(',\n')}`);
}
// importador: antes del «];» que cierra CIUDADES
insertarAntes('imp', '\n];\n\n// Moneda de cada ciudad', `\n  // Etapa ${ETAPA} del catálogo (${nuevas.length} ciudades)\n${lineas.imp.join('\n')}`);
if (lineas.moneda.length) insertarAntes('imp', '\n};\n// { moneda: la de la ciudad', `\n  // Etapa ${ETAPA}\n  ${lineas.moneda.join(', ')},`);

for (const [k, f] of Object.entries(F)) writeFileSync(f, txt[k]);
console.log(`Agregadas ${nuevas.length} ciudades (${nuevas.map(a => a[0]).join(', ')}); ya estaban ${ALTAS.length - nuevas.length}.`);
