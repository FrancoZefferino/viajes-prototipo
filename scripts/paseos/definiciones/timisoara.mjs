// Paseos a pie de Timișoara (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-timisoara-catedral-ortodoxa-plaza-union',
    nombre: 'Las tres plazas: de la catedral a la plaza de la Unión',
    wiki: 'Timișoara Orthodox Cathedral',
    anclas: ['osm:w376297501@0.418', 'osm:w444125773@0.337', 'osm:w429604537@0.421', 'osm:w668574744@0.071'],
    desde: 'Catedral Metropolitana', hasta: 'Plaza de la Unión',
    desc: 'Entre la catedral ortodoxa y la plaza de la Unión, por las tres plazas del centro: la de la Victoria, la de la Libertad y la de la Unión, con su columna de la peste.',
    tip: 'En 1884 Timișoara fue una de las primeras ciudades de Europa en tener alumbrado público eléctrico.',
    nombra: ['b:wd-Q1261597', 'b:wd-Q2073128', 'b:wd-Q1062101'],
    hechos: [
      { dato: 'En 1884 Timișoara fue una de las primeras ciudades de Europa con alumbrado público eléctrico', fuente: 'wikivoyage:en:Timișoara' },
    ],
    refs: ['Wikivoyage'],
  },
];
