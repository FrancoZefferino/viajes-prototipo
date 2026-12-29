// v58.1 · Elegir país: orden por popularidad y búsqueda que muestra primero los países.
// v58.16 · Pantalla nueva de elegir país y ciudad: banderas, países con su cuenta de ciudades, destacados, orden A–Z, el título según desde dónde se elige y la búsqueda dentro de un país.
import { norm, coincide } from './utils.js';
import { BANDERAS } from '../data/banderas.js';

// De los más a los menos visitados. Es una lista fija: la app todavía no mide qué se toca, así que el orden sale de cuánta gente suele viajar
// a cada país (decisión de Claude, se cambia acá). Un país que no esté en la lista va al final, en orden alfabético.
export const COUNTRY_RANK = [
  'España', 'Italia', 'Francia', 'Portugal', 'Reino Unido', 'Alemania', 'Países Bajos', 'Grecia', 'Turquía', 'Austria',
  'Chequia', 'Hungría', 'Suiza', 'Croacia', 'Bélgica', 'Polonia', 'Irlanda', 'Dinamarca', 'Suecia', 'Noruega',
  'Islandia', 'Finlandia', 'Malta', 'Eslovenia', 'Estonia', 'Letonia', 'Lituania', 'Rumania',
  'Bulgaria', 'Albania', 'Montenegro', 'Eslovaquia', 'Serbia', 'Luxemburgo', 'Mónaco',   // los de la etapa 1 del catálogo, por cuánta gente los visita (Bulgaria y Albania, bastante más que Montenegro)
  'San Marino', 'Liechtenstein', 'Kosovo',   // etapa 4: los tres países nuevos, de más a menos visitados; van detrás de Mónaco
  'Macedonia del Norte',   // etapa 2 (Ohrid): poca gente la elige, va justo antes de Bosnia
  'Bosnia y Herzegovina',   // el último: el ejemplo del pedido («mucha más gente va a España antes que a Bosnia»)
];
const rankOf = name => { const i = COUNTRY_RANK.indexOf(name); return i < 0 ? COUNTRY_RANK.length : i; };
const porPais = (a, b) => rankOf(a) - rankOf(b) || a.localeCompare(b, 'es');

// Países (cada uno con al menos `name`) del más al menos visitado. No cambia la lista que recibe.
export const orderCountries = list => list.slice().sort((a, b) => porPais(a.name, b.name));
// Ciudades agrupadas por país, del país más visitado al menos; dentro de cada país queda el orden en que vienen.
export const orderCities = list => list.map((c, i) => [c, i]).sort(([a, i], [b, j]) => porPais(a.country, b.country) || i - j).map(([c]) => c);

const palabras = s => norm(String(s || '')).split(/[^a-z0-9]+/).filter(Boolean);
// Buscar: primero los países que coinciden y después las ciudades cuyo NOMBRE coincide («f» → Francia y Finlandia, y después Florencia; no
// las ciudades de Francia solo por ser de Francia: para verlas se toca el país). Con dos palabras vale ciudad + país («paris francia»).
export function searchPlaces(q, countries, cities) {
  const pide = palabras(q);
  if (!pide.length) return { countries: [], cities: [] };
  return {
    countries: orderCountries(countries.filter(e => coincide(q, e.name))),
    cities: orderCities(cities.filter(c => coincide(q, c.name + ' ' + c.country) && pide.some(w => palabras(c.name).some(x => x.startsWith(w))))),
  };
}

// ---- v58.16 ----
// Bandera recta (v58.62, pedido de Franco del 29/12/2026: «recta siempre la bandera»): el dibujo del país, de 3 de ancho por 2 de alto, listo para poner en la pantalla.
// Hasta la v58.61 era un emoji (🇪🇸): en el iPhone se ve ondulado y en Windows, como dos letras. Los dibujos están en data/banderas.js (los arma scripts/banderas/generar.mjs).
// Va escondida para el lector de pantalla: el nombre del país siempre está escrito al lado. Sin un código conocido no hay bandera.
export const flagSvg = cc => { const k = String(cc == null ? '' : cc).toLowerCase(), b = Object.hasOwn(BANDERAS, k) ? BANDERAS[k] : null; return b ? `<svg class="bandera" viewBox="${b[0]}" aria-hidden="true" focusable="false">${b[1]}</svg>` : ''; };

// Los países que salen de las ciudades: { name, cc, cities (todas), ready (cuántas tienen datos) }, del más al menos visitado.
export function countryEntries(cities) {
  const by = new Map();
  for (const c of cities) {
    const e = by.get(c.country) || { name: c.country, cc: '', cities: [], ready: 0 };
    e.cities.push(c); if (c.ready) e.ready++; if (!e.cc && c.cc) e.cc = c.cc;
    by.set(c.country, e);
  }
  return orderCountries([...by.values()]);
}
export const countLabel = n => (n === 1 ? '1 ciudad' : `${n} ciudades`);
// «Destinos destacados»: los primeros de la lista de más visitados que tienen ciudades listas. v58.62: son 6 (eran 4): España, Italia, Francia, Portugal, Reino Unido y Alemania.
export const featuredCountries = (entries, n = 6) => orderCountries(entries.filter(e => e.ready > 0)).slice(0, n);
// «Todos los países · A–Z»: sin mirar tildes ni mayúsculas (Bélgica va entre Austria y Bosnia).
export const alphaCountries = entries => entries.slice().sort((a, b) => { const x = norm(a.name), y = norm(b.name); return x < y ? -1 : x > y ? 1 : 0; });
// La pregunta de arriba de la pantalla, según desde dónde se elige la ciudad.
// v58.62 (dibujo de Franco del 29/12/2026): «Elegí tus destinos» (antes «¿A dónde viajás?») y, al sumar otra ciudad, «Elegí otro destino» (antes «¿A qué otro destino viajás?»).
export const pickTitle = ({ adding = false, explore = false } = {}) => (explore ? '¿Qué ciudad querés explorar?' : adding ? 'Elegí otro destino' : 'Elegí tus destinos');
// Buscar dentro de la pantalla de un país: las ciudades listas de ese país cuyo nombre tiene una palabra que empieza como cada palabra escrita. Sin texto, todas, en el orden de siempre.
export function searchCitiesIn(q, country, cities) {
  const propias = cities.filter(c => c.ready && c.country === country), pide = palabras(q);
  return pide.length ? propias.filter(c => pide.every(w => palabras(c.name).some(x => x.startsWith(w)))) : propias;
}
// v58.62 · «Agregar otra ciudad» abre directo en el país de la última ciudad elegida: el buscador de esa pantalla no puede contestar «no la encontramos» a una ciudad
// que está en otro país. Devuelve las del país (igual que searchCitiesIn) y, aparte, las ciudades listas de OTROS países que coinciden por nombre con la misma regla,
// agrupadas por país del más al menos visitado. Sin texto no hay «otras».
export function searchCitiesAll(q, country, cities) {
  const pide = palabras(q);
  const otras = pide.length ? orderCities(cities.filter(c => c.ready && c.country !== country && pide.every(w => palabras(c.name).some(x => x.startsWith(w))))) : [];
  return { propias: searchCitiesIn(q, country, cities), otras };
}
