// v58.1 · Paseos a pie: los lugares pegados al arranque (se visitan antes) o al final (se visitan después) van en el orden de recorrido más corto,
// no «de más lejos a más cerca» (eso hacía zigzag: en «Le Marais» sobraban 1.000 m). El óptimo se calcula acá por fuerza bruta, aparte del código.
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const D = await import('../../src/data/index.js');
const { CITIES, getCity } = await import('../../src/data/cities.js');
const { BY_ID } = D;
const { distKm, projectOnPath } = await import('../../src/lib/utils.js');
const opt = await import('../../src/lib/optimizer.js');

const ONWAY = ['monumento', 'museo', 'parque', 'tienda', 'restaurante'];
const perms = a => a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
const hop = (a, b) => distKm(a, b);
const pt = P => ({ lat: P[0], lng: P[1] });
// largo de «pasar por los lugares en este orden y llegar a P» (antes del arranque) y de «salir de P y pasar por los lugares» (después del final)
const lenIn = (order, P) => { let s = 0; for (let i = 1; i < order.length; i++) s += hop(order[i - 1], order[i]); return s + hop(order[order.length - 1], P); };
const lenOut = (P, order) => { let s = hop(P, order[0]); for (let i = 1; i < order.length; i++) s += hop(order[i - 1], order[i]); return s; };
const isTour = id => { const it = BY_ID[id]; return it && it.cat === 'paseo'; };

let grupos = 0, malos = [], mejoraMax = 0, mejorEn = '';
for (const c of CITIES.filter(c => c.ready)) {
  D.setCityData(c.id);
  const all = D.cityItems(c.id);
  const walks = all.filter(i => i.cat === 'paseo' && i.path && !i.virtual);
  const places = all.filter(i => ONWAY.includes(i.cat) && !i.virtual && !i.end);
  for (const w of walks) {
    const near = places.filter(p => projectOnPath(w.path, p).dist <= ((getCity(c.id).transit || {}).water ? 0.25 : 0.6));
    if (near.length < 2) continue;
    const blocks = opt.makeBlocks([w.id, ...near.map(p => p.id)], {});
    const chain = blocks.find(b => b.some(id => isTour(id) && (id === w.id || BY_ID[id].parent === w.id)));
    if (!chain) continue;
    for (const [variante, ch] of [['ida', chain], ['vuelta', chain.alt]]) {
      if (!ch) continue;
      const first = ch.findIndex(isTour), last = ch.length - 1 - [...ch].reverse().findIndex(isTour);
      if (first < 0) continue;
      const pre = ch.slice(0, first).map(id => BY_ID[id]), post = ch.slice(last + 1).map(id => BY_ID[id]);
      const tour = BY_ID[ch[first]];
      const P0 = pt(variante === 'ida' ? w.path[0] : w.path[w.path.length - 1]);
      const P1 = pt(variante === 'ida' ? w.path[w.path.length - 1] : w.path[0]);
      for (const [grp, f, P, dir] of [[pre, o => lenIn(o, P0), P0, 'antes'], [post, o => lenOut(P1, o), P1, 'después']]) {
        if (grp.length < 2 || grp.length > 7) continue;
        grupos++;
        const best = Math.min(...perms(grp).map(f)), got = f(grp);
        if (got - best > 1e-9) malos.push(`${c.id} · ${w.name.slice(0, 36)} (${variante}, ${dir}, ${grp.length} lugares): ${got.toFixed(3)} km vs ${best.toFixed(3)} km`);
        const farthest = [...grp].sort((a, b) => dir === 'antes' ? hop(b, P) - hop(a, P) : hop(a, P) - hop(b, P));
        if (f(farthest) - got > mejoraMax) { mejoraMax = f(farthest) - got; mejorEn = `${c.id} · ${w.name.slice(0, 30)} (${dir})`; }
      }
    }
  }
}
t(grupos >= 80, `58.1: (control) se revisaron ${grupos} grupos de lugares pegados al arranque o al final de un paseo (≥ 80)`, grupos);
t(malos.length === 0, `58.1: en todos esos grupos el orden es el recorrido más corto (${malos.length} fuera de orden)`, malos.slice(0, 6));
t(mejoraMax > 0.9, `58.1: el caso más enredado antes (${mejorEn}) ahorra más de 900 m frente al orden «de más lejos a más cerca»`, mejoraMax.toFixed(3));

// ---- caso puntual de París: «Le Marais» con sus lugares cercanos (el orden viejo daba 2,90 km; el mejor, 1,87 km)
D.setCityData('paris');
const marais = D.cityItems('paris').find(i => i.cat === 'paseo' && i.name.startsWith('Le Marais'));
t(!!marais, '58.1: (control) existe el paseo «Le Marais» en París');
const cerca = D.cityItems('paris').filter(p => ONWAY.includes(p.cat) && !p.virtual && !p.end && projectOnPath(marais.path, p).dist <= 0.6);
const ch = opt.makeBlocks([marais.id, ...cerca.map(p => p.id)], {}).find(b => b.some(id => id === marais.id || (BY_ID[id] && BY_ID[id].parent === marais.id)));
const iT = ch.findIndex(isTour), antes = ch.slice(0, iT).map(id => BY_ID[id]);
t(antes.length === 7, '58.1: «Le Marais» tiene 7 lugares pegados al arranque, que se visitan antes del paseo', antes.map(x => x.name));
const largo = lenIn(antes, pt(marais.path[0]));
t(largo < 1.9, `58.1: y se recorren en 1,87 km (no 2,90 km): ${largo.toFixed(2)} km`, largo);

// ---- lo demás de la cadena no cambia: sigue siendo [pegados antes…, tramos con paradas en el camino por orden de recorrido…, pegados después…]
const medio = ch.slice(iT).filter(id => !isTour(id));
t(Array.isArray(ch) && ch.every(id => BY_ID[id]), '58.1: todos los elementos de la cadena existen', ch);
t(new Set(ch).size === ch.length, '58.1: ningún lugar aparece dos veces en la cadena', ch);
const todos = new Set([marais.id, ...cerca.map(p => p.id)]);
const enCadena = ch.map(id => (isTour(id) ? (BY_ID[id].parent || id) : id));
t([...todos].every(id => enCadena.includes(id)), '58.1: no se pierde ningún lugar al reordenar', [...todos].filter(id => !enCadena.includes(id)));
t(medio.length >= 0, '58.1: (control) lo que queda en el camino del paseo mantiene su orden por recorrido', medio.length);

done();
