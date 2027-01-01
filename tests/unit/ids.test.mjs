// v58.8 · Carga por ciudad: los datos de las ciudades son exactamente los de la v58.7 (y, desde la etapa 1 del catálogo, los guardados de cada etapa).
// Ningún id desaparece ni cambia de ciudad, ningún id se repite entre ciudades y cada ciudad tiene la misma huella.
// (Los archivos de comparación salen de scripts/ids-fixture.mjs: la base se generó con el código de la v58.7 y cada etapa suma el suyo con --etapa N.)
// v58.69: se compara TODO lo publicado (cityAll), también los lugares repetidos que la app ya no ofrece (509): los viajes guardados apuntan a ellos. Lo que se ofrece
// (cityItems) es lo publicado menos esos; lo controlan repetidos.test.mjs y repetidos-datos.test.mjs.
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CITIES } from '../../src/data/cities.js';
import { BY_ID, cityAll } from '../../src/data/index.js';
import { sha, cargarBase } from '../../scripts/ids-fixture.mjs';
import { PLACES as P_PARIS } from '../../src/data/places.js';
import { PLACES as P_ROMA } from '../../src/data/roma.js';
import { PLACES as P_LONDRES } from '../../src/data/londres.js';
import * as MADRID from '../../src/data/madrid.js';
import * as BARCELONA from '../../src/data/barcelona.js';
import * as VENECIA from '../../src/data/venecia.js';
import * as BERLIN from '../../src/data/berlin.js';
import * as PRAGA from '../../src/data/praga.js';
import * as VIENA from '../../src/data/viena.js';
import * as LISBOA from '../../src/data/lisboa.js';
import * as MUNICH from '../../src/data/munich.js';

// La base guardada: las 63 ciudades de la v58.7 (ids-v587.json, items-hash-0B.json) y, por cada etapa del catálogo, las ciudades que se sumaron (etapa-N.json)
// y los lugares que se agregaron a ciudades que ya existían (ej. Viena, etapa 1). Todo lo demás tiene que seguir igual.
const { base, agregadas, etapas } = cargarBase();
const listas = CITIES.filter(c => c.ready).map(c => c.id);
const extra = c => new Set(agregadas[c] || []);
const sinAgregados = c => cityAll(c).filter(i => !extra(c).has(i.id));
const deLa587 = Object.values(base).filter(b => b.desde === '58.7').length;

t(deLa587 === 63, 'la base de la v58.7 tiene las 63 ciudades', deLa587);
t(JSON.stringify([...listas].sort()) === JSON.stringify(Object.keys(base).sort()), 'las ciudades listas de cities.js son las de la base guardada (v58.7 y las etapas): ninguna se perdió ni se agregó sola', [listas.filter(x => !base[x]), Object.keys(base).filter(x => !listas.includes(x))].map(l => l.slice(0, 6)));

// (a) todo id guardado sigue existiendo, en la misma ciudad y en el mismo orden; lo único nuevo es lo que cada etapa declaró como agregado
let faltan = [], otraCiudad = [], orden = [], agregadoMal = [];
for (const [ciudad, b] of Object.entries(base)) {
  for (const id of b.ids) {
    if (!BY_ID[id]) faltan.push(id);
    else if (BY_ID[id].city !== ciudad) otraCiudad.push([id, BY_ID[id].city, ciudad]);
  }
  if (JSON.stringify(sinAgregados(ciudad).map(i => i.id)) !== JSON.stringify(b.ids)) orden.push(ciudad);
  for (const id of extra(ciudad)) if (!BY_ID[id] || BY_ID[id].city !== ciudad) agregadoMal.push(id);
}
t(faltan.length === 0, 'ningún id guardado desapareció', faltan.slice(0, 5));
t(otraCiudad.length === 0, 'ningún id cambió de ciudad', otraCiudad.slice(0, 5));
t(orden.length === 0, 'cada ciudad tiene los mismos lugares y caminatas, en el mismo orden (más, a lo sumo, lo que una etapa declaró agregado)', orden.slice(0, 5));
t(agregadoMal.length === 0, 'lo que una etapa declaró agregado a una ciudad que ya existía está en esa ciudad', agregadoMal.slice(0, 5));

// (b) ningún id se repite entre ciudades
const visto = new Map(), repetidos = [];
for (const c of listas) for (const it of cityAll(c)) { if (visto.has(it.id)) repetidos.push([it.id, visto.get(it.id), c]); else visto.set(it.id, c); }
t(repetidos.length === 0, 'ningún id se repite entre ciudades', repetidos.slice(0, 5));
const total = Object.values(base).reduce((a, b) => a + b.ids.length, 0) + Object.values(agregadas).reduce((a, l) => a + l.length, 0);
t(visto.size === total, 'la cantidad total de lugares es la de la base guardada más lo declarado agregado (' + total + ')', visto.size);

