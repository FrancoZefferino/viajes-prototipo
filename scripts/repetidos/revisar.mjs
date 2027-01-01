// v58.69 · Lista los pares de lugares que se parecen y que nadie miró todavía: ¿son la misma visita? (ver LEEME.md de esta carpeta)
// Uso:  node scripts/repetidos/revisar.mjs [ciudad …] [--rel=<carpeta raw/rel que baja la etapa «relaciones» del importador>]
// Sin --rel mira lo publicado (el nombre, el punto, la página de Wikipedia). Con --rel suma lo que dice Wikidata: así se encuentran el mismo lugar cargado en dos
// idiomas y el museo que ocupa un palacio. No usa internet y no cambia nada: cada par se anota a mano. Sale con 1 si queda alguno sin mirar.
import '../../tests/unit/fakeenv.mjs';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { cargarTodo } from '../ciudades-fuente.mjs';
import { CITIES } from '../../src/data/cities.js';
import { BY_ID, cityAll } from '../../src/data/index.js';
import { sinMirar } from './detector.mjs';

const args = process.argv.slice(2), rel = (args.find(a => a.startsWith('--rel=')) || '').slice(6), pedidas = args.filter(a => !a.startsWith('--'));
const listas = CITIES.filter(c => c.ready), noHay = pedidas.filter(id => !listas.some(c => c.id === id));
if (noHay.length) { console.error('No son ciudades de la app: ' + noHay.join(', ')); process.exit(2); }
await cargarTodo();

let n = 0, sinDato = [];
const ciudades = listas.filter(c => !pedidas.length || pedidas.includes(c.id));
for (const c of ciudades) {
  const f = rel && join(resolve(rel), c.id + '.json'), wikidata = f && existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
  if (rel && !wikidata) sinDato.push(c.name);
  const pares = sinMirar(c.id, cityAll(c.id), c, wikidata);
  if (!pares.length) continue;
  n += pares.length;
  console.log(`\n${c.name} (${c.id})`);
  for (const p of pares) console.log(`  «${BY_ID[p.a].name}» (${p.a}) y «${BY_ID[p.b].name}» (${p.b}) · a ${p.metros} m · ${[...new Set(p.por)].join(' · ')}`);
}
if (sinDato.length) console.log(`\nSin los datos de Wikidata de ${sinDato.length} ciudades (se miró solo lo publicado): ${sinDato.join(', ')}`);
console.log(`\n${ciudades.length} ciudades${rel ? ', con lo que dice Wikidata' : ''}. ${n ? `Pares sin mirar: ${n}. Cada uno va a scripts/repetidos/lista.mjs (es la misma visita) o a distintos.mjs (no lo es).` : 'No queda ninguno sin mirar.'}`);
process.exit(n ? 1 : 0);
