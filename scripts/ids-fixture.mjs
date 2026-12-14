// v58.8 · Archivos de comparación de la carga por ciudad.
//   node scripts/ids-fixture.mjs --write   → guarda, de lo que hay hoy en el código, los ids de cada ciudad y una huella de sus datos
//   node scripts/ids-fixture.mjs           → muestra qué cambió respecto de lo guardado
// ids-v587.json: { ciudad: [ids de lugares y caminatas, en orden] } (los ids que ya existen no pueden desaparecer ni cambiar de ciudad)
// items-hash-0B.json: { ciudad: { n, sha256 } } con la huella de JSON.stringify de los lugares ya armados (los datos no cambian al cargar por ciudad)
import '../tests/unit/fakeenv.mjs';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITIES } from '../src/data/cities.js';
import { cityItems } from '../src/data/index.js';

const DIR = fileURLToPath(new URL('../tests/unit/fixtures/', import.meta.url));
export const sha = text => createHash('sha256').update(text).digest('hex');

export function snapshot() {
  const ids = {}, hash = {};
  for (const c of CITIES.filter(x => x.ready)) {
    const items = cityItems(c.id);
    ids[c.id] = items.map(it => it.id);
    hash[c.id] = { n: items.length, sha256: sha(JSON.stringify(items)) };
  }
  return { ids, hash };
}

const entrada = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (entrada) {
  const now = snapshot();
  if (process.argv.includes('--write')) {
    writeFileSync(DIR + 'ids-v587.json', JSON.stringify(now.ids) + '\n');
    writeFileSync(DIR + 'items-hash-0B.json', JSON.stringify(now.hash, null, 1) + '\n');
    console.log(`Guardado: ${Object.keys(now.ids).length} ciudades, ${Object.values(now.ids).reduce((a, l) => a + l.length, 0)} ids`);
  } else {
    const ids = JSON.parse(readFileSync(DIR + 'ids-v587.json', 'utf8')), hash = JSON.parse(readFileSync(DIR + 'items-hash-0B.json', 'utf8'));
    let dif = 0;
    for (const id of new Set([...Object.keys(ids), ...Object.keys(now.ids)])) {
      if (JSON.stringify(ids[id]) !== JSON.stringify(now.ids[id])) { dif++; console.log('ids distintos en', id); }
      if (JSON.stringify(hash[id]) !== JSON.stringify(now.hash[id])) { dif++; console.log('huella distinta en', id); }
    }
    console.log(dif ? `${dif} diferencias` : 'Sin diferencias');
    process.exit(dif ? 1 : 0);
  }
}
