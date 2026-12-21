// Paseos a pie de Baden-Baden (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-badenbaden-trinkhalle-lichtentaler-allee',
    nombre: 'Baden-Baden: de la Trinkhalle por la Lichtentaler Allee',
    wiki: 'Lichtentaler Allee',
    anclas: ['b:wd-osmw1391891551', 'osm:w7942741@0.851', 'osm:w7942740@0.229'],
    desde: 'Trinkhalle', hasta: 'Alameda, cerca de la Gönneranlage',
    desc: 'El paseo une la Trinkhalle, en el Kurgarten, con la Lichtentaler Allee, el parque histórico junto al río Oos, y pasa por el Museum Frieder Burda.',
    tip: 'El Museum Frieder Burda, en plena Lichtentaler Allee, muestra expresionismo alemán y obras de Gerhard Richter.',
    nombra: ['b:wd-osmw1391891551', 'b:wd-Q1479961'],
    hechos: [
      { dato: 'La Lichtentaler Allee es un parque histórico de Baden-Baden', fuente: 'wikivoyage:en:Baden-Baden' },
      { dato: 'El Museum Frieder Burda reúne una colección de expresionismo alemán y obras maestras de Gerhard Richter', fuente: 'wikivoyage:en:Baden-Baden' },
    ],
    refs: ['Wikivoyage'],
  },
];
