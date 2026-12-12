// Las 13 ciudades del importador: centro, radio de búsqueda, idioma local, mínimos de fama y tope de lugares.
// lng/lat: centro de la ciudad · km: radio · lang: idioma local (los nombres salen en español y, si no hay, en éste y recién después en inglés)
// dl: mínimo de idiomas de Wikipedia con que se baja de Wikidata (bajo, para poder elegir después) · minSl: piso al elegir
// tope: lugares como máximo contando los escritos a mano (120 las grandes; en las chicas el piso corta antes: entre 30 y 50).
export const CIUDADES = [
  { id: 'madrid',    nombre: 'Madrid',    lng: -3.7038, lat: 40.4168, km: 8,   lang: 'es', dl: 6,  minSl: 7,  tope: 120, existente: true },
  { id: 'barcelona', nombre: 'Barcelona', lng: 2.1686,  lat: 41.3874, km: 8,   lang: 'ca', dl: 5,  minSl: 6,  tope: 120, existente: true },
  { id: 'berlin',    nombre: 'Berlín',    lng: 13.3777, lat: 52.5163, km: 11,  lang: 'de', dl: 8,  minSl: 10, tope: 120, existente: true },
  { id: 'munich',    nombre: 'Múnich',    lng: 11.5755, lat: 48.1374, km: 10,  lang: 'de', dl: 5,  minSl: 6,  tope: 120, existente: true },
  { id: 'roma',      nombre: 'Roma',      lng: 12.4964, lat: 41.9028, km: 9,   lang: 'it', dl: 9,  minSl: 12, tope: 120, existente: true },
  { id: 'milan',     nombre: 'Milán',     lng: 9.1900,  lat: 45.4642, km: 7,   lang: 'it', dl: 5,  minSl: 6,  tope: 120, existente: false },
  { id: 'venecia',   nombre: 'Venecia',   lng: 12.3346, lat: 45.4372, km: 5.5, lang: 'it', dl: 5,  minSl: 7,  tope: 120, existente: true },
  { id: 'lisboa',    nombre: 'Lisboa',    lng: -9.1394, lat: 38.7139, km: 8,   lang: 'pt', dl: 5,  minSl: 6,  tope: 120, existente: true },
  { id: 'paris',     nombre: 'París',     lng: 2.3522,  lat: 48.8566, km: 9,   lang: 'fr', dl: 12, minSl: 14, tope: 120, existente: true },
  { id: 'niza',      nombre: 'Niza',      lng: 7.2661,  lat: 43.7003, km: 6,   lang: 'fr', dl: 4,  minSl: 5,  tope: 40,  existente: false },
  { id: 'praga',     nombre: 'Praga',     lng: 14.4208, lat: 50.0870, km: 7,   lang: 'cs', dl: 6,  minSl: 8,  tope: 120, existente: true },
  { id: 'viena',     nombre: 'Viena',     lng: 16.3738, lat: 48.2082, km: 9,   lang: 'de', dl: 7,  minSl: 9,  tope: 120, existente: true },
  { id: 'salzburgo', nombre: 'Salzburgo', lng: 13.0450, lat: 47.8000, km: 6,   lang: 'de', dl: 4,  minSl: 5,  tope: 40,  existente: false },
];
