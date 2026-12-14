// Coordenadas de Wikidata (etapa 2 del catálogo). Un lugar puede tener más de una (P625). Hasta la etapa 1 la bajada se quedaba con una cualquiera (SAMPLE) y la
// verificación en vivo con la primera que viniera: a veces eran distintas y la elegida estaba a 150 m o 1,4 km de donde está el lugar (cuatro casos, corregidos a mano
// con «coord» en ciudades.mjs). Desde la etapa 2 la bajada y la verificación eligen con ESTA misma regla (funciones puras: no usan internet).
import { metros } from './armar.mjs';

const NUM = '-?[\\d.]+(?:[eE][-+]?\\d+)?';
const PUNTO = new RegExp(`^\\s*Point\\(\\s*(${NUM})\\s+(${NUM})\\s*\\)\\s*$`);

// «Point(lng lat)» (así contesta Wikidata: la longitud va primero) → { lat, lng }; null si no es un punto.
export function leerPunto(texto) {
  const m = PUNTO.exec(String(texto === undefined || texto === null ? '' : texto));
  if (!m) return null;
  const lng = +m[1], lat = +m[2];
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
}
// Varias coordenadas pegadas con «|» (así las trae la bajada) → lista de puntos; lo que no se entiende se descarta.
export const leerPuntos = texto => String(texto === undefined || texto === null ? '' : texto).split('|').map(leerPunto).filter(Boolean);

// Cantidad de decimales con los que está escrito un número: una coordenada gruesa es 48.85; una cargada sobre el mapa, 48.858222.
export const decimales = n => { const m = /\.(\d+)/.exec(String(n)); return m ? m[1].length : 0; };

// Precisión que declara Wikidata, en grados (0,0001 ≈ 10 m; 0,01 ≈ 1 km). Ausente, cero o negativa = no se sabe: pierde contra una conocida.
const precision = p => (Number.isFinite(p.pr) && p.pr > 0 ? p.pr : Infinity);
const decs = p => Math.max(decimales(p.lat), decimales(p.lng));
const cmp = (x, y) => (x === y ? 0 : x < y ? -1 : 1);

// La coordenada más precisa de un lugar, entre puntos { lat, lng, pr? }:
//   1. la de menor precisión declarada (la que Wikidata dice que es más exacta);
//   2. a igual precisión (o si ninguna la declara), la escrita con más decimales;
//   3. a igual todo, la de menor latitud y después la de menor longitud (así sale siempre la misma, venga en el orden que venga).
// Con `centro` { lat, lng, km } (el círculo de la ciudad) se descartan las que están a más de km × 1,02 del centro si alguna está dentro:
// la coordenada de otro lugar, por precisa que sea, no le gana a la que cae dentro de la ciudad.
export function elegirCoordenada(puntos, centro) {
  let c = (puntos || []).filter(p => p && Number.isFinite(p.lat) && Number.isFinite(p.lng));
  if (!c.length) return null;
  if (centro && Number.isFinite(centro.km)) {
    const dentro = c.filter(p => metros(p, centro) <= centro.km * 1020);
    if (dentro.length) c = dentro;
  }
  return c.slice().sort((a, b) => cmp(precision(a), precision(b)) || cmp(decs(b), decs(a)) || cmp(a.lat, b.lat) || cmp(a.lng, b.lng))[0];
}
