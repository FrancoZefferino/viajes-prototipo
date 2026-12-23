// Paseos a pie de Belgrado (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-belgrado-republica-knez-mihailova-kalemegdan',
    nombre: 'De la plaza de la República a Kalemegdan',
    wiki: 'Belgrade Fortress',
    anclas: ['osm:w720375806@0.6', 'osm:w720375801@0.5', 'osm:w1532071642@0.5', 'osm:w1453077457@0.469', 'b:wd-Q1287997'],
    desde: 'Plaza de la República', hasta: 'Monumento al Vencedor',
    desc: 'Entre la plaza de la República y el monumento al Vencedor: la peatonal Knez Mihailova, la más importante del centro, el parque Kalemegdan y la fortaleza.',
    tip: 'El centro de Belgrado está sobre una altura que mira a la unión de los ríos Sava y Danubio: asomate desde la fortaleza.',
    nombra: ['b:wd-Q2633804', 'b:wd-Q1420986', 'b:wd-Q599868', 'b:wd-Q1409017', 'b:wd-Q1287997'],
    hechos: [
      { dato: 'El núcleo de Belgrado está sobre una altura que domina la confluencia del Sava y el Danubio', fuente: 'wikivoyage:en:Belgrade' },
      { dato: 'La Knez Mihailova es la principal calle peatonal de Belgrado, con elegantes edificios del siglo XIX, y va desde Kalemegdan hasta la plaza de la República', fuente: 'wikivoyage:en:Belgrade' },
    ],
    refs: ['Wikivoyage'],
  },
];
