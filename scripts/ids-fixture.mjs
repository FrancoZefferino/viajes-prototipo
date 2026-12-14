// Archivos de comparación de los ids y de los datos de cada ciudad (v58.8; ampliado por etapa del catálogo desde la etapa 1).
//   node scripts/ids-fixture.mjs --write        → (solo la base de la v58.7) guarda los ids y la huella de las 63 ciudades de entonces
//   node scripts/ids-fixture.mjs --etapa N      → guarda tests/unit/fixtures/etapa-N.json: las ciudades que se sumaron en esa etapa (sus ids y su huella) y los lugares
//                                                   que se agregaron a ciudades que ya existían (ej. Viena en la etapa 1: Rathauspark, Burggarten, Eistraum)
//   node scripts/ids-fixture.mjs                → muestra qué cambió respecto de lo guardado
// ids-v587.json: { ciudad: [ids de lugares y caminatas, en orden] } (los ids que ya existen no pueden desaparecer ni cambiar de ciudad)
// items-hash-0B.json: { ciudad: { n, sha256 } } con la huella de JSON.stringify de los lugares ya armados (los datos no cambian al cargar por ciudad)
// etapa-N.json: { etapa, ciudades: { id: { ids, n, sha256 } }, agregadas: { ciudad: [ids] } }. La huella de una ciudad se calcula SIN los ids agregados después.
import '../tests/support/cargar-todo.mjs';   // deja cargadas las ciudades listas (se cargan a pedido desde la v58.8)
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITIES } from '../src/data/cities.js';
import { cityItems } from '../src/data/index.js';

const DIR = fileURLToPath(new URL('../tests/unit/fixtures/', import.meta.url));
export const sha = text => createHash('sha256').update(text).digest('hex');
const leer = n => JSON.parse(readFileSync(DIR + n, 'utf8'));

export function snapshot() {
  const ids = {}, hash = {};
  for (const c of CITIES.filter(x => x.ready)) {
    const items = cityItems(c.id);
    ids[c.id] = items.map(it => it.id);
    hash[c.id] = { n: items.length, sha256: sha(JSON.stringify(items)) };
  }
  return { ids, hash };
}

// Lo guardado: la base de la v58.7 más una entrada por etapa. base[ciudad] = { ids, n, sha256 } (de cuando se sumó la ciudad); agregadas = ids que se sumaron después a una ciudad ya existente
export function cargarBase() {
  const v587 = leer('ids-v587.json'), hash = leer('items-hash-0B.json'), base = {}, agregadas = {}, etapas = [];
  for (const [c, ids] of Object.entries(v587)) base[c] = { ids, ...hash[c], desde: '58.7' };
  for (const f of readdirSync(DIR).filter(x => /^etapa-\d+\.json$/.test(x)).sort((a, b) => parseInt(a.slice(6)) - parseInt(b.slice(6)))) {
    const e = leer(f); etapas.push(e);
    for (const [c, b] of Object.entries(e.ciudades)) base[c] = { ...b, desde: 'etapa ' + e.etapa };
    for (const [c, l] of Object.entries(e.agregadas || {})) agregadas[c] = [...(agregadas[c] || []), ...l];
  }
  return { base, agregadas, etapas };
}

// Lo que se agregó a las ciudades de la base respecto de lo guardado (sirve para --etapa)
function agregadasHoy(base, previas) {
  const out = {};
  for (const [c, b] of Object.entries(base)) {
    if (!CITIES.some(x => x.id === c && x.ready)) continue;
    const ya = new Set([...b.ids, ...(previas[c] || [])]), nuevos = cityItems(c).map(i => i.id).filter(id => !ya.has(id));
    if (nuevos.length) out[c] = nuevos;
  }
  return out;
}

const entrada = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (entrada) {
  const now = snapshot(), args = process.argv.slice(2);
  if (args.includes('--write')) {
    writeFileSync(DIR + 'ids-v587.json', JSON.stringify(now.ids) + '\n');
    writeFileSync(DIR + 'items-hash-0B.json', JSON.stringify(now.hash, null, 1) + '\n');
    console.log(`Guardado: ${Object.keys(now.ids).length} ciudades, ${Object.values(now.ids).reduce((a, l) => a + l.length, 0)} ids`);
  } else if (args.includes('--etapa')) {
    const n = parseInt(args[args.indexOf('--etapa') + 1]);
    if (!(n >= 1)) { console.error('Falta el número de la etapa: --etapa N'); process.exit(2); }
    const previo = cargarBase();
    const previas = previo.etapas.filter(e => e.etapa < n), baseAntes = {}, agrAntes = {};
    for (const [c, b] of Object.entries(previo.base)) if (b.desde === '58.7' || previas.some(e => e.ciudades[c])) baseAntes[c] = b;
    for (const e of previas) for (const [c, l] of Object.entries(e.agregadas || {})) agrAntes[c] = [...(agrAntes[c] || []), ...l];
    const ciudades = {}, agregadas = agregadasHoy(baseAntes, agrAntes);
    for (const c of CITIES.filter(x => x.ready && !baseAntes[x.id])) {
      const items = cityItems(c.id);
      ciudades[c.id] = { ids: items.map(i => i.id), n: items.length, sha256: sha(JSON.stringify(items)) };
    }
    writeFileSync(DIR + `etapa-${n}.json`, JSON.stringify({ etapa: n, ciudades, agregadas }) + '\n');
    console.log(`Etapa ${n}: ${Object.keys(ciudades).length} ciudades nuevas (${Object.values(ciudades).reduce((a, x) => a + x.n, 0)} lugares) y ${Object.values(agregadas).reduce((a, l) => a + l.length, 0)} lugares agregados a ciudades que ya existían (${Object.keys(agregadas).join(', ') || 'ninguno'})`);
  } else {
    const { base, agregadas } = cargarBase();
    let dif = 0;
    for (const c of new Set([...Object.keys(base), ...Object.keys(now.ids)])) {
      const b = base[c], extra = new Set(agregadas[c] || []), hoy = (now.ids[c] || []).filter(id => !extra.has(id));
      if (!b || JSON.stringify(b.ids) !== JSON.stringify(hoy)) { dif++; console.log('ids distintos en', c); continue; }
      const items = cityItems(c).filter(i => !extra.has(i.id));
      if (items.length !== b.n || sha(JSON.stringify(items)) !== b.sha256) { dif++; console.log('huella distinta en', c); }
    }
    console.log(dif ? `${dif} diferencias` : 'Sin diferencias');
    process.exit(dif ? 1 : 0);
  }
}
