// Paseos a pie de Hallstatt (v58.21). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidato que quedó afuera: el valle de Echern (Malerweg hasta el Simonydenkmal). Es una caminata de montaña de ida y vuelta y lo bajado
// (nombres de caminos y un monumento, sin una descripción en Wikivoyage) no alcanza para contarla sin inventar.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-hallstatt-orilla-del-lago',
    nombre: 'Hallstatt junto al lago: de Lahn al mirador de la postal',
    wiki: 'Hallstatt',
    anclas: ['osm:w514738038@0.135', 'osm:w128792120@0.5', 'osm:w27662321@0.915', 'osm:w102017547@0.736'],
    desde: 'Lahn (monumento a Francisco José I)', hasta: 'Mirador de la postal (Gosaumühlstraße)',
    desc: 'El pueblo de punta a punta por la calle del lago: sale de Lahn, donde paran los buses y está el monumento a Francisco José I, sigue por la Seestraße, pasa frente al Museo de Hallstatt y llega a la Plaza del Mercado, con su columna de la Trinidad; después bordea la iglesia evangélica y sale al mirador de la foto de postal.',
    tip: 'El centro es solo para peatones y buses. En el mirador entran en una sola foto el pueblo, el lago y las montañas; para uno más tranquilo, al sur de Lahn hay una isla con puente de madera desde la que se ven las montañas.',
    nombra: ['b:wd-osmn8754248059', 'b:wd-Q16334458', 'b:wd-osmn1493026407', 'b:wd-Q19796924', 'osm:n4844412062'],
    hechos: [
      { dato: 'El centro de Hallstatt es solo para peatones y buses, y se cruza a pie de una punta a la otra; los buses paran en Lahn', fuente: 'wikivoyage:en:Hallstatt' },
      { dato: 'El mirador de Hallstatt, a orillas del lago, permite sacar la foto de postal con el pueblo, el lago y las montañas', fuente: 'wikivoyage:en:Hallstatt' },
      { dato: 'Al sur hay un mirador en una isla a la que se llega por un puente de madera: suele estar tranquilo y es bueno para ver las montañas', fuente: 'wikivoyage:en:Hallstatt' },
      { dato: 'Hay un mirador sobre la Gosaumühlstraße (tourism=viewpoint)', fuente: 'osm:n4844412062' },
      { dato: 'La Seestraße es una calle de convivencia junto al lago (highway=living_street)', fuente: 'osm:w128792120' },
      { dato: 'El monumento a Francisco José I está en Lahn (historic=memorial)', fuente: 'osm:n8754248059' },
    ],
    refs: ['Wikivoyage'],
  },
];
