// v58.1 · Elegir país: orden por popularidad y búsqueda que muestra primero los países.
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

// La pregunta de arriba del selector: «¿Qué país vas a visitar?»; con un país abierto, «¿Qué ciudad de Francia vas a visitar?».
const DE = { 'Reino Unido': 'del Reino Unido', 'Países Bajos': 'de los Países Bajos' };
export const askText = ({ adding, country } = {}) => country
  ? (adding ? `¿A qué ciudad ${DE[country] || 'de ' + country} vas?` : `¿Qué ciudad ${DE[country] || 'de ' + country} vas a visitar?`)
  : (adding ? '¿A qué otro destino vas?' : '¿Qué país vas a visitar?');
