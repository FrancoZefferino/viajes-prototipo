// v58.8 · Carga por ciudad: los datos de las ciudades son exactamente los de la v58.7.
// Ningún id desaparece ni cambia de ciudad, ningún id se repite entre ciudades y cada ciudad tiene la misma huella.
// (Los archivos de comparación salen de scripts/ids-fixture.mjs, generados con el código de la v58.7.)
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CITIES } from '../../src/data/cities.js';
import { BY_ID, cityItems } from '../../src/data/index.js';
import { sha } from '../../scripts/ids-fixture.mjs';
import { PLACES as P_PARIS } from '../../src/data/places.js';
import { WALKS as W_PARIS } from '../../src/data/walks.js';
import { PLACES as P_ROMA, WALKS as W_ROMA } from '../../src/data/roma.js';
import { PLACES as P_LONDRES, WALKS as W_LONDRES } from '../../src/data/londres.js';
import * as MADRID from '../../src/data/madrid.js';
import * as BARCELONA from '../../src/data/barcelona.js';
import * as VENECIA from '../../src/data/venecia.js';
import * as BERLIN from '../../src/data/berlin.js';
import * as PRAGA from '../../src/data/praga.js';
import * as VIENA from '../../src/data/viena.js';
import * as LISBOA from '../../src/data/lisboa.js';
import * as MUNICH from '../../src/data/munich.js';

const leer = n => JSON.parse(readFileSync(new URL('./fixtures/' + n, import.meta.url), 'utf8'));
const IDS = leer('ids-v587.json'), HASH = leer('items-hash-0B.json');
const listas = CITIES.filter(c => c.ready).map(c => c.id);

t(Object.keys(IDS).length === 63 && Object.keys(HASH).length === 63, 'hay 63 ciudades en los archivos de comparación', [Object.keys(IDS).length, Object.keys(HASH).length]);
t(JSON.stringify([...listas].sort()) === JSON.stringify(Object.keys(IDS).sort()), 'las ciudades listas de cities.js son las mismas que las de la v58.7 (ninguna se perdió ni se agregó sola)', listas.filter(x => !IDS[x]));

// (a) todo id de la v58.7 sigue existiendo, en la misma ciudad y en el mismo orden
let faltan = [], otraCiudad = [], orden = [];
for (const [ciudad, ids] of Object.entries(IDS)) {
  for (const id of ids) {
    if (!BY_ID[id]) faltan.push(id);
    else if (BY_ID[id].city !== ciudad) otraCiudad.push([id, BY_ID[id].city, ciudad]);
  }
  if (JSON.stringify(cityItems(ciudad).map(i => i.id)) !== JSON.stringify(ids)) orden.push(ciudad);
}
t(faltan.length === 0, 'ningún id de la v58.7 desapareció', faltan.slice(0, 5));
t(otraCiudad.length === 0, 'ningún id cambió de ciudad', otraCiudad.slice(0, 5));
t(orden.length === 0, 'cada ciudad tiene los mismos lugares y caminatas, en el mismo orden', orden.slice(0, 5));

// (b) ningún id se repite entre ciudades
const visto = new Map(), repetidos = [];
for (const c of listas) for (const it of cityItems(c)) { if (visto.has(it.id)) repetidos.push([it.id, visto.get(it.id), c]); else visto.set(it.id, c); }
t(repetidos.length === 0, 'ningún id se repite entre ciudades', repetidos.slice(0, 5));
t(visto.size === Object.values(IDS).reduce((a, l) => a + l.length, 0), 'la cantidad total de lugares es la de la v58.7 (4966)', visto.size);

// (c) la huella de cada ciudad (n y sha256 de los lugares ya armados) es la de la v58.7
const huellas = [];
for (const c of listas) {
  const items = cityItems(c), h = HASH[c];
  if (!h || items.length !== h.n || sha(JSON.stringify(items)) !== h.sha256) huellas.push(c);
}
t(huellas.length === 0, 'los datos de cada ciudad tienen la misma huella que en la v58.7', huellas.slice(0, 8));

// (d) lo escrito a mano y lo importado se puede guardar como datos puros (JSON) y volver a leer igual: así se puede bajar como archivo
const MANO = { paris: [P_PARIS, W_PARIS], roma: [P_ROMA, W_ROMA], londres: [P_LONDRES, W_LONDRES], madrid: [MADRID.PLACES, MADRID.WALKS], barcelona: [BARCELONA.PLACES, BARCELONA.WALKS], venecia: [VENECIA.PLACES, VENECIA.WALKS], berlin: [BERLIN.PLACES, BERLIN.WALKS], praga: [PRAGA.PLACES, PRAGA.WALKS], viena: [VIENA.PLACES, VIENA.WALKS], lisboa: [LISBOA.PLACES, LISBOA.WALKS], munich: [MUNICH.PLACES, MUNICH.WALKS] };
const puro = x => { try { assert.deepStrictEqual(JSON.parse(JSON.stringify(x)), x); return true; } catch (e) { return false; } };
const noPuro = Object.entries(MANO).filter(([, [p, w]]) => !puro(p) || !puro(w)).map(([c]) => c);
t(Object.keys(MANO).length === 11 && noPuro.length === 0, 'las 11 ciudades escritas a mano son datos puros: sobreviven a JSON sin cambiar', noPuro);
const noPuroGen = [];
for (const c of listas) { const { GEN } = await import(`../../src/data/gen/${c}.js`); if (!Array.isArray(GEN) || !puro(GEN)) noPuroGen.push(c); }
t(noPuroGen.length === 0, 'lo importado de las 63 ciudades también es dato puro', noPuroGen);

done();
