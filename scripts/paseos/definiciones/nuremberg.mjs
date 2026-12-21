// Paseos a pie de Núremberg (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: paseo del Kettensteg y la Sebalduskirche (solapa 41 % con el primero; con Tiergärtnertor retrocede 8 %, con Weißgerbergasse el rodeo sube a 1,67).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-nuremberg-weisser-turm-lorenz-hauptmarkt-kaiserburg',
    nombre: 'Núremberg: de la Weißer Turm al Hauptmarkt y al castillo imperial',
    wiki: 'Nuremberg Castle',
    anclas: ['b:wd-Q2557138', 'b:wd-Q707357', 'b:wd-Q1589543', 'b:wd-Q707396'],
    desde: 'Weißer Turm', hasta: 'Kaiserburg',
    desc: 'El paseo sale de la Weißer Turm, una de las torres de la antigua muralla, pasa por la Lorenzkirche, en el sur del casco antiguo, sigue hasta el Hauptmarkt, la plaza del mercado, con la Frauenkirche, y termina en la Kaiserburg, el castillo imperial.',
    tip: 'La Lorenzkirche es el centro del sur del casco antiguo; la Sebalduskirche, en cambio, es el centro del norte.',
    nombra: ['b:wd-Q2557138', 'b:wd-Q707357', 'b:wd-Q1589543', 'b:wd-Q695069', 'b:wd-Q707396', 'b:wd-Q368576'],
    hechos: [
      { dato: 'La Lorenzkirche se construyó en su mayor parte en el siglo XV y es el centro del sur del casco antiguo', fuente: 'wikivoyage:en:Nuremberg' },
      { dato: 'La parte occidental del castillo, la Kaiserburg, fue residencia temporal de los emperadores del Sacro Imperio Romano Germánico', fuente: 'wikivoyage:en:Nuremberg' },
    ],
    refs: ['Wikivoyage'],
  },
];
