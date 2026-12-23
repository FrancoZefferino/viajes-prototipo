// Paseos a pie de Bled (v58.45). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-bled-orilla-castillo-mlino',
    nombre: 'Por la orilla del lago hasta Mlino',
    wiki: 'Lake Bled',
    anclas: ['osm:w1308596010@1', 'osm:w1126109323@0.5', 'osm:w1288644231@0.5', 'osm:w1314410015@0.5', 'osm:w1288644228@1'],
    desde: 'Orilla del castillo', hasta: 'Mlino',
    desc: 'Entre la orilla al pie del castillo de Bled y Mlino: un tramo de la orilla del lago por senderos y paseos junto al agua, con vistas a la isla del medio.',
    tip: 'El lago Bled se formó cuando se retiró el glaciar de Bohinj, al final de la última glaciación.',
    nombra: ['b:wd-Q2049047'],
    hechos: [
      { dato: 'El lago Bled se formó al retirarse el glaciar de Bohinj al final de la última glaciación', fuente: 'wikivoyage:en:Bled' },
    ],
    refs: ['Wikivoyage'],
  },
];
