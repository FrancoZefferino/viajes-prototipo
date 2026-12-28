// v58.60 · PUEBLOS: la regla, como funciones puras (se prueban en tests/unit/pueblos.test.mjs). Definida con Franco el 28/12/2026.
//
// Un PUEBLO es una ciudad chica que se recorre entera a pie: hasta 20.000 habitantes y con el núcleo de lugares en 1,5 km o menos.
// Su PASEO PRINCIPAL es el paseo a pie que pasa a 150 m o menos de más lugares. En un pueblo, si ese paseo pasa por 4 lugares o más, entra
// siempre al armado (aunque «Paseos a pie» esté apagado), su día va primero y, ese día, el paseo va antes que lo que queda fuera del pueblo
// (src/lib/autoplan.js y src/lib/optimizer.js). Después se puede sacar a mano, como cualquier visita.
//
// La regla se calcula igual para todas las ciudades (también las que se sumen): scripts/pueblos/generar.mjs. Lo que no sale de la regla se
// escribe a mano, con su motivo, en scripts/pueblos/ajustes.mjs. Ninguno de estos números se cambia sin el OK de Franco.
import { distKm, projectOnPath } from '../../src/lib/utils.js';

export const REGLA = {
  habMax: 20000,     // habitantes, como mucho (Wikidata, P1082: el dato más nuevo)
  nucleoKm: 1.5,     // el núcleo de lugares entra en este largo
  enlaceKm: 0.4,     // dos lugares a esta distancia o menos son del mismo núcleo
  cercaM: 150,       // un paseo «pasa por» un lugar si queda a esta distancia o menos de su recorrido
  lugaresMin: 4,     // el paseo es obligatorio solo si pasa por esta cantidad de lugares o más
};
const CATS = ['monumento', 'museo', 'parque'];   // los lugares que se visitan (lo mismo que arma el planificador)

export const lugaresDe = items => (items || []).filter(p => CATS.includes(p.cat) && !p.custom && Number.isFinite(p.lat) && Number.isFinite(p.lng));
export const paseosDe = items => (items || []).filter(p => p.cat === 'paseo' && !p.custom && !p.virtual && Array.isArray(p.path) && p.path.length > 1);

// El núcleo: el grupo más grande de lugares encadenados (cada uno a 400 m o menos de otro del grupo). Devuelve cuántos son y cuánto mide
// (la mayor distancia entre dos de ellos, en km). Si dos grupos tienen la misma cantidad, queda el primero en el orden del catálogo.
export function nucleoDe(lugares, enlaceKm = REGLA.enlaceKm) {
  let mejor = [];
  const visto = new Set();
  for (const p of lugares) {
    if (visto.has(p)) continue;
    const g = [p]; visto.add(p);
    for (let i = 0; i < g.length; i++) for (const q of lugares) if (!visto.has(q) && distKm(g[i], q) <= enlaceKm) { visto.add(q); g.push(q); }
    if (g.length > mejor.length) mejor = g;
  }
  let km = 0;
  for (const a of mejor) for (const b of mejor) km = Math.max(km, distKm(a, b));
  return { n: mejor.length, km };
}

// Por cuántos lugares pasa un paseo (a `m` metros o menos de su recorrido: la traza guardada o, si no la trae, su resumen)
export const lugaresCerca = (paseo, lugares, m = REGLA.cercaM) => { const linea = paseo.traza || paseo.path; return lugares.filter(p => projectOnPath(linea, p).dist * 1000 <= m).length; };

// El paseo principal: el que pasa por más lugares a 150 m. Si empatan: más lugares a 100 m, después a 50 m, después el más corto y, al final, el id.
export function paseoPrincipal(paseos, lugares) {
  const filas = paseos.map(w => ({ id: w.id, km: w.km, n: lugaresCerca(w, lugares, REGLA.cercaM), n100: lugaresCerca(w, lugares, 100), n50: lugaresCerca(w, lugares, 50) }));
  filas.sort((a, b) => b.n - a.n || b.n100 - a.n100 || b.n50 - a.n50 || a.km - b.km || (a.id < b.id ? -1 : 1));
  return filas[0] || null;
}

// ¿Es un pueblo? hab: habitantes (null si no se sabe: entonces no lo es); nucleoKm: lo que mide el núcleo; lugares: por cuántos pasa el paseo principal.
// Devuelve { cumple, falta } con lo que no se cumple, en palabras.
export function esPueblo({ hab, nucleoKm, lugares }) {
  const falta = [];
  if (!Number.isFinite(hab)) falta.push('no se sabe cuántos habitantes tiene');
  else if (hab > REGLA.habMax) falta.push(`tiene ${hab} habitantes (más de ${REGLA.habMax})`);
  if (!(nucleoKm <= REGLA.nucleoKm)) falta.push(`el núcleo mide ${Number.isFinite(nucleoKm) ? nucleoKm.toFixed(2) : '?'} km (más de ${REGLA.nucleoKm})`);
  if (!(lugares >= REGLA.lugaresMin)) falta.push(`su paseo principal pasa por ${lugares || 0} lugares (menos de ${REGLA.lugaresMin})`);
  return { cumple: !falta.length, falta };
}

// La medición de una ciudad con sus lugares y paseos cargados
export function medir(items) {
  const lugares = lugaresDe(items), nucleo = nucleoDe(lugares), paseo = paseoPrincipal(paseosDe(items), lugares);
  return { lugares: lugares.length, nucleo: nucleo.n, nucleoKm: +nucleo.km.toFixed(2), paseo };
}
