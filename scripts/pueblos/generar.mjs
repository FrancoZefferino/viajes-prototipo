// v58.60 · PUEBLOS: calcula qué ciudades son pueblos y cuál es el paseo principal de cada una, y escribe src/data/pueblos.js.
// No usa internet. Uso:  node scripts/pueblos/generar.mjs            → escribe el archivo y muestra el informe
//                        node scripts/pueblos/generar.mjs --ver      → solo muestra el informe (no escribe)
// La regla está en regla.mjs; los habitantes, en poblacion.json (Wikidata, P1082); lo decidido a mano, en ajustes.mjs. Ver LEEME.md.
import '../../tests/support/cargar-todo.mjs';   // deja cargadas las ciudades listas, con sus paseos
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITIES } from '../../src/data/cities.js';
import { cityItems } from '../../src/data/index.js';
import { REGLA, medir, esPueblo } from './regla.mjs';
import { ADENTRO, AFUERA } from './ajustes.mjs';

const leer = n => JSON.parse(readFileSync(new URL(n, import.meta.url), 'utf8'));
export const POBLACION = leer('./poblacion.json').ciudades;
const SALIDA = fileURLToPath(new URL('../../src/data/pueblos.js', import.meta.url));

// Una fila por ciudad lista: lo medido, si cumple la regla y si queda como pueblo (con el motivo cuando lo decide ajustes.mjs)
export function calcular() {
  const filas = [];
  for (const c of CITIES.filter(x => x.ready)) {
    const m = medir(cityItems(c.id)), p = POBLACION[c.id] || null, hab = p ? p.hab : null;
    const regla = esPueblo({ hab, nucleoKm: m.nucleoKm, lugares: m.paseo ? m.paseo.n : 0 });
    // lo que la regla pide además de los habitantes (también a las excepciones de ADENTRO)
    const forma = m.nucleoKm <= REGLA.nucleoKm && !!m.paseo && m.paseo.n >= REGLA.lugaresMin;
    const es = (regla.cumple && !AFUERA[c.id]) || (!!ADENTRO[c.id] && forma);
    filas.push({ id: c.id, nombre: c.name, hab, fecha: p ? p.fecha : null, ...m, cumple: regla.cumple, falta: regla.falta, forma, es,
      motivo: ADENTRO[c.id] && !regla.cumple ? ADENTRO[c.id] : AFUERA[c.id] && regla.cumple ? AFUERA[c.id] : null });
  }
  const errores = [];
  for (const id of Object.keys(ADENTRO)) { const f = filas.find(x => x.id === id); if (!f) errores.push(`ADENTRO nombra una ciudad que no existe: ${id}`); else if (!f.forma) errores.push(`${id} está en ADENTRO pero no tiene forma de pueblo: ${f.falta.join('; ')}`); else if (f.cumple) errores.push(`${id} está en ADENTRO pero ya cumple la regla: sobra`); }
  for (const id of Object.keys(AFUERA)) { const f = filas.find(x => x.id === id); if (!f) errores.push(`AFUERA nombra una ciudad que no existe: ${id}`); else if (!f.cumple) errores.push(`${id} está en AFUERA pero no cumple la regla: sobra`); }
  const pueblos = Object.fromEntries(filas.filter(f => f.es).sort((a, b) => (a.id < b.id ? -1 : 1)).map(f => [f.id, f.paseo.id]));
  // con forma de pueblo pero sin habitantes cargados: no se puede decir (no entran hasta que se cargue el dato)
  const sinDato = filas.filter(f => f.forma && f.hab == null).map(f => f.id);
  return { filas, pueblos, sinDato, errores };
}

export const textoDe = pueblos => `// Pueblos (v58.60). Archivo generado por scripts/pueblos/generar.mjs. No se edita a mano: se cambia la regla (scripts/pueblos/regla.mjs),
// los habitantes (poblacion.json) o lo decidido a mano (ajustes.mjs) y se genera de nuevo. Ver scripts/pueblos/LEEME.md.
// Para cada pueblo, su paseo principal: el paseo a pie que pasa por más lugares. En un pueblo ese paseo entra siempre al armado, su día va
// primero y, ese día, el paseo va antes que lo que queda fuera del pueblo (src/lib/autoplan.js y src/lib/optimizer.js).
export const PUEBLOS = {
${Object.entries(pueblos).map(([c, w]) => `  ${c}: ${JSON.stringify(w)},`).join('\n')}
};
`;

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { filas, pueblos, sinDato, errores } = calcular();
  const f2 = x => (x == null ? '?' : String(x));
  console.log(`Pueblos: ${Object.keys(pueblos).length}`);
  for (const f of filas.filter(x => x.es)) console.log(`  ${f.id.padEnd(16)} ${f2(f.hab).padStart(6)} hab. (${f2(f.fecha)}) · núcleo ${f.nucleoKm} km · ${f.paseo.id} (${f.paseo.km} km) pasa por ${f.paseo.n}/${f.paseo.n100}/${f.paseo.n50} lugares${f.motivo ? ' · EXCEPCIÓN' : ''}`);
  const fuera = filas.filter(x => x.cumple && !x.es);
  if (fuera.length) console.log(`Cumplen la regla y quedan afuera a mano: ${fuera.map(f => f.id).join(', ')}`);
  if (sinDato.length) console.log(`Con forma de pueblo y sin habitantes cargados (no entran): ${sinDato.join(', ')}`);
  if (errores.length) { console.error('ERRORES:\n  ' + errores.join('\n  ')); process.exit(1); }
  if (!process.argv.includes('--ver')) { writeFileSync(SALIDA, textoDe(pueblos)); console.log('Escrito: src/data/pueblos.js'); }
}
