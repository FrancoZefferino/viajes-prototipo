// Paseos a pie de Sighișoara (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-sighisoara-ciudadela-iglesia-de-la-colina',
    nombre: 'De la orilla del río a la iglesia de la colina',
    wiki: 'Sighișoara Clock Tower',
    anclas: ['osm:w341457127@0.041', 'osm:w19546136@0.697', 'osm:w19543359@0.16', 'osm:w19545147@0.143', 'osm:w972667273@0.674'],
    desde: 'Iglesia de la Santísima Trinidad', hasta: 'Iglesia de la Colina',
    desc: 'Entre la iglesia de la Santísima Trinidad y la iglesia de la colina: el puente sobre el río, la torre del Reloj, la casa de Vlad Dracul y la escalera cubierta.',
    tip: 'La escalera de los Escolares, antigua, de piedra y con techo de madera, tiene 175 escalones y lleva a la iglesia de la colina.',
    nombra: ['b:wd-Q4382309', 'b:wd-Q1557132', 'b:wd-Q25067684', 'b:wd-Q25111031', 'b:wd-Q2258547'],
    hechos: [
      { dato: 'La escalera de los Escolares es una vieja escalera de piedra con techo de madera, de 175 escalones, que sube a la iglesia de la colina', fuente: 'wikivoyage:en:Sighișoara' },
    ],
    refs: ['Wikivoyage'],
  },
];
