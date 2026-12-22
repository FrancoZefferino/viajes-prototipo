// Paseos a pie de Rovaniemi (v58.43). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-rovaniemi-iglesia-lordi-arktikum',
    nombre: 'De la iglesia de Rovaniemi al Arktikum',
    wiki: 'Arktikum',
    anclas: ['osm:w475519150@0.013', 'osm:w499367896@0.765', 'osm:w25895733@0.036', 'osm:w4597545@0'],
    desde: 'Iglesia de Rovaniemi', hasta: 'Arktikum',
    desc: 'Entre la iglesia luterana de Rovaniemi y el Arktikum: el ayuntamiento, la plaza Lordi, dedicada a la banda de rock, y el museo del Ártico junto al río.',
    tip: 'La iglesia, de 1950, es conocida por el gran fresco «La fuente de la vida» de Lennart Segerstråle, con paisajes de Laponia.',
    nombra: ['b:wd-Q16658217', 'b:wd-Q19407034', 'b:wd-Q906837', 'b:wd-Q673871'],
    hechos: [
      { dato: 'La iglesia luterana, construida en 1950, es conocida por su gran fresco del profesor Lennart Segerstråle, que usa elementos de Laponia', fuente: 'wikivoyage:en:Rovaniemi' },
      { dato: 'Arktikum trata sobre la vida en las regiones árticas, la cultura sami y la historia de la Laponia finlandesa y de Rovaniemi', fuente: 'wikivoyage:en:Rovaniemi' },
    ],
    refs: ['Wikivoyage'],
  },
];
