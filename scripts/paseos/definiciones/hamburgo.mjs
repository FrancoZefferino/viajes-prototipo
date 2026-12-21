// Paseos a pie de Hamburgo (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-hamburgo-rathaus-chilehaus-elbphilharmonie',
    nombre: 'Hamburgo: del Rathaus a la Speicherstadt y la Elbphilharmonie',
    wiki: 'Speicherstadt',
    anclas: ['b:wd-Q3987', 'b:wd-Q542783', 'b:wd-Q661881', 'b:wd-Q673223'],
    desde: 'Rathaus de Hamburgo', hasta: 'Elbphilharmonie',
    desc: 'El paseo sale del Rathaus, el ayuntamiento, pasa por el Chilehaus, un edificio de oficinas de ladrillo, atraviesa la Speicherstadt, el barrio de antiguos depósitos junto a los canales, y termina en la Elbphilharmonie, sobre el puerto.',
    tip: 'La Elbphilharmonie tiene una plaza desde la que se mira todo el puerto de Hamburgo.',
    nombra: ['b:wd-Q3987', 'b:wd-Q542783', 'b:wd-Q661881', 'b:wd-Q673223'],
    hechos: [
      { dato: 'En el centro de la ciudad está la mayor parte de los canales y puentes de Hamburgo, y la Speicherstadt es una de sus imágenes más conocidas', fuente: 'wikivoyage:en:Hamburg' },
      { dato: 'Desde la plaza de la Elbphilharmonie se ve el puerto de Hamburgo, y la línea de ferry 72 la une con los Landungsbrücken', fuente: 'wikivoyage:en:Hamburg' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-hamburgo-landungsbruecken-reeperbahn-beatles',
    nombre: 'Hamburgo: de los Landungsbrücken a la Reeperbahn y la Beatles-Platz',
    wiki: 'Reeperbahn',
    anclas: ['b:wd-Q479965', 'b:wd-Q1773801', 'b:wd-Q813228'],
    desde: 'Rickmer Rickmers', hasta: 'Beatles-Platz',
    desc: 'El paseo sale del Rickmer Rickmers, un velero museo amarrado en los Landungsbrücken, sigue hacia St. Pauli, pasa por el Panoptikum, sobre la Reeperbahn, y termina en la Beatles-Platz, un homenaje a los Beatles.',
    tip: 'La Reeperbahn es el centro de la vida nocturna de Hamburgo; conviene cuidar los objetos de valor porque hay carteristas.',
    nombra: ['b:wd-Q479965', 'b:wd-Q1773801', 'b:wd-Q813228'],
    hechos: [
      { dato: 'St. Pauli, con la Reeperbahn como calle principal, es el centro de la vida nocturna de Hamburgo y alberga uno de los barrios rojos más conocidos del mundo', fuente: 'wikivoyage:en:Hamburg' },
      { dato: 'El nombre Reeperbahn viene del lugar donde se fabricaban cuerdas, una cordelería, en el espacio abierto de St. Pauli', fuente: 'wikivoyage:en:Hamburg' },
    ],
    refs: ['Wikivoyage'],
  },
];
