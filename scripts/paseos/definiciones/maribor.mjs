// Paseos a pie de Maribor (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-maribor-castillo-catedral-plaza-lent',
    nombre: 'Del castillo de Maribor a la vid más antigua del mundo',
    wiki: 'Maribor Castle',
    anclas: ['osm:w226269991@0.782', 'osm:w688004396@0.499', 'osm:w1442542626@0.888', 'osm:w74141142@1'],
    desde: 'Castillo de Maribor', hasta: 'La vid de Lent',
    desc: 'Entre el castillo y el barrio de Lent, junto al río Drava: la plaza Slomšek con la catedral, la plaza principal con la columna de la peste y la vieja vid.',
    tip: 'La vid que trepa por la fachada de la casa de Lent tiene unos 450 años: el libro Guinness la certificó como la más antigua del mundo.',
    nombra: ['b:wd-Q9386678', 'osm:w688004396@0.499', 'b:wd-Q2617274', 'b:wd-Q12789938', 'b:wd-Q7200561', 'b:wd-osmw539479841'],
    hechos: [
      { dato: 'La vid de la casa de Lent, de unos 450 años, está certificada por Guinness como la vid más antigua del mundo; Lent es la parte más vieja de la ciudad, a orillas del Drava', fuente: 'wikivoyage:en:Maribor' },
      { dato: 'El castillo lo mandó construir el emperador Federico III en el siglo XV para fortificar la muralla', fuente: 'wikivoyage:en:Maribor' },
    ],
    refs: ['Wikivoyage'],
  },
];
