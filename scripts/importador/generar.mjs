// De los datos crudos (raw/) a los archivos de lugares de la app (src/data/gen/) + un informe para revisar.
// No usa internet. Uso:  node scripts/importador/generar.mjs [--raw raw] [--out src/data/gen] [--informe informe.md] [ciudad …]
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { CIUDADES, monedaDe } from './ciudades.mjs';
import { elegir, fusionar, aFila, tipoDe, aplicarCoord, TIPOS } from './armar.mjs';
import { nativos, nativosForzados } from './nativos.mjs';
import { COTIZACION } from '../../src/data/monedas.js';

const arg = (n, def) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : def; };
const RAW = arg('raw', 'raw'), OUT = arg('out', 'src/data/gen'), INFORME = arg('informe', '');
const quiero = process.argv.slice(2).filter((a, i, v) => !a.startsWith('--') && !(i > 0 && v[i - 1].startsWith('--')));

// Dónde están los lugares escritos a mano de cada ciudad y qué moneda usa.
const MANO = { paris: 'places', roma: 'roma', madrid: 'madrid', barcelona: 'barcelona', berlin: 'berlin', munich: 'munich', venecia: 'venecia', lisboa: 'lisboa', praga: 'praga', viena: 'viena', londres: 'londres' };
// (la moneda de cada ciudad y su nivel de precios están en ciudades.mjs: monedaDe)
const MINIMO_CIUDAD_CHICA = 30;

const leer = f => JSON.parse(readFileSync(`${RAW}/${f}`, 'utf8'));
const clases = leer('clases.json').clases;
mkdirSync(OUT, { recursive: true });
const informe = [];
const resumen = [];

