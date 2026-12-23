// Paseos a pie de Mostar (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-mostar-kriva-cuprija-puente-viejo-sinagoga',
    nombre: 'Por el puente Viejo hasta la sinagoga de Mostar',
    wiki: 'Stari Most',
    anclas: ['osm:w64388551@0.962', 'osm:w33924615@0.586', 'osm:w35418298@0.487', 'osm:w33924614@0.372', 'osm:w33924606@0.314', 'osm:w35418284@0.696'],
    desde: 'Kriva Ćuprija', hasta: 'Sinagoga de Mostar',
    desc: 'Entre la Kriva Ćuprija y la sinagoga: el puente Viejo sobre el Neretva, la calle Kujundžiluk y las mezquitas de Koski Mehmed-pasha y de Karađoz-beg.',
    tip: 'El puente Viejo original, de 1566, fue destruido en 1993 y reconstruido en 2004.',
    nombra: ['b:wd-Q1670506', 'b:wd-Q188528', 'osm:w35418298@0.487', 'b:wd-Q19951166', 'b:wd-Q1729060', 'b:wd-Q97703819'],
    hechos: [
      { dato: 'El puente Viejo original lo construyeron los turcos en 1566, fue destruido en 1993 y reconstruido en 2004', fuente: 'wikivoyage:en:Mostar' },
    ],
    refs: ['Wikivoyage'],
  },
];
