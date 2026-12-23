// Paseos a pie de Jūrmala (v58.43). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-jurmala-jomas-dzintari-playa',
    nombre: 'Por la calle Jomas hasta la playa de Jūrmala',
    wiki: 'Dzintari',
    anclas: ['osm:w38163280@1', 'osm:w38163280@0.682', 'osm:w38163280@0.177', 'osm:w879329724@0.992'],
    desde: 'Calle Jomas', hasta: 'Playa de Majori',
    desc: 'Entre la calle Jomas y la playa: la peatonal de Jūrmala, con sus tiendas, y la sala de conciertos de Dzintari, a pocos pasos de las dunas y el mar.',
    tip: 'Detrás de las dunas quedan las casas de madera típicas de Jūrmala, con galerías y tejados trabajados.',
    nombra: ['b:wd-Q4205923', 'b:wd-Q555767', 'b:wd-osmr12795420'],
    hechos: [
      { dato: 'Las casas de madera de Jūrmala, detrás de las dunas, tienen ventanas divididas, galerías y tejados característicos', fuente: 'wikivoyage:en:Jūrmala' },
      { dato: 'Jomas iela, la peatonal, tiene tiendas y boutiques orientadas al turismo', fuente: 'wikivoyage:en:Jūrmala' },
    ],
    refs: ['Wikivoyage'],
  },
];
