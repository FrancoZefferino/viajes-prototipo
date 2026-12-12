// =====================================================================
// Ciudades. Las que tienen ready: true tienen datos cargados; las demás aparecen
// como "próximamente". Para sumar una ciudad: cargar sus lugares, caminatas y
// excursiones (como en roma.js) y registrarla en data/index.js, poner ready: true,
// y completar viewbox/cc (para buscar el hotel por dirección).
// transit (opcional): cómo es el transporte de la ciudad { base: minutos fijos, speed: km/h, label, water: entre islas siempre en barco }. walkFactor: subidas (1.25 = 25 % más lento a pie).
// =====================================================================
export const CITIES = [
  { id: 'paris',     name: 'París',     country: 'Francia',      ready: true,  center: [2.3364, 48.8606], zoom: 12.4, blurb: 'Torre Eiffel, Louvre, Montmartre y más', cur: '€', wikiWord: 'Paris', cc: 'fr', viewbox: '2.15,48.95,2.55,48.75' },
  { id: 'roma',      name: 'Roma',      country: 'Italia',       ready: true,  center: [12.4964, 41.9028], zoom: 12.6, blurb: 'Coliseo, Vaticano, Trevi y el centro histórico', cur: '€', wikiWord: 'Rome', cc: 'it', viewbox: '12.35,42.00,12.65,41.80' },
  { id: 'londres',   name: 'Londres',   country: 'Reino Unido',  ready: true,  center: [-0.1276, 51.5072], zoom: 12.2, blurb: 'Big Ben, Tower Bridge, museos gratuitos y parques', cur: '£', fx: 0.85, wikiWord: 'London', cc: 'gb', viewbox: '-0.30,51.62,0.10,51.40' },
  { id: 'madrid',    name: 'Madrid',    country: 'España',       ready: true,  center: [-3.7038, 40.4168], zoom: 12.6, blurb: 'Prado, Palacio Real, Retiro y tapas', cur: '€', wikiWord: 'Madrid', cc: 'es', viewbox: '-3.85,40.52,-3.58,40.33' },
  { id: 'barcelona', name: 'Barcelona', country: 'España',       ready: true,  center: [2.1734, 41.3851], zoom: 12.6, blurb: 'Gaudí, el Barrio Gótico y el mar', cur: '€', wikiWord: 'Barcelona', cc: 'es', viewbox: '2.05,41.47,2.25,41.32' },
  { id: 'munich',    name: 'Múnich',    country: 'Alemania',     ready: true,  center: [11.5755, 48.1374], zoom: 12.8, blurb: 'Marienplatz, cervecerías y el Jardín Inglés', cur: '€', wikiWord: 'Munich', cc: 'de', viewbox: '11.40,48.25,11.75,48.06' },
  { id: 'berlin',    name: 'Berlín',    country: 'Alemania',     ready: true,  center: [13.3950, 52.5150], zoom: 12.2, blurb: 'Brandeburgo, el Muro y la Isla de los Museos', cur: '€', wikiWord: 'Berlin', cc: 'de', viewbox: '13.20,52.60,13.60,52.42' },
  { id: 'venecia',   name: 'Venecia',   country: 'Italia',       ready: true,  center: [12.3650, 45.4540], zoom: 12.4, blurb: 'San Marcos, canales y las islas de la laguna', cur: '€', wikiWord: 'Venice', cc: 'it', viewbox: '12.28,45.51,12.44,45.39', transit: { base: 12, speed: 13, label: 'vaporetto', water: true } },
  { id: 'milan',     name: 'Milán',     country: 'Italia',       ready: true,  center: [9.1900, 45.4642], zoom: 12.8, blurb: 'El Duomo, La Scala, Brera y el Castillo Sforzesco', cur: '€', wikiWord: 'Milan', cc: 'it', viewbox: '9.05,45.55,9.30,45.39' },
  { id: 'niza',      name: 'Niza',      country: 'Francia',      ready: true,  center: [7.2620, 43.6960], zoom: 13.2, blurb: 'El Paseo de los Ingleses, el casco antiguo y la Colina del Castillo', cur: '€', wikiWord: 'Nice', cc: 'fr', viewbox: '7.20,43.74,7.33,43.65' },
  { id: 'salzburgo', name: 'Salzburgo', country: 'Austria',      ready: true,  center: [13.0440, 47.8000], zoom: 13.2, blurb: 'La fortaleza, la casa de Mozart y el casco antiguo', cur: '€', wikiWord: 'Salzburg', cc: 'at', viewbox: '12.98,47.84,13.12,47.76' },
  { id: 'amsterdam', name: 'Ámsterdam', country: 'Países Bajos', ready: false, center: [4.9041, 52.3676], zoom: 12.6 },
  { id: 'lisboa',    name: 'Lisboa',    country: 'Portugal',     ready: true,  center: [-9.1393, 38.7123], zoom: 12.8, blurb: 'Alfama, Belém, miradores y tranvías', cur: '€', wikiWord: 'Lisbon', cc: 'pt', viewbox: '-9.25,38.80,-9.08,38.68', walkFactor: 1.25, transit: { label: 'metro, tranvía u ómnibus' } },
  { id: 'praga',     name: 'Praga',     country: 'Chequia',      ready: true,  center: [14.4180, 50.0870], zoom: 13, blurb: 'El castillo, el Puente de Carlos y la Ciudad Vieja', cur: 'Kč', fx: 25, wikiWord: 'Prague', cc: 'cz', viewbox: '14.30,50.13,14.52,50.03' },
  { id: 'viena',     name: 'Viena',     country: 'Austria',      ready: true,  center: [16.3700, 48.2060], zoom: 12.8, blurb: 'Schönbrunn, Klimt, cafés y la Ringstrasse', cur: '€', wikiWord: 'Vienna', cc: 'at', viewbox: '16.20,48.30,16.48,48.15' },
];
export const getCity = id => CITIES.find(c => c.id === id) || CITIES[0];
