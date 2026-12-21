// Paseos a pie de Bamberg (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-bamberg-altes-rathaus-dom-michelsberg',
    nombre: 'Bamberg: del Altes Rathaus al Dom y a la abadía de Michelsberg',
    wiki: 'Bamberg Cathedral',
    anclas: ['b:wd-Q439335', 'b:wd-Q5924', 'osm:w67027055@0.067'],
    desde: 'Altes Rathaus', hasta: 'Abadía de Michelsberg',
    desc: 'El paseo sale del Altes Rathaus, el antiguo ayuntamiento levantado en medio del río Regnitz, sigue hacia la colina de la catedral, con el Dom, la Alte Hofhaltung y la Neue Residenz, y termina en la abadía de Michelsberg.',
    tip: 'El Altes Rathaus está sobre el río, así que conviene mirarlo también desde los puentes vecinos.',
    nombra: ['b:wd-Q439335', 'b:wd-Q5924', 'wd:Q435629', 'b:wd-Q430550', 'b:wd-Q555168'],
    hechos: [
      { dato: 'El Altes Rathaus está construido en medio de un puente sobre el río Regnitz', fuente: 'wikivoyage:en:Bamberg' },
      { dato: 'La catedral guarda la escultura del Jinete de Bamberg, y nadie sabe con certeza quién es el joven jinete real', fuente: 'wikivoyage:en:Bamberg' },
    ],
    refs: ['Wikivoyage'],
  },
];
