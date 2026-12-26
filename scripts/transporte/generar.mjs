// v58.54 · Caminatas 4, parte A · Genera los datos de transporte público de cada ciudad a partir de lo crudo (raw/transporte/). Sin red.
// Uso:  node scripts/transporte/generar.mjs --raw <carpeta con raw/> [ciudad …]
//   escribe src/data/transporte/<ciudad>.js, scripts/transporte/controles/<ciudad>.md y src/data/transporte-etiquetas.js. Ver LEEME.md.
// Una ciudad que pasa el tope de peso NO se escribe (queda la versión anterior, si había) y el comando termina con código 1.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { armarTransporte, MEDIOS, NOMBRE_MEDIO, TOPE_BYTES } from './armar.mjs';
import { AJUSTES } from './ajustes.mjs';

const RAIZ = fileURLToPath(new URL('../..', import.meta.url));
const CABEZA = 'export const TRANSPORTE = ', CABEZA_ET = 'export const ETIQUETA = ';
// El archivo de una ciudad → { datos, etiqueta } (se lee como texto: así no queda una copia vieja en la memoria de node)
export function leerGenerado(archivo) {
  const lineas = readFileSync(archivo, 'utf8').split('\n'), de = cabeza => { const l = lineas.find(x => x.startsWith(cabeza)); return l === undefined ? undefined : JSON.parse(l.slice(cabeza.length).replace(/;$/, '')); };
  const datos = de(CABEZA), etiqueta = de(CABEZA_ET);
  if (!datos || typeof etiqueta !== 'string') throw new Error(`${archivo} no tiene «${CABEZA.trim()}» y «${CABEZA_ET.trim()}»`);
  return { datos, etiqueta };
}

