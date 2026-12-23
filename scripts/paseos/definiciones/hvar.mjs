// Paseos a pie de Hvar (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-hvar-franciscanos-plaza-stella-maris',
    nombre: 'Del convento franciscano a Stella Maris por el puerto y la plaza',
    wiki: 'Hvar Cathedral',
    anclas: ['osm:w129017277@0.53', 'osm:w167304941@0.205', 'osm:w146357646@0.053', 'osm:w146357646@0.742', 'b:wd-Q56871937'],
    desde: 'Convento franciscano', hasta: 'Stella Maris',
    desc: 'Entre el convento franciscano y la iglesia Stella Maris: la ribera del puerto, la catedral de San Esteban y la plaza principal, una de las más grandes de Dalmacia.',
    tip: 'La catedral de San Esteban, de los siglos XVI y XVII, preside un extremo de la plaza principal, con su campanario de cuatro pisos.',
    nombra: ['b:wd-Q56884455', 'osm:w167304941@0.205', 'b:wd-Q2671064', 'osm:w146357646@0.742', 'b:wd-Q56871937'],
    hechos: [
      { dato: 'La catedral de San Esteban, de los siglos XVI y XVII, preside un extremo de la plaza principal, una de las más grandes de Dalmacia', fuente: 'wikivoyage:en:Hvar' },
      { dato: 'El campanario de la catedral tiene cuatro pisos', fuente: 'wikivoyage:en:Hvar' },
    ],
    refs: ['Wikivoyage'],
  },
];
