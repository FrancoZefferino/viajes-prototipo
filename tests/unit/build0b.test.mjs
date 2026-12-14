// v58.8 · Armado de los archivos de ciudad (docs/ciudades/<id>.<huella>.js): uno por ciudad, con los datos exactos y un nombre que cambia solo si cambian los datos.
import { t, done } from './fakeenv.mjs';
import { mkdtempSync, readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';
import { buildCityFiles } from '../../scripts/ciudades-build.mjs';
import { rawOf, readyIds } from '../../scripts/ciudades-fuente.mjs';
import { CAT } from '../support/catalogo.mjs';

const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const dir = mkdtempSync(join(tmpdir(), 'ciudades-'));
const ids = readyIds();

// 1 · un archivo por ciudad lista, con nombre <id>.<8 hex>.js, y nada más en la carpeta
writeFileSync(join(dir, 'zzz.deadbeef.js'), '// sobrante de una versión anterior');
writeFileSync(join(dir, 'LEEME.txt'), 'no es un archivo de ciudad');
const r1 = await buildCityFiles(dir);
t(eq(Object.keys(r1.manifest), ids) && ids.length === CAT.ciudades, `el manifiesto tiene las ${CAT.ciudades} ciudades listas, en el orden del índice`, Object.keys(r1.manifest).length);
t(ids.every(id => new RegExp('^' + id + '\\.[0-9a-f]{8}\\.js$').test(r1.manifest[id])), 'cada archivo se llama <id>.<huella de 8 letras o números>.js');
const js = readdirSync(dir).filter(f => f.endsWith('.js')).sort();
t(eq(js, Object.values(r1.manifest).sort()), 'en la carpeta quedan exactamente los archivos del manifiesto: el sobrante de una versión anterior se borró', js.length);
t(readdirSync(dir).includes('LEEME.txt'), 'lo que no es un archivo de ciudad no se toca');

// 2 · cada archivo, al ejecutarse como script, deja en self.__BC[id] exactamente los datos de esa ciudad
let distintos = [];
for (const id of ids) {
  const sandbox = { self: {} };
  vm.runInNewContext(readFileSync(join(dir, r1.manifest[id]), 'utf8'), sandbox);
  if (!eq(sandbox.self.__BC && sandbox.self.__BC[id], await rawOf(id))) distintos.push(id);
}
t(distintos.length === 0, 'al ejecutar cada archivo quedan los mismos datos que en el código fuente', distintos.slice(0, 5));
t(ids.every(id => r1.bytes[id] > 200) && Object.keys(r1.bytes).length === CAT.ciudades, 'se informa el tamaño de cada archivo');

// 3 · reconstruir da exactamente lo mismo; cambiar un dato cambia solo el nombre de esa ciudad
const r2 = await buildCityFiles(dir);
t(eq(r1.manifest, r2.manifest), 'reconstruir con los mismos datos da los mismos nombres (determinista)');
const cambiada = async id => { const raw = await rawOf(id); return id === 'roma' ? { ...raw, gen: [...raw.gen, ['Q1', 'monumento', 'Lugar nuevo', null, 1, 2, '09:00', '18:00', [], 60, 0, 'x']] } : raw; };
const r3 = await buildCityFiles(dir, { fuente: cambiada });
t(ids.every(id => (r3.manifest[id] === r1.manifest[id]) === (id !== 'roma')), 'si cambia un dato de Roma, cambia el nombre del archivo de Roma y de ninguna otra ciudad');
t(!readdirSync(dir).includes(r1.manifest.roma) && readdirSync(dir).includes(r3.manifest.roma), 'y el archivo viejo de Roma se borra');

// 4 · los caracteres que rompen un script viejo (U+2028 y U+2029) salen escapados y el dato vuelve igual
const LS = String.fromCharCode(0x2028), PS = String.fromCharCode(0x2029), NOMBRE = 'Nombre' + LS + 'con' + PS + 'separadores';
const raro = async id => ({ mano: [], gen: [['Q9', 'museo', NOMBRE, null, 1, 2, '09:00', '18:00', [], 60, 0, 'x']], walks: [] });
const dir2 = mkdtempSync(join(tmpdir(), 'ciudades-'));
const r4 = await buildCityFiles(dir2, { fuente: raro, ids: ['roma'] });
const texto = readFileSync(join(dir2, r4.manifest.roma), 'utf8');
const sb = { self: {} }; vm.runInNewContext(texto, sb);
t(!new RegExp('[' + LS + PS + ']').test(texto) && sb.self.__BC.roma.gen[0][2] === NOMBRE, 'U+2028 y U+2029 salen escapados y el nombre vuelve igual');
rmSync(dir, { recursive: true, force: true }); rmSync(dir2, { recursive: true, force: true });
done();
