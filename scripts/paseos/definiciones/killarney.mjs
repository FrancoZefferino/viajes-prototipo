// Paseos a pie de Killarney (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-killarney-abadia-muckross-casa-muckross',
    nombre: 'De la abadía a la casa de Muckross',
    wiki: 'Muckross House',
    anclas: ['osm:w1383878866@0.882', 'osm:w26526880@1', 'osm:w39677502@1'],
    desde: 'Abadía de Muckross', hasta: 'Muckross House',
    desc: 'Entre la abadía de Muckross y Muckross House: los senderos del parque nacional de Killarney, entre las ruinas de la abadía y la gran casa con sus jardines.',
    tip: 'La finca de Muckross se donó a la nación en 1932 para que fuera el primer parque nacional de Irlanda.',
    nombra: ['b:wd-Q1758442', 'b:wd-Q1685141'],
    hechos: [
      { dato: 'La finca de Muckross se donó a la nación en 1932 para que fuera el primer parque nacional de Irlanda', fuente: 'wikivoyage:en:Killarney' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-killarney-catedral-castillo-ross',
    nombre: 'De la catedral al castillo de Ross por el parque',
    wiki: 'Ross Castle',
    anclas: ['osm:w113311735@0.747', 'osm:w432172576@1', 'osm:w1082594417@0.67', 'osm:w1299303507@0.265'],
    desde: 'Catedral de Santa María', hasta: 'Castillo de Ross',
    desc: 'Entre la catedral y el castillo de Ross, por los caminos del parque nacional de Killarney junto al Lough Leane, el mayor de los lagos de Killarney.',
    tip: 'La catedral, neogótica, se terminó en 1855; muy cerca, al oeste, hay una de las entradas al parque nacional.',
    nombra: ['b:wd-Q1897809', 'b:wd-Q1855987'],
    hechos: [
      { dato: 'La catedral católica de Santa María es neogótica y se terminó en 1855', fuente: 'wikivoyage:en:Killarney' },
      { dato: 'El parque nacional de Killarney bordea el Lough Leane y tiene entradas junto a la catedral', fuente: 'wikivoyage:en:Killarney' },
      { dato: 'Lough Leane es el mayor de los lagos de Killarney', fuente: 'wikivoyage:en:Killarney' },
    ],
    refs: ['Wikivoyage'],
  },
];
