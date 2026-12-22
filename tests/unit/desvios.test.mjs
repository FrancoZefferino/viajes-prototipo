// v58.36 «Los paseos no se estiran»: las visitas en el camino pueden sumar como mucho 600 m de caminata, o la mitad del largo del paseo
// si eso es más (en línea recta, como estima el motor). Las que no entran no se pierden: se visitan antes o después del paseo.
// Antes no había tope: en Florencia un paseo de 1,34 km llegaba a pedir 4,50 km.
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
const D = await import('../../src/data/index.js');
const { CITIES, getCity } = await import('../../src/data/cities.js');
const { BY_ID } = D;
const { pathLenKm, projectOnPath, hopKm } = await import('../../src/lib/utils.js');
const { makeBlocks } = await import('../../src/lib/optimizer.js');
const ONWAY = ['monumento', 'museo', 'parque', 'tienda', 'restaurante'];
const tope = L => Math.max(0.6, L / 2);

// lo que se camina de más entre el primer tramo y el último de una cadena (la medida no usa nada del código que se prueba)
const exit = id => { const it = BY_ID[id]; return it.end ? { lat: it.end.lat, lng: it.end.lng, island: it.island } : it; };
const extra = chain => {
  const segs = chain.map((id, i) => (id.includes('#') ? i : -1)).filter(i => i >= 0);
  let km = 0;
  for (let i = segs[0] + 1; i <= segs[segs.length - 1]; i++) km += hopKm(exit(chain[i - 1]), BY_ID[chain[i]]);
  return segs.length ? km : 0;
};

let casos = 0, conTramos = 0; const largos = [], perdidos = [];
for (const c of CITIES.filter(c => c.ready)) {
  D.setCityData(c.id);
  const all = D.cityItems(c.id);
  const places = all.filter(i => ONWAY.includes(i.cat) && !i.virtual && !i.end);
  for (const W of all.filter(i => i.cat === 'paseo' && i.path && !i.virtual)) {
    const L = pathLenKm(W.path), r = (getCity(c.id).transit || {}).water ? 0.25 : 0.6;
    const near = places.filter(p => projectOnPath(W.path, p).dist <= r);
    if (!near.length) continue;
    const ids = [W.id, ...near.map(p => p.id)], blocks = makeBlocks(ids, {});
    const block = blocks.find(b => b.some(id => id === W.id || BY_ID[id].parent === W.id));
    casos++;
    if (block.some(id => id.includes('#'))) conTramos++;
    for (const [dir, chain] of [['ida', block], ['vuelta', block.alt]]) {
      const e = extra(chain);
      if (e > tope(L) + 0.01) largos.push(`${W.id} ${dir}: +${e.toFixed(2)} km (tope ${tope(L).toFixed(2)})`);
    }
    const flat = new Set(blocks.flat());
    for (const p of near) if (!flat.has(p.id)) perdidos.push(`${W.id}: ${p.id}`);
  }
}
t(casos >= 310 && conTramos > 250, 'se probaron paseos con todas sus visitas cercanas juntas', `${casos} paseos, ${conTramos} con tramos`);
t(!largos.length, 'las visitas en el camino no estiran el paseo más que el tope, en los dos sentidos', `${largos.length} · ${largos.slice(0, 4).join(' | ')}`);
t(!perdidos.length, 'ninguna visita se pierde: la que no entra queda antes o después', perdidos.slice(0, 4).join(' | '));
done();
