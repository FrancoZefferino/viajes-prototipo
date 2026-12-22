// Paseos a pie de Santorini (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-santorini-fira-imerovigli',
    nombre: 'De Fira a Imerovigli por el borde de la caldera',
    wiki: 'Santorini caldera',
    anclas: ['osm:w50823315@0.411', 'osm:w24409066@0.516', 'osm:w183761296@0.535', 'osm:w42276551@0.302'],
    desde: 'Catedral de la Candelaria', hasta: 'Imerovigli',
    desc: 'Entre la catedral de Fira e Imerovigli, por el sendero que sigue la cresta de la caldera: las Tres Campanas, Firostefani y las vistas sobre el volcán.',
    tip: 'El sendero de Fira a Oia sigue la cresta del cráter, con vistas de la caldera a lo largo del camino; este tramo llega hasta Imerovigli.',
    nombra: ['b:wd-Q27964450', 'b:wd-Q55635801', 'osm:w42276551@0.302'],
    hechos: [
      { dato: 'El sendero de Fira a Oia sigue la cresta del cráter y ofrece vistas espectaculares de la caldera', fuente: 'wikivoyage:en:Santorini' },
      { dato: 'Quienes hacen el sendero costero de Fira a Oia pasan por las Tres Campanas', fuente: 'wikivoyage:en:Fira' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-santorini-oia-castillo',
    nombre: 'Oia: por el pueblo blanco hasta el castillo',
    wiki: 'Oia, Greece',
    anclas: ['osm:w48884851@0.6', 'osm:w226856545@0.704', 'osm:w1052240953@0.654'],
    desde: 'Entrada de Oia', hasta: 'Castillo de Oia',
    desc: 'Entre la entrada de Oia y su castillo: las callecitas blancas del pueblo, la iglesia de la Anástasis y, al final, el castillo sobre el borde de la caldera.',
    tip: 'Las paredes blancas de Oia se hunden en la roca volcánica, y sus cúpulas azules se levantan por encima de la bahía de Ammoudi.',
    nombra: ['b:wd-Q115222098', 'b:wd-osmn9979217870'],
    hechos: [
      { dato: 'Oia tiene paredes encaladas hundidas en la roca volcánica y cúpulas azules sobre la bahía de Ammoudi', fuente: 'wikivoyage:en:Santorini' },
    ],
    refs: ['Wikivoyage'],
  },
];
