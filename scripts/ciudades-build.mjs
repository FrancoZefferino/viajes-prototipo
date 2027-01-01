// v58.8 · Arma un archivo por ciudad: docs/ciudades/<id>.<huella>.js (la app lo baja cuando un viaje usa esa ciudad).
// El archivo es un script clásico que deja los datos crudos en self.__BC[id]; el nombre lleva una huella del contenido, así que nunca cambia
// de contenido bajo el mismo nombre (el service worker y el navegador lo pueden guardar para siempre) y solo cambia si cambian los datos.
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { rawOf, readyIds } from './ciudades-fuente.mjs';

// U+2028 y U+2029 son válidos en JSON pero cortan una línea en un script viejo: se escapan.
const LS = String.fromCharCode(0x2028), PS = String.fromCharCode(0x2029);
const seguro = json => json.split(LS).join('\\u2028').split(PS).join('\\u2029');

// → { manifest: { id → nombre de archivo }, bytes: { id → tamaño }, lugares: { id → cantidad de lugares que se ofrecen (v58.15: los globos del mapa; v58.69: sin los repetidos) } }. fuente e ids se pueden cambiar para probar.
export async function buildCityFiles(outDir, { fuente = rawOf, ids = readyIds() } = {}) {
  mkdirSync(outDir, { recursive: true });
  const manifest = {}, bytes = {}, lugares = {};
  for (const id of ids) {
    const raw = await fuente(id);
    const cuerpo = `(self.__BC=self.__BC||{})[${JSON.stringify(id)}]=${seguro(JSON.stringify({ mano: raw.mano, gen: raw.gen, walks: raw.walks, ...(raw.tr ? { tr: raw.tr } : {}), ...(raw.rep ? { rep: raw.rep } : {}) }))};\n`;
    const nombre = `${id}.${createHash('sha256').update(cuerpo).digest('hex').slice(0, 8)}.js`;
    writeFileSync(join(outDir, nombre), cuerpo);
    manifest[id] = nombre; bytes[id] = Buffer.byteLength(cuerpo);
    lugares[id] = raw.mano.length + raw.gen.length - (raw.rep || []).flatMap(g => Object.values(g[1]).flat()).length;
  }
  const vigentes = new Set(Object.values(manifest));
  for (const f of readdirSync(outDir)) if (f.endsWith('.js') && !vigentes.has(f)) unlinkSync(join(outDir, f));   // los de una versión anterior ya no sirven
  return { manifest, bytes, lugares };
}
