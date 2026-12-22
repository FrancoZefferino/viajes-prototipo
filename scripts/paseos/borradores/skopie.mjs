// Paseos a pie de Skopie (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-skopie-plaza-macedonia-puente-piedra-bazar',
    nombre: 'Skopie: de la plaza Macedonia al viejo bazar por el Puente de Piedra',
    wiki: 'Stone Bridge (Skopje)',
    anclas: ['b:wd-Q3078453', 'b:wd-Q1780883', 'b:wd-Q7533907', 'b:wd-Q1283985', 'osm:w174767505@0.5', 'osm:w30086750@0.5', 'osm:w664363931@0.5', 'b:wd-Q1267418'],
    desde: 'Porta Macedonia', hasta: 'Mezquita de Mustafa Pasha',
    desc: 'De la Porta Macedonia y la plaza central, cruzando el Vardar por el Puente de Piedra hasta la plaza Skanderbeg, el hamam de Daut Pasha y la mezquita de Mustafa Pasha, al pie de la fortaleza.',
    tip: 'El Puente de Piedra, uno de los símbolos de la ciudad, une el barrio viejo con el centro moderno sobre el río Vardar.',
    nombra: ['b:wd-Q3078453', 'b:wd-Q3070972', 'b:wd-Q1780883', 'b:wd-Q7533907', 'b:wd-Q1283985', 'b:wd-Q1267418', 'b:wd-Q1262367'],
    hechos: [
      { dato: 'El Puente de Piedra es uno de los símbolos de Skopie y une la ciudad vieja con Centar, sobre el Vardar', fuente: 'wikivoyage:en:Skopje' },
      { dato: 'La mezquita de Mustafa Pasha es del siglo XV y los dos baños turcos en buen estado hoy son museos', fuente: 'wikivoyage:en:Skopje' },
    ],
    refs: ['Wikivoyage'],
  },
];
