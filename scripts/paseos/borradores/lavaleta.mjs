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
    desc: 'El eje de la ciudad: desde la fuente del Tritón, por la puerta de la ciudad y la calle República, pasando el parlamento, la Concatedral de San Juan y la Casa Rocca Piccola, hasta el fuerte San Elmo.',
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
    desc: 'Desde la fuente del Tritón por el albergue de Castilla a los jardines superiores de Barrakka, con su vista del Gran Puerto, y siguiendo por las calles del lado del puerto hasta los jardines inferiores.',
    tip: 'Desde los jardines superiores de Barrakka la vista del Gran Puerto es impresionante, sobre todo con sol.',
    nombra: ['b:wd-Q7844323', 'b:wd-Q2499012', 'b:wd-Q7898477', 'b:wd-Q1297377'],
    hechos: [
      { dato: 'Los jardines superiores de Barrakka dan una vista impresionante del Gran Puerto', fuente: 'wikivoyage:en:Valletta' },
      { dato: 'El albergue de Castilla es hoy la oficina del primer ministro', fuente: 'wikivoyage:en:Valletta' },
    ],
    refs: ['Wikivoyage'],
  },
];
