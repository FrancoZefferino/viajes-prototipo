// v58.35 «Los paseos enteros»: cuando un paseo se parte en tramos para visitar lugares en el camino, los tramos tienen que cubrirlo
// de punta a punta, en los dos sentidos. Antes, si después de la última parada quedaban menos de 150 m, ese final se perdía.
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
const D = await import('../../src/data/index.js');
const { CITIES, getCity } = await import('../../src/data/cities.js');
const { BY_ID } = D;
const { pathLenKm, projectOnPath } = await import('../../src/lib/utils.js');
const { makeBlocks } = await import('../../src/lib/optimizer.js');
const ONWAY = ['monumento', 'museo', 'parque', 'tienda', 'restaurante'];

// qué parte del paseo recorre una cadena: null si va entero; si no, lista de [desde, hasta] de sus tramos
const spans = chain => chain.some(id => !id.includes('#') && BY_ID[id].path) ? null
  : chain.filter(id => id.includes('#')).map(id => id.split('#')[1].split('-').map(Number));
const problema = (chain, L) => {
  const s = spans(chain);
  if (!s) return null;
  let at = 0;
  for (const [a, b] of s) { if (Math.abs(a - at) > 0.011) return `hueco ${at}→${a}`; at = b; }
  return Math.abs(L - at) > 0.011 ? `faltan ${Math.round((L - at) * 1000)} m al final` : null;
};

let casos = 0; const malos = [];
for (const c of CITIES.filter(c => c.ready)) {
  D.setCityData(c.id);
  const all = D.cityItems(c.id);
  const places = all.filter(i => ONWAY.includes(i.cat) && !i.virtual && !i.end);
  for (const W of all.filter(i => i.cat === 'paseo' && i.path && !i.virtual)) {
    const L = pathLenKm(W.path), r = (getCity(c.id).transit || {}).water ? 0.25 : 0.6;
    const near = places.filter(p => projectOnPath(W.path, p).dist <= r);
    if (!near.length) continue;
    // cada parada sola, y todas juntas
    for (const set of [...near.map(p => [p]), near]) {
      const block = makeBlocks([W.id, ...set.map(p => p.id)], {}).find(b => b.some(id => id === W.id || BY_ID[id].parent === W.id || BY_ID[id].parent === W.id + '~inv'));
      for (const [dir, chain] of [['ida', block], ['vuelta', block.alt || []]]) {
        casos++;
        const p = problema(chain, L);
        if (p) malos.push(`${W.id} ${dir}: ${p}`);
      }
    }
  }
}
t(casos > 1000, 'se probaron paseos con paradas en el camino', casos);
t(!malos.length, 'los tramos cubren el paseo entero en los dos sentidos', `${malos.length} de ${casos} · ${malos.slice(0, 5).join(' | ')}`);
done();