function textoControl(id, crudo, datos, c) {
  const L = [`# Transporte público · ${id}`, '', `Datos de OpenStreetMap bajados el ${crudo.bajado || '(sin fecha)'}. Generado por \`scripts/transporte/generar.mjs\`: no editar a mano.`, '',
    `- Etiqueta de los tramos: ${c.etiqueta ? `«${c.etiqueta}»` : '(ninguna: «transporte público»)'}`, `- Peso: ${c.bytes} bytes (tope ${TOPE_BYTES})`, `- Paradas de ómnibus: ${c.bus} · ${c.centro.bus} en el centro (no van a la app todavía)`, ''];
  for (const m of MEDIOS) {
    const x = c.medios[m];
    if (!x.est && !x.lineas) continue;
    L.push(`- ${NOMBRE_MEDIO[m]}: ${x.est} estaciones · ${x.lineas} líneas · ${c.sinLinea[m] || 0} estaciones sin línea${m in c.centro ? ` · ${c.centro[m]} en el centro` : ''}`);
  }
  L.push('', '## Líneas', '');
  for (const l of datos.l) L.push(`- ${NOMBRE_MEDIO[MEDIOS[l[0]]]} ${l[1]}${l[2] ? ` (#${l[2]})` : ''}: ${new Set(l[3].flat()).size} estaciones en ${l[3].length} ${l[3].length === 1 ? 'recorrido' : 'recorridos'} · de ${datos.e[l[3][0][0]][1] || '(sin nombre)'} a ${datos.e[l[3][0][l[3][0].length - 1]][1] || '(sin nombre)'}`);
  if (!datos.l.length) L.push('(ninguna)');
  // v58.55: saltos raros en recorridos que tienen paradas fuera de la ciudad. Hay que leerlos: los cortados dejan de unir esas dos estaciones
  L.push('', '## Saltos (¿la línea sale de la ciudad y vuelve a entrar?)', '');
  for (const x of c.saltos || []) L.push(`- ${x.linea}: entre ${x.de} y ${x.a}, ${String(x.km).replace('.', ',')} km (lo normal en la línea: ${String(x.normal).replace('.', ',')} km; hasta ${x.fuera} paradas fuera de la ciudad) → ${x.cortado ? '**se corta** (si son paradas seguidas de verdad, confirmarlo en `ajustes.mjs`, «seguidas»)' : `seguidas, confirmado a mano: ${x.motivo}`}`);
  if (!(c.saltos || []).length) L.push('(ninguno)');
  L.push('', '## Lo que no entró', '');
  const porMotivo = new Map();
  for (const d of c.descartes) { if (!porMotivo.has(d.motivo)) porMotivo.set(d.motivo, []); porMotivo.get(d.motivo).push(d); }
  for (const [motivo, lista] of porMotivo) {
    L.push(`- **${motivo}** (${lista.reduce((s, d) => s + d.n, 0)}):`);
    for (const d of lista.slice(0, 25)) L.push(`  - ${d.que}${d.n > 1 ? ` ×${d.n}` : ''}`);
    if (lista.length > 25) L.push(`  - … y ${lista.length - 25} más`);
  }
  if (!c.descartes.length) L.push('(nada)');
  return L.join('\n') + '\n';
}

// → { escritas: [ids], pasadas: [{ id, bytes }], faltan: [ids nombrados sin archivo crudo] }
export async function generar({ raw, out = join(RAIZ, 'src/data/transporte'), controles = join(RAIZ, 'scripts/transporte/controles'), etiquetas = join(RAIZ, 'src/data/transporte-etiquetas.js'),
  ajustes = AJUSTES, ids = null, tope = TOPE_BYTES } = {}) {
  const dir = join(raw, 'transporte');
  const hay = existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).sort() : [];
  const lista = ids ? ids.filter(id => hay.includes(id)) : hay, faltan = ids ? ids.filter(id => !hay.includes(id)) : [];
  mkdirSync(out, { recursive: true }); mkdirSync(controles, { recursive: true });
  const escritas = [], pasadas = [];
  for (const id of lista) {
    const crudo = JSON.parse(readFileSync(join(dir, id + '.json'), 'utf8'));
    const { datos, control } = armarTransporte(crudo, ajustes[id] || {});
    if (control.bytes > tope) { pasadas.push({ id, bytes: control.bytes }); continue; }
    writeFileSync(join(out, id + '.js'), `// Generado por scripts/transporte/generar.mjs con datos de OpenStreetMap (© colaboradores de OpenStreetMap, licencia ODbL) bajados el ${crudo.bajado || '(sin fecha)'}. No editar a mano.\n${CABEZA}${JSON.stringify(datos)};\n${CABEZA_ET}${JSON.stringify(control.etiqueta)};\n`);
    writeFileSync(join(controles, id + '.md'), textoControl(id, crudo, datos, control));
    escritas.push(id);
  }
  // las etiquetas salen de TODO lo generado (no solo de esta corrida): una por ciudad que tenga algo que nombrar
  const E = {};
  for (const f of readdirSync(out).filter(f => f.endsWith('.js')).sort()) { const e = leerGenerado(join(out, f)).etiqueta; if (e) E[f.slice(0, -3)] = e; }
  writeFileSync(etiquetas, `// Generado por scripts/transporte/generar.mjs: cómo se nombra el transporte de cada ciudad en un tramo («en metro, tranvía u ómnibus»). No editar a mano.\n// Sale de lo que cada ciudad tiene según OpenStreetMap. Una ciudad con su etiqueta escrita a mano en cities.js (Venecia, Lisboa) conserva la suya.\nexport const ETIQUETAS_TRANSPORTE = ${JSON.stringify(E, null, 1)};\n`);
  return { escritas, pasadas, faltan };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2), i = args.indexOf('--raw');
  if (i < 0 || !args[i + 1]) { console.log('Uso: node scripts/transporte/generar.mjs --raw <carpeta que contiene transporte/> [ciudad …]'); process.exit(2); }
  const ids = args.filter((_, k) => k !== i && k !== i + 1);
  const r = await generar({ raw: args[i + 1], ids: ids.length ? ids : null });
  console.log('Generadas:', r.escritas.length, r.escritas.join(' '));
  if (r.faltan.length) console.log('Sin archivo crudo:', r.faltan.join(' '));
  for (const p of r.pasadas) console.log(`ALARMA ${p.id}: pesa ${p.bytes} bytes (tope ${TOPE_BYTES}). No se escribió: hay que mirarla (LEEME.md, «Tope de peso»).`);
  process.exit(r.pasadas.length || r.faltan.length ? 1 : 0);
}
