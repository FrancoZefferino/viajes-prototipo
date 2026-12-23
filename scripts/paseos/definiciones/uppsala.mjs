// Paseos a pie de Uppsala (v58.43). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-uppsala-linneo-catedral-castillo',
    nombre: 'Del jardín de Linneo al castillo por la catedral',
    wiki: 'Uppsala Cathedral',
    anclas: ['osm:w1095739673@0.393', 'osm:w45835525@0.216', 'osm:w91787867@1'],
    desde: 'Jardín de Linneo', hasta: 'Castillo de Uppsala',
    desc: 'Entre el jardín de Linneo y el castillo de Uppsala: el río Fyris, el museo regional en el viejo molino, la catedral gótica, el Gustavianum y la colina del castillo.',
    tip: 'La catedral gótica tardó siglo y medio en construirse, de 1272 a 1435; su torre norte guarda una colección con objetos de coronaciones.',
    nombra: ['b:wd-Q1515798', 'b:wd-Q7899155', 'b:wd-Q850042', 'b:wd-Q1506922', 'b:wd-Q1475894'],
    hechos: [
      { dato: 'La catedral de Uppsala, gótica, tardó siglo y medio en construirse (1272 a 1435)', fuente: 'wikivoyage:en:Uppsala' },
      { dato: 'El tesoro de la catedral, en la torre norte, incluye insignias reales usadas en las coronaciones que se hicieron allí', fuente: 'wikivoyage:en:Uppsala' },
      { dato: 'El museo del condado de Uppsala está en un edificio antiguo que fue un molino de agua', fuente: 'wikivoyage:en:Uppsala' },
    ],
    refs: ['Wikivoyage'],
  },
];
