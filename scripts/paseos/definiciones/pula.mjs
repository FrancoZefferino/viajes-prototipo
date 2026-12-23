// Paseos a pie de Pula (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-pula-arena-arco-sergios-foro',
    nombre: 'De la Arena romana al Foro de Pula',
    wiki: 'Pula Arena',
    anclas: ['osm:w983710974@0.644', 'osm:w1522579656@0.896', 'osm:w251904201@0', 'osm:w119102937@0.427'],
    desde: 'Anfiteatro de Pula', hasta: 'Foro',
    desc: 'Entre el anfiteatro y el Foro: la Puerta Gémina, el Arco de los Sergios, la calle Sergijevaca y la antigua plaza romana, hoy centro del casco antiguo.',
    tip: 'El Foro es la plaza principal, levantada sobre el foro romano: ahí están el Templo de Augusto, del siglo I, y el ayuntamiento.',
    nombra: ['b:wd-Q474998', 'b:wd-Q12630293', 'b:wd-Q952381', 'osm:w251904201@0', 'osm:w119102937@0.427'],
    hechos: [
      { dato: 'La Arena de Pula es el sexto anfiteatro romano más grande que se conserva, y el Arco de los Sergios es un arco de triunfo del año 29 a. C.', fuente: 'wikivoyage:en:Pula' },
      { dato: 'El Foro es la plaza principal, levantada sobre el antiguo foro romano, con el ayuntamiento y el Templo de Augusto del siglo I', fuente: 'wikivoyage:en:Pula' },
    ],
    refs: ['Wikivoyage'],
  },
];
