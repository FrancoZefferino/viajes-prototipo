// Paseos a pie de La Valeta (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-lavaleta-puerta-republica-san-elmo',
    nombre: 'La Valeta: de la puerta de la ciudad al fuerte San Elmo',
    wiki: 'Fort Saint Elmo',
    anclas: ['b:wd-Q7844323', 'b:wd-Q613619', 'b:wd-Q2044132', 'osm:w551034666@1'],
    desde: 'Fuente del Tritón', hasta: 'Fuerte San Elmo',
    desc: 'El eje de la ciudad, entre la fuente del Tritón y el fuerte San Elmo: la puerta de la ciudad, la calle República, el parlamento, la Concatedral de San Juan y la Casa Rocca Piccola.',
    tip: 'La Concatedral de San Juan es poco llamativa por fuera y riquísima por dentro: entrá si podés.',
    nombra: ['b:wd-Q7844323', 'b:wd-Q19882533', 'b:wd-Q613619', 'b:wd-Q2044132', 'b:wd-Q1438745'],
    hechos: [
      { dato: 'La Concatedral de San Juan es sobria por fuera y muy ornamentada por dentro', fuente: 'wikivoyage:en:Valletta' },
      { dato: 'La Casa Rocca Piccola es una casa de una familia noble maltesa sobre la calle República', fuente: 'wikivoyage:en:Valletta' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-lavaleta-castilla-barrakka',
    nombre: 'De la puerta de la ciudad a los jardines Barrakka',
    wiki: 'Upper Barrakka Gardens',
    anclas: ['b:wd-Q7844323', 'osm:w1338841998@0.99', 'b:wd-Q2499012', 'b:wd-Q7898477', 'b:wd-Q1297377'],
    desde: 'Fuente del Tritón', hasta: 'Jardines Barrakka inferiores',
    desc: 'Entre la fuente del Tritón y los jardines inferiores de Barrakka: el albergue de Castilla, los jardines superiores, con su vista del Gran Puerto, y las calles del lado del puerto.',
    tip: 'Desde los jardines superiores de Barrakka la vista del Gran Puerto es impresionante, sobre todo con sol.',
    nombra: ['b:wd-Q7844323', 'b:wd-Q2499012', 'b:wd-Q7898477', 'b:wd-Q1297377'],
    hechos: [
      { dato: 'Los jardines superiores de Barrakka dan una vista impresionante del Gran Puerto', fuente: 'wikivoyage:en:Valletta' },
      { dato: 'El albergue de Castilla es hoy la oficina del primer ministro', fuente: 'wikivoyage:en:Valletta' },
    ],
    refs: ['Wikivoyage'],
  },
];
