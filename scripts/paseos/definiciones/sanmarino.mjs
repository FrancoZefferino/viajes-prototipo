// Paseos a pie de San Marino (v58.44). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-sanmarino-plaza-basilica-tres-torres',
    nombre: 'De la plaza de la Libertad a las tres torres',
    wiki: 'Monte Titano',
    anclas: ['osm:w38761365@0.919', 'osm:w59305125@0', 'osm:w771157345@0.605', 'osm:w122030216@0.978', 'osm:w785247271@0.814'],
    desde: 'Plaza de la Libertad', hasta: 'Torre Montale',
    desc: 'Entre la plaza de la Libertad y la torre Montale: el Palazzo Pubblico, la basílica de San Marino y los senderos por la cresta del monte Titano entre sus tres torres.',
    tip: 'La plaza de la Libertad, flanqueada por edificios de gobierno como el Palazzo Pubblico, tiene vistas amplísimas.',
    nombra: ['b:wd-Q25053403', 'b:wd-Q1705125', 'b:wd-Q810102', 'b:wd-osmw59305144', 'b:wd-Q2592701', 'osm:w59329675'],
    hechos: [
      { dato: 'La plaza de la Libertad ofrece vistas amplias y está flanqueada por dos edificios de gobierno, uno de ellos el Palazzo Pubblico', fuente: 'wikivoyage:en:San Marino' },
      { dato: 'La basílica, neoclásica, está dedicada a San Marino, fundador y patrono, y es la iglesia principal del país', fuente: 'wikivoyage:en:San Marino' },
    ],
    refs: ['Wikivoyage'],
  },
];
