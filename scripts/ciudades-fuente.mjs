// v58.8 · De dónde salen los datos crudos de cada ciudad: lo escrito a mano (src/data/manuales.js) más lo que bajó el importador (src/data/gen/<id>.js).
// Lo usan el armado de los archivos de ciudad (scripts/ciudades-build.mjs) y las pruebas en Node. La app no importa este archivo.
import { CITIES } from '../src/data/cities.js';
import { MANUALES } from '../src/data/manuales.js';

export const readyIds = () => CITIES.filter(c => c.ready).map(c => c.id);

// → { mano, gen, walks }: lo que espera registerCity(id, raw)
export async function rawOf(id) {
  const m = MANUALES[id] || { mano: [], walks: [] };
  let gen = [];
  try { gen = (await import(new URL(`../src/data/gen/${id}.js`, import.meta.url))).GEN; }
  catch (e) { if (e && e.code !== 'ERR_MODULE_NOT_FOUND') throw e; }   // una ciudad sin importar todavía no tiene gen/<id>.js
  return { mano: m.mano, gen, walks: m.walks };
}

// Registra todas las ciudades listas y deja a París como ciudad actual (así quedaba la app al importar data/index.js antes de la v58.8).
export async function cargarTodo() {
  const D = await import('../src/data/index.js');
  for (const id of readyIds()) D.registerCity(id, await rawOf(id));
  D.setCityData('paris');
}
