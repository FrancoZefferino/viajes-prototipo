// v58.1 · Elegir país: orden por popularidad y búsqueda que muestra primero los países.
// v58.16 · Pantalla nueva de elegir país y ciudad: banderas, países con su cuenta de ciudades, destacados, orden A–Z, el título según desde dónde se elige y la búsqueda dentro de un país.
import { norm, coincide } from './utils.js';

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
// Bandera: el código de país de dos letras (es, it, gb…) se escribe con los símbolos regionales de Unicode (🇪🇸). Sin un código válido no hay bandera.
// (Son emoji: no hace falta ningún archivo. En Windows se ven como las dos letras del país.)
export const flagOf = cc => /^[a-z]{2}$/i.test(String(cc == null ? '' : cc))
  ? [...String(cc).toLowerCase()].map(ch => String.fromCodePoint(0x1F1E6 + ch.charCodeAt(0) - 97)).join('') : '';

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
// «Destinos destacados»: los primeros de la lista de más visitados que tienen ciudades listas.
export const featuredCountries = (entries, n = 4) => orderCountries(entries.filter(e => e.ready > 0)).slice(0, n);
// «Todos los países · A–Z»: sin mirar tildes ni mayúsculas (Bélgica va entre Austria y Bosnia).
export const alphaCountries = entries => entries.slice().sort((a, b) => { const x = norm(a.name), y = norm(b.name); return x < y ? -1 : x > y ? 1 : 0; });
// La pregunta de arriba de la pantalla, según desde dónde se elige la ciudad.
export const pickTitle = ({ adding = false, explore = false } = {}) => (explore ? '¿Qué ciudad querés explorar?' : adding ? '¿A qué otro destino viajás?' : '¿A dónde viajás?');
// Buscar dentro de la pantalla de un país: las ciudades listas de ese país cuyo nombre tiene una palabra que empieza como cada palabra escrita. Sin texto, todas, en el orden de siempre.
export function searchCitiesIn(q, country, cities) {
  const propias = cities.filter(c => c.ready && c.country === country), pide = palabras(q);
  return pide.length ? propias.filter(c => pide.every(w => palabras(c.name).some(x => x.startsWith(w)))) : propias;
}
