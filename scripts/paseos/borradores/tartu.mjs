// Paseos a pie de Tartu (v58.43). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-tartu-puente-ayuntamiento-universidad-toome',
    nombre: 'Del río Emajõgi a la colina de Toome',
    wiki: 'Tartu Town Hall',
    anclas: ['osm:w29420433@0', 'osm:w117181639@0.747', 'osm:w29981398@0.91', 'osm:w299438852@0.449', 'osm:w134567982@0.579', 'osm:w29981348@0'],
    desde: 'Puente Kaarsild', hasta: 'Ruinas de la catedral',
    desc: 'Entre el puente Kaarsild y las ruinas de la catedral: la plaza del ayuntamiento, San Juan, la universidad y la colina de Toome con el puente de los Ángeles.',
    tip: 'Delante del ayuntamiento está la fuente de los estudiantes que se besan, uno de los símbolos de Tartu.',
    nombra: ['b:wd-Q12365937', 'b:wd-Q2394712', 'b:wd-Q1698949', 'b:wd-Q11896548', 'b:wd-Q12364556', 'b:wd-Q166667'],
    hechos: [
      { dato: 'Delante del ayuntamiento de Tartu está la fuente de los estudiantes que se besan, un símbolo de la ciudad', fuente: 'wikivoyage:en:Tartu' },
      { dato: 'La iglesia de San Juan, de ladrillo rojo y del siglo XIV, es famosa por sus miles de figuras de terracota medievales', fuente: 'wikivoyage:en:Tartu' },
    ],
    refs: ['Wikivoyage'],
  },
];
