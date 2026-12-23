// Paseos a pie de Windsor (v58.41). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-windsor-eton-puente-castillo',
    nombre: 'De Eton al Castillo de Windsor por el puente',
    wiki: 'Windsor Castle',
    anclas: ['osm:w130451080@0', 'osm:w30629296@0.643', 'osm:w25670263@1', 'osm:w5063316@0.42'],
    desde: 'Calle principal de Eton', hasta: 'Castillo de Windsor',
    desc: 'Entre Eton y el Castillo de Windsor, por la calle principal de Eton, el puente peatonal sobre el Támesis y Thames Street, al pie de las murallas del castillo.',
    tip: 'El Castillo de Windsor es el castillo habitado más grande y más antiguo del mundo, y sigue siendo una residencia oficial de la realeza.',
    nombra: ['osm:w130451080@0', 'b:wd-Q8024573', 'osm:w25670263@1', 'b:wd-Q2449634'],
    hechos: [
      { dato: 'El Castillo de Windsor es el castillo habitado más grande y antiguo del mundo y sigue siendo residencia oficial de la realeza', fuente: 'wikivoyage:en:Windsor and Eton' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-windsor-guildhall-long-walk',
    nombre: 'La Long Walk: del Guildhall hacia el Copper Horse',
    wiki: 'Windsor Guildhall',
    anclas: ['osm:w44308815@0.714', 'osm:w260278803@0.521', 'osm:w23324541@0.12', 'osm:w23324541@0.9', 'osm:w23194641@0.702', 'osm:w23194641@0.424', 'osm:w23194641@0.2', 'osm:w23194641@0'],
    desde: 'Guildhall de Windsor', hasta: 'Tramo sur de la Long Walk',
    desc: 'Entre el Guildhall y el tramo sur de la Long Walk, por Park Street y la gran avenida que atraviesa el Windsor Great Park desde el castillo hacia la estatua del Copper Horse.',
    tip: 'Del Guildhall se cuenta que los concejales exigieron columnas y que Christopher Wren las dejó sin tocar el techo, para mostrar que no sostenían nada.',
    nombra: ['b:wd-Q8024616', 'osm:w260278803@0.521', 'osm:w23324541@0.12'],
    hechos: [
      { dato: 'La Long Walk va desde el Castillo de Windsor hasta la estatua del Copper Horse, dentro del Windsor Great Park', fuente: 'wikivoyage:en:Windsor and Eton' },
      { dato: 'El Guildhall, construido por Christopher Wren, es famoso por las columnas que exigieron los concejales aunque Wren sostenía que eran innecesarias, y que dejan un hueco con el techo', fuente: 'wikivoyage:en:Windsor and Eton' },
    ],
    refs: ['Wikivoyage'],
  },
];
