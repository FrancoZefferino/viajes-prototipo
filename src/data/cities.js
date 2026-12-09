// =====================================================================
// Ciudades. París, Roma y Londres tienen datos cargados; las demás aparecen
// como "próximamente". Para sumar una ciudad: cargar sus lugares, caminatas y
// excursiones (como en roma.js) y registrarla en data/index.js, poner ready: true,
// y completar viewbox/cc (para buscar el hotel por dirección).
// =====================================================================
export const CITIES = [
  { id: 'paris',     name: 'París',     country: 'Francia',      ready: true,  center: [2.3364, 48.8606], zoom: 12.4, blurb: 'Torre Eiffel, Louvre, Montmartre y más', cur: '€', wikiWord: 'Paris', cc: 'fr', viewbox: '2.15,48.95,2.55,48.75' },
  { id: 'roma',      name: 'Roma',      country: 'Italia',       ready: true,  center: [12.4964, 41.9028], zoom: 12.6, blurb: 'Coliseo, Vaticano, Trevi y el centro histórico', cur: '€', wikiWord: 'Rome', cc: 'it', viewbox: '12.35,42.00,12.65,41.80' },
  { id: 'londres',   name: 'Londres',   country: 'Reino Unido',  ready: true,  center: [-0.1276, 51.5072], zoom: 12.2, blurb: 'Big Ben, Tower Bridge, museos gratuitos y parques', cur: '£', wikiWord: 'London', cc: 'gb', viewbox: '-0.30,51.62,0.10,51.40' },
  { id: 'madrid',    name: 'Madrid',    country: 'España',       ready: false, center: [-3.7038, 40.4168], zoom: 12.4 },
  { id: 'barcelona', name: 'Barcelona', country: 'España',       ready: false, center: [2.1734, 41.3851], zoom: 12.4 },
  { id: 'munich',    name: 'Múnich',    country: 'Alemania',     ready: false, center: [11.5820, 48.1351], zoom: 12.4 },
  { id: 'berlin',    name: 'Berlín',    country: 'Alemania',     ready: false, center: [13.4050, 52.5200], zoom: 12 },
  { id: 'venecia',   name: 'Venecia',   country: 'Italia',       ready: false, center: [12.3155, 45.4408], zoom: 13 },
  { id: 'amsterdam', name: 'Ámsterdam', country: 'Países Bajos', ready: false, center: [4.9041, 52.3676], zoom: 12.6 },
  { id: 'lisboa',    name: 'Lisboa',    country: 'Portugal',     ready: false, center: [-9.1393, 38.7223], zoom: 12.4 },
  { id: 'praga',     name: 'Praga',     country: 'Chequia',      ready: false, center: [14.4378, 50.0755], zoom: 12.6 },
  { id: 'viena',     name: 'Viena',     country: 'Austria',      ready: false, center: [16.3738, 48.2082], zoom: 12.4 },
];
export const getCity = id => CITIES.find(c => c.id === id) || CITIES[0];
