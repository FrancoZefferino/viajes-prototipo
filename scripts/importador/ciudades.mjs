// Las 13 ciudades del importador: centro, radio de búsqueda, mínimo de idiomas de Wikipedia y tope de lugares.
// «tope» = cuántos lugares turísticos como máximo; en las ciudades chicas el mínimo de fama corta antes (30 a 50).
// lng/lat: centro de la ciudad · km: radio · minSl: mínimo de idiomas de Wikipedia con artículo del lugar.
export const CIUDADES = [
  { id: 'madrid',    nombre: 'Madrid',    lng: -3.7038, lat: 40.4168, km: 8,   minSl: 10, tope: 120, existente: true },
  { id: 'barcelona', nombre: 'Barcelona', lng: 2.1686,  lat: 41.3874, km: 8,   minSl: 10, tope: 120, existente: true },
  { id: 'berlin',    nombre: 'Berlín',    lng: 13.3777, lat: 52.5163, km: 11,  minSl: 12, tope: 120, existente: true },
  { id: 'munich',    nombre: 'Múnich',    lng: 11.5755, lat: 48.1374, km: 10,  minSl: 10, tope: 120, existente: true },
  { id: 'roma',      nombre: 'Roma',      lng: 12.4964, lat: 41.9028, km: 9,   minSl: 14, tope: 120, existente: true },
  { id: 'milan',     nombre: 'Milán',     lng: 9.1900,  lat: 45.4642, km: 7,   minSl: 10, tope: 120, existente: false },
  { id: 'venecia',   nombre: 'Venecia',   lng: 12.3346, lat: 45.4372, km: 5.5, minSl: 8,  tope: 120, existente: true },
  { id: 'lisboa',    nombre: 'Lisboa',    lng: -9.1394, lat: 38.7139, km: 8,   minSl: 9,  tope: 120, existente: true },
  { id: 'paris',     nombre: 'París',     lng: 2.3522,  lat: 48.8566, km: 9,   minSl: 14, tope: 120, existente: true },
  { id: 'niza',      nombre: 'Niza',      lng: 7.2661,  lat: 43.7003, km: 6,   minSl: 6,  tope: 50,  existente: false },
  { id: 'praga',     nombre: 'Praga',     lng: 14.4208, lat: 50.0870, km: 7,   minSl: 9,  tope: 120, existente: true },
  { id: 'viena',     nombre: 'Viena',     lng: 16.3738, lat: 48.2082, km: 9,   minSl: 10, tope: 120, existente: true },
  { id: 'salzburgo', nombre: 'Salzburgo', lng: 13.0450, lat: 47.8000, km: 6,   minSl: 6,  tope: 50,  existente: false },
];