// (c) la huella de cada ciudad (n y sha256 de los lugares ya armados, sin lo agregado después) es la guardada: lo que ya existía no cambió ni un dato
const huellas = [];
for (const c of listas) {
  const items = sinAgregados(c), h = base[c];
  if (!h || items.length !== h.n || sha(JSON.stringify(items)) !== h.sha256) huellas.push(c);
}
t(huellas.length === 0, 'los datos de cada ciudad tienen la misma huella que los guardados', huellas.slice(0, 8));

// (c2) si una etapa corrigió a propósito un dato de una ciudad que ya existía, quedó escrito qué ciudad, qué cambió y por qué (los ids siguen siendo los mismos)
const corregidas = etapas.flatMap(e => Object.entries(e.corregidas || {}).map(([c, h]) => [e.etapa, c, h]));
const sinMotivo = corregidas.filter(([, , h]) => String(h.motivo || '').trim().length < 15).map(([e, c]) => `${c} (etapa ${e})`);
t(sinMotivo.length === 0, `las ${corregidas.length} correcciones de datos de ciudades anteriores declaradas por las etapas tienen su motivo`, sinMotivo);
t(corregidas.every(([, c]) => base[c] && base[c].corregida), 'cada corrección declarada quedó aplicada en la base de comparación', corregidas.map(x => x[1]));

// (c3) v58.60: un lugar publicado solo se saca a propósito, declarado en su etapa con el motivo y el OK de Franco (los viajes guardados apuntan a los ids)
const quitados = etapas.flatMap(e => Object.entries(e.quitados || {}).map(([c, q]) => [e.etapa, c, q]));
t(quitados.length >= 1 && quitados.every(([, c, q]) => base[c] && base[c].quitada === q.motivo), `los lugares quitados a propósito (${quitados.length} ciudad) quedaron aplicados en la base de comparación`, quitados.map(x => x[1]));
t(quitados.every(([, , q]) => String(q.motivo || '').trim().length >= 15 && /OK de Franco/.test(q.motivo) && /\d{1,2}\/\d{1,2}\/\d{4}/.test(q.motivo)), 'cada lugar quitado tiene su motivo, con el OK de Franco y la fecha', quitados.map(([e, c, q]) => `${c} (etapa ${e}): ${q.motivo}`));
t(quitados.every(([, , q]) => q.ids.length && q.ids.every(id => !BY_ID[id])), 'un lugar declarado quitado no está más en la app', quitados.flatMap(([, , q]) => q.ids.filter(id => BY_ID[id])));
t(JSON.stringify(quitados.map(([e, c, q]) => [e, c, ...q.ids])) === JSON.stringify([[23, 'hallstatt', 'wd-Q27952749']]), 'lo único que se sacó hasta hoy: la mina de sal repetida de Hallstatt (etapa 23)', quitados.map(([e, c, q]) => [e, c, ...q.ids]));

// (d) lo escrito a mano y lo importado se puede guardar como datos puros (JSON) y volver a leer igual: así se puede bajar como archivo
// (desde la v58.39 ninguna ciudad tiene caminatas escritas a mano (la última tanda: Londres, Praga y Viena); sus paseos son generados y los controla paseos-datos.test.mjs)
const MANO = { paris: [P_PARIS, []], roma: [P_ROMA, []], londres: [P_LONDRES, []], madrid: [MADRID.PLACES, []], barcelona: [BARCELONA.PLACES, []], venecia: [VENECIA.PLACES, []], berlin: [BERLIN.PLACES, []], praga: [PRAGA.PLACES, []], viena: [VIENA.PLACES, []], lisboa: [LISBOA.PLACES, []], munich: [MUNICH.PLACES, []] };
const puro = x => { try { assert.deepStrictEqual(JSON.parse(JSON.stringify(x)), x); return true; } catch (e) { return false; } };
const noPuro = Object.entries(MANO).filter(([, [p, w]]) => !puro(p) || !puro(w)).map(([c]) => c);
t(Object.keys(MANO).length === 11 && noPuro.length === 0, 'las 11 ciudades escritas a mano son datos puros: sobreviven a JSON sin cambiar', noPuro);
const noPuroGen = [];
for (const c of listas) { const { GEN } = await import(`../../src/data/gen/${c}.js`); if (!Array.isArray(GEN) || !puro(GEN)) noPuroGen.push(c); }
t(noPuroGen.length === 0, 'lo importado de todas las ciudades también es dato puro', noPuroGen);

done();
