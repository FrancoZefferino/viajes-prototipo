// Paseos a pie de Zakopane (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-zakopane-krupowki-koscieliska-cementerio',
    nombre: 'De la calle Krupówki al viejo cementerio',
    wiki: 'Tatra Museum',
    anclas: ['osm:w217430861@0.701', 'osm:w217430732@0.298', 'osm:w557261715@0.641', 'osm:w557261715@0.029'],
    desde: 'Calle Krupówki', hasta: 'Cementerio Pęksowy Brzyzek',
    desc: 'Entre la peatonal Krupówki y el cementerio de Pęksowy Brzyzek: el museo de los Tatras y la calle Kościeliska, donde está la vieja iglesia, a un paso del cementerio.',
    tip: 'El cementerio de Pęksowy Brzyzek, de la década de 1850, es el más antiguo de Zakopane; muchas de sus lápidas son obras de arte de madera y piedra.',
    nombra: ['osm:w217430861@0.701', 'b:wd-Q6619380', 'osm:w557261715@0.641', 'b:wd-Q11745183', 'b:wd-osmw174899239'],
    hechos: [
      { dato: 'El cementerio de los Distinguidos de Pęksowy Brzyzek, de la década de 1850, es el más antiguo; muchas de sus lápidas son obras de arte de madera y piedra', fuente: 'wikivoyage:en:Zakopane' },
    ],
    refs: ['Wikivoyage'],
  },
];