for (const c of CIUDADES.filter(x => !quiero.length || quiero.includes(x.id))) {
  if (!existsSync(`${RAW}/${c.id}.wd.json`)) { informe.push(`## ${c.nombre}\nSin datos de Wikidata: se salta.\n`); continue; }
  const filas = aplicarCoord(leer(`${c.id}.wd.json`), c.coord);   // (coordenadas corregidas a mano, si la ciudad las tiene)
  const osm = existsSync(`${RAW}/${c.id}.osm.json`) ? leer(`${c.id}.osm.json`) : {};
  const mano = MANO[c.id] ? (await import(`../../src/data/${MANO[c.id]}.js`)).PLACES : [];
  const ciudad = { ...c, ...monedaDe(c) };

  // Las ciudades grandes se completan hasta el tope (120) con lo que quedó apenas debajo del piso de idiomas; las chicas, hasta 30 como mínimo.
  // (Se piden de más porque después se sacan los que ya estaban escritos a mano.)
  const minimo = c.tope >= 100 ? c.tope + mano.length : Math.max(0, (c.minimo ?? MINIMO_CIUDAD_CHICA) - mano.length);   // minimo: los pueblos no se rellenan hasta 30
  // Ciudades chicas (osmn: true) donde Wikidata no llega al mínimo: se completa con lugares con nombre de OpenStreetMap (raw/<id>.osmn.json), de más a menos puntos.
  const natCand = c.osmn && existsSync(`${RAW}/${c.id}.osmn.json`) ? leer(`${c.id}.osmn.json`) : [];
  // «incluir» también vale para lo que solo está en OpenStreetMap (etapa 3): entra como cualquier lugar pedido a mano, con los puntos que se le dieron (10 si no se dice).
  const forzados = nativosForzados(natCand, c.incluir, ciudad).filter(x => !(c.excluir || []).includes(x.fila.q));
  const incluirTodo = { ...(c.incluir || {}), ...Object.fromEntries(forzados.map(x => [x.fila.q, x.tipo])) };
  let todos = elegir([...filas, ...forzados.map(x => x.fila)], c, clases, { minimo, hay: 0, excluir: c.excluir, incluir: incluirTodo });   // primero todos los candidatos
  for (const x of todos) if (forzados.some(f => f.fila.q === x.fila.q)) { x.nativo = true; osm[x.fila.q] = [{ t: forzados.find(f => f.fila.q === x.fila.q).tags, lat: x.fila.lat, lng: x.fila.lng }]; }
  const natElegidos = natCand.length && todos.length < minimo
    ? nativos(natCand, c, { qs: new Set(todos.map(x => x.fila.q)), ya: todos.map(x => x.fila), excluir: c.excluir }).slice(0, minimo - todos.length) : [];
  for (const x of natElegidos) osm[x.fila.q] = [{ t: x.tags, lat: x.fila.lat, lng: x.fila.lng }];
  todos = [...todos, ...natElegidos];
  // v58.69: el número de Wikidata de lo escrito a mano, si se bajó (etapa «relaciones»), y lo que ya está publicado de esta ciudad (no se saca: los viajes guardados apuntan a su número)
  const numeros = existsSync(`${RAW}/rel/${c.id}.json`) ? leer(`rel/${c.id}.json`).mano || {} : {}, ya = resolve(`src/data/gen/${c.id}.js`);
  const publicados = new Set(existsSync(ya) ? (await import(pathToFileURL(ya).href)).GEN.map(f => f[0]) : []);
  const { nuevos, repetidos, anotar } = fusionar(todos, mano, { numeros, publicados });
  const usar = nuevos.slice(0, Math.max(0, c.tope - mano.length));
  const avisos = [];
  const rows = usar.map(x => aFila(x, ciudad, clases, osm[x.fila.q], avisos));
  writeFileSync(`${OUT}/${c.id}.js`,
    `// ${c.nombre}: lugares bajados por scripts/importador. NO se editan a mano: se vuelven a generar (el formato está en make.js, genPlaces).\n` +
    `// Fuentes: Wikidata (dominio público, CC0) y, para algunos horarios y entradas, OpenStreetMap (© colaboradores de OpenStreetMap, licencia ODbL).\n` +
    `export const GEN = [\n${rows.map(r => JSON.stringify(r)).join(',\n')},\n];\n`);

  const porTipo = {}; usar.forEach(x => { porTipo[x.tipo] = (porTipo[x.tipo] || 0) + 1; });
  const conHorario = rows.filter(r => !r[12].includes('h')).length, conPrecio = rows.filter(r => !r[12].includes('p')).length;
  const deWd = usar.filter(x => !x.nativo), corte = deWd.length ? deWd[deWd.length - 1].fila.sl : 0;
  resumen.push([c.nombre, mano.length, usar.length, mano.length + usar.length, conHorario, conPrecio, corte]);

  // para revisar a ojo: lo famoso que se dejó afuera por no ser «visitable» y lo que quedó adentro
  const sinTipo = filas.filter(f => !tipoDe(f, clases)).sort((a, b) => b.sl - a.sl).slice(0, 14);
  const cortados = nuevos.slice(usar.length, usar.length + 8);
  informe.push(
    `## ${c.nombre} — ${mano.length + usar.length} lugares (${mano.length} escritos a mano + ${usar.length} nuevos) · mínimo ${c.minSl} idiomas · el último nuevo tiene ${corte}`,
    `Moneda: ${ciudad.moneda}${ciudad.moneda === 'EUR' ? '' : ` · precios estimados con 1 € = ${COTIZACION.tasas[ciudad.moneda] || '?'} ${ciudad.moneda} (${COTIZACION.fuente}, ${COTIZACION.fecha}) × nivel de la ciudad ${c.nivel || 1}`}`,
    `Tipos: ${Object.entries(porTipo).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' · ')}`,
    `Con horario de OpenStreetMap: ${conHorario} · con dato de entrada: ${conPrecio}`,
    ...(natCand.length ? [`Completado con lugares con nombre de OpenStreetMap: ${usar.filter(x => x.nativo).length} (de ${natCand.length} elementos bajados; entran los que tienen Wikipedia, Wikidata, patrimonio o una etiqueta de turismo)`] : []),
    ...(avisos.length ? [`AVISOS (${avisos.length}): ${avisos.join('; ')}`] : []),
    ...(anotar.length ? [`PUBLICADOS que repiten uno escrito a mano (${anotar.length}; no se sacan, tienen que estar en scripts/repetidos/lista.mjs): ${anotar.map(x => `${x.fila.nombre} (${x.fila.q}) = ${x.con}`).join('; ')}`] : []),
    `Ya estaban escritos a mano (${repetidos.length}): ${repetidos.slice(0, 40).map(x => `${x.fila.nombre} = ${x.con}`).join('; ')}`,
    `Quedan afuera por el tope: ${cortados.map(x => `${x.fila.nombre} (${x.fila.sl})`).join('; ') || '—'}`,
    `Famosos que NO se ofrecen (no son un lugar para visitar): ${sinTipo.map(f => `${f.nombre} (${f.sl})`).join('; ')}`,
    `Nuevos, de más a menos famoso:`,
    ...usar.map((x, i) => `  ${String(i + 1).padStart(3)}. ${x.nativo ? 'osm' : String(x.fila.sl).padStart(3)} ${x.tipo.padEnd(10)} ${rows[i][2]}${rows[i][3] ? '' : '  [sin foto]'}`),
    '');
}
console.log('ciudad'.padEnd(11), 'a mano nuevos total  c/horario c/entrada corte');
for (const r of resumen) console.log(String(r[0]).padEnd(11), String(r[1]).padStart(6), String(r[2]).padStart(6), String(r[3]).padStart(5), String(r[4]).padStart(9), String(r[5]).padStart(9), String(r[6]).padStart(5));
if (INFORME) writeFileSync(INFORME, informe.join('\n'));
