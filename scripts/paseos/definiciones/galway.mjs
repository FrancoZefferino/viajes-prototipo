// Paseos a pie de Galway (v58.44). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-galway-eyre-arco-espanol-claddagh',
    nombre: 'De la plaza Eyre al Claddagh por el centro',
    wiki: 'Spanish Arch',
    anclas: ['osm:w25192079@0.611', 'osm:w25039789@0.101', 'osm:w25039799@0.13', 'osm:w34514638@0.521', 'osm:w25039797@0.049', 'osm:w36813331@0.92', 'osm:w34571988@0.62', 'osm:w23456155@0.362'],
    desde: 'Plaza Eyre', hasta: 'Claddagh Quay',
    desc: 'Entre la plaza Eyre y el Claddagh, al otro lado del río Corrib: las peatonales del centro, el castillo de Lynch, la colegiata de San Nicolás y el Arco Español.',
    tip: 'El Arco Español es uno de los pocos restos de las murallas medievales, que en 1584 se prolongaron para proteger los muelles.',
    nombra: ['b:wd-Q32398', 'b:wd-osmw1361673399', 'b:wd-Q1291423', 'b:wd-osmw36783334', 'osm:w23456155@0.362'],
    hechos: [
      { dato: 'La Galway medieval tenía murallas, que en 1584 se ampliaron para proteger los muelles; el Arco Español es un resto de esa extensión', fuente: 'wikivoyage:es:Galway' },
    ],
    refs: ['Wikivoyage'],
  },
];
