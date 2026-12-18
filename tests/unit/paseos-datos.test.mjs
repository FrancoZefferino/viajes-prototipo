// v58.21 · Paseos a pie generados (src/data/paseos/<ciudad>.js): cómo entran a los datos de cada ciudad y qué tienen que cumplir.
// Primera parte: la cañería (scripts/ciudades-fuente.mjs suma los generados a los escritos a mano).
import { t, done } from './fakeenv.mjs';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MANUALES } from '../../src/data/manuales.js';
const F = await import('../../scripts/ciudades-fuente.mjs');

// ---------- la cañería ----------
const dir = mkdtempSync(join(tmpdir(), 'paseos-'));
const PASEO = { id: 'w-pruebaciudad-uno', name: 'Paseo de prueba', km: 1.2, visit: 30, desc: 'd', tip: 't', desde: 'A', hasta: 'B', fuentes: [],
  path: [[1, 1], [1, 1.005], [1, 1.01]], traza: [[1, 1], [1, 1.002], [1, 1.005], [1, 1.008], [1, 1.01]] };
writeFileSync(join(dir, 'pruebaciudad.js'), `export const PASEOS = ${JSON.stringify([PASEO])};\n`);
writeFileSync(join(dir, 'paris.js'), `export const PASEOS = ${JSON.stringify([{ ...PASEO, id: 'w-paris-prueba' }])};\n`);
writeFileSync(join(dir, 'rota.js'), 'export const PASEOS = [ esto no es JavaScript ;\n');
writeFileSync(join(dir, 'sinlista.js'), 'export const OTRA = 1;\n');

t(typeof F.paseosGenerados === 'function', 'ciudades-fuente.mjs exporta paseosGenerados(id)');
const pg = F.paseosGenerados || (async () => undefined);
const gen = await pg('pruebaciudad', dir);
t(Array.isArray(gen) && gen.length === 1 && gen[0].id === 'w-pruebaciudad-uno' && gen[0].traza.length === 5, 'paseosGenerados lee los paseos del archivo de la ciudad', gen);
const nada = await pg('ciudadsinarchivo', dir);
t(Array.isArray(nada) && nada.length === 0, 'una ciudad sin archivo de paseos devuelve una lista vacía', nada);
let tiro = null; try { await pg('rota', dir); } catch (e) { tiro = e; }
t(tiro instanceof SyntaxError, 'un archivo de paseos roto NO se traga: tira el error (si no, una ciudad se quedaría sin paseos sin que nadie se entere)', tiro && String(tiro).slice(0, 80));
tiro = null; try { await pg('sinlista', dir); } catch (e) { tiro = e; }
t(tiro && /PASEOS/.test(String(tiro.message)), 'un archivo que no exporta la lista PASEOS también tira un error claro', tiro && String(tiro.message));

// rawOf: lo escrito a mano primero y lo generado después (así los ids de siempre conservan su orden)
const hoy = await F.rawOf('paris');
t(JSON.stringify(hoy.walks) === JSON.stringify(MANUALES.paris.walks), 'París, sin paseos generados: rawOf devuelve los paseos escritos a mano, como siempre', hoy.walks.length);
const con = await F.rawOf('paris', { paseos: dir });
t(con.walks.length === MANUALES.paris.walks.length + 1 && con.walks[con.walks.length - 1].id === 'w-paris-prueba' && con.walks[0].id === MANUALES.paris.walks[0].id,
  'con un archivo de paseos generados: van DESPUÉS de los escritos a mano', con.walks.map(w => w.id).slice(-2));
t(JSON.stringify(con.mano) === JSON.stringify(hoy.mano) && con.gen === hoy.gen, '…y los lugares de la ciudad no cambian');
const sola = await F.rawOf('pruebaciudad', { paseos: dir });
t(sola.mano.length === 0 && sola.gen.length === 0 && sola.walks.length === 1, 'una ciudad sin nada escrito a mano recibe igual sus paseos generados', [sola.mano.length, sola.gen.length, sola.walks.length]);
rmSync(dir, { recursive: true, force: true });

done();
