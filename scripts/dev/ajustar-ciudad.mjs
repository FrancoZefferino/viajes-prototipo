// Ajusta a mano la línea de una ciudad en scripts/importador/ciudades.mjs (lo que se agrega o se saca de la lista, el mínimo, el complemento de OpenStreetMap)
// sin tener que editar el texto a ojo. Cada cambio lleva su motivo (--nota), que queda como comentario al final de la línea.
// Uso:  node scripts/dev/ajustar-ciudad.mjs <id> [--osmn] [--minimo N] [--incluir Q1:tipo,Q2:tipo] [--excluir Q3,osmn45] [--coord "Q4:lat,lng;Q5:lat,lng"] [--nota "motivo"]
//   --incluir y --excluir SUMAN a lo que ya había (sin repetir); --osmn marca la ciudad para completarla con lugares de OpenStreetMap;
//   --coord corrige la coordenada de un lugar de Wikidata (la nueva reemplaza a la anterior del mismo número).
import { readFileSync, writeFileSync } from 'node:fs';

const ARCHIVO = new URL('../importador/ciudades.mjs', import.meta.url);
const ORDEN = ['id', 'nombre', 'lng', 'lat', 'km', 'lang', 'alias', 'dl', 'minSl', 'tope', 'minimo', 'famaParque', 'osmn', 'existente', 'nivel', 'incluir', 'excluir', 'coord'];

const ser = v => {
  if (Array.isArray(v)) return `[${v.map(ser).join(', ')}]`;
  if (v && typeof v === 'object') return `{ ${Object.entries(v).map(([k, x]) => `${k}: ${ser(x)}`).join(', ')} }`;
  if (typeof v === 'string') return `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  return String(v);
};

// Devuelve la línea nueva (misma forma que las demás) o lanza si no entiende la línea.
export function ajustarLinea(linea, { osmn, minimo, incluir = {}, excluir = [], coord = {}, nota } = {}) {
  const m = /^(\s*)\{ (.*) \},(\s*\/\/.*)?$/.exec(linea);
  if (!m) throw new Error('línea de ciudad no reconocida: ' + linea.slice(0, 80));
  const c = new Function(`return { ${m[2]} };`)();
  if (osmn) c.osmn = true;
  if (minimo !== undefined) c.minimo = minimo;
  if (Object.keys(incluir).length) c.incluir = { ...(c.incluir || {}), ...incluir };
  if (excluir.length) c.excluir = [...new Set([...(c.excluir || []), ...excluir])];
  if (Object.keys(coord).length) c.coord = { ...(c.coord || {}), ...coord };
  const claves = [...ORDEN.filter(k => k in c), ...Object.keys(c).filter(k => !ORDEN.includes(k))];
  const comentario = [m[3] && m[3].replace(/^\s*\/\/\s*/, ''), nota].filter(Boolean).join(' · ');
  return `${m[1]}{ ${claves.map(k => `${k}: ${ser(c[k])}`).join(', ')} },${comentario ? '   // ' + comentario : ''}`;
}

if (process.argv[1] && process.argv[1].endsWith('ajustar-ciudad.mjs')) {
  const [id, ...resto] = process.argv.slice(2);
  const arg = n => { const i = resto.indexOf('--' + n); return i >= 0 ? resto[i + 1] : undefined; };
  const incluir = Object.fromEntries((arg('incluir') || '').split(',').filter(Boolean).map(p => p.split(':')));
  const coord = Object.fromEntries((arg('coord') || '').split(';').filter(Boolean).map(p => { const [q, ll] = p.split(':'); return [q, ll.split(',').map(Number)]; }));
  const opciones = { osmn: resto.includes('--osmn'), minimo: arg('minimo') !== undefined ? +arg('minimo') : undefined, incluir, excluir: (arg('excluir') || '').split(',').filter(Boolean), coord, nota: arg('nota') };
  const lineas = readFileSync(ARCHIVO, 'utf8').split('\n');
  const i = lineas.findIndex(l => new RegExp(`^\\s*\\{ id: '${id}',`).test(l));
  if (i < 0) { console.error('no encontré la ciudad', id); process.exit(1); }
  lineas[i] = ajustarLinea(lineas[i], opciones);
  writeFileSync(ARCHIVO, lineas.join('\n'));
  console.log(lineas[i]);
}
