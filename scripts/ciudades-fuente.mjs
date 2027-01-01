// v58.8 · De dónde salen los datos crudos de cada ciudad: lo escrito a mano (src/data/manuales.js) más lo que bajó el importador (src/data/gen/<id>.js)
// y, desde la v58.21, los paseos a pie generados (src/data/paseos/<id>.js).
// Lo usan el armado de los archivos de ciudad (scripts/ciudades-build.mjs) y las pruebas en Node. La app no importa este archivo.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CITIES } from '../src/data/cities.js';
import { MANUALES } from '../src/data/manuales.js';
import { repetidosDe } from './repetidos/lista.mjs';

export const readyIds = () => CITIES.filter(c => c.ready).map(c => c.id);

// v58.21 · Paseos a pie generados (los arma scripts/paseos/generar.mjs con datos abiertos): src/data/paseos/<id>.js exporta PASEOS.
// Una ciudad sin archivo no tiene. Un archivo roto o sin la lista tira un error: no se pierde un paseo en silencio. dir se puede cambiar para probar.
const DIR_PASEOS = fileURLToPath(new URL('../src/data/paseos/', import.meta.url));
export async function paseosGenerados(id, dir = DIR_PASEOS) {
  const f = join(dir, id + '.js');
  if (!existsSync(f)) return [];
  const m = await import(pathToFileURL(f).href);
  if (!Array.isArray(m.PASEOS)) throw new Error(`${f} no exporta la lista PASEOS`);
  return m.PASEOS;
}

// v58.54 · Transporte público generado (lo arma scripts/transporte/generar.mjs con OpenStreetMap): src/data/transporte/<id>.js exporta TRANSPORTE.
// null si la ciudad no tiene archivo o no tiene ninguna estación (así su archivo de ciudad queda igual que siempre). Un archivo roto tira un error.
const DIR_TRANSPORTE = fileURLToPath(new URL('../src/data/transporte/', import.meta.url));
export async function transporteGenerado(id, dir = DIR_TRANSPORTE) {
  const f = join(dir, id + '.js');
  if (!existsSync(f)) return null;
  const m = await import(pathToFileURL(f).href), tr = m.TRANSPORTE;
  if (!tr || !Array.isArray(tr.e) || !Array.isArray(tr.l)) throw new Error(`${f} no exporta TRANSPORTE con sus estaciones y líneas`);
  return tr.e.length ? tr : null;
}

// → { mano, gen, walks, tr?, rep? }: lo que espera registerCity(id, raw). walks: primero los escritos a mano y después los generados (los ids de siempre conservan su orden).
// tr (estaciones y líneas) solo está si la ciudad tiene datos de transporte; rep (v58.69: lugares repetidos, scripts/repetidos/lista.mjs), si tiene alguno.
export async function rawOf(id, { paseos, transporte } = {}) {
  const m = MANUALES[id] || { mano: [], walks: [] };
  let gen = [];
  try { gen = (await import(new URL(`../src/data/gen/${id}.js`, import.meta.url))).GEN; }
  catch (e) { if (e && e.code !== 'ERR_MODULE_NOT_FOUND') throw e; }   // una ciudad sin importar todavía no tiene gen/<id>.js
  const tr = await transporteGenerado(id, transporte), rep = repetidosDe(id);
  return { mano: m.mano, gen, walks: [...m.walks, ...await paseosGenerados(id, paseos)], ...(tr ? { tr } : {}), ...(rep.length ? { rep } : {}) };
}

// Registra todas las ciudades listas y deja a París como ciudad actual (así quedaba la app al importar data/index.js antes de la v58.8).
export async function cargarTodo() {
  const D = await import('../src/data/index.js');
  for (const id of readyIds()) D.registerCity(id, await rawOf(id));
  D.setCityData('paris');
}
