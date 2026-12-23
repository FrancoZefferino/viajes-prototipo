// Paseos a pie de Odense (v58.42). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-odense-casa-andersen-catedral-infancia',
    nombre: 'Tras los pasos de Andersen: de la casa natal a la de su infancia',
    wiki: 'Hans Christian Andersen Museum',
    anclas: ['osm:w31909724@0.12', 'osm:w553052625@0.375', 'osm:w1190380503@0.967', 'osm:w1122104065@0.73'],
    desde: 'Casa de Andersen', hasta: 'Casa de la infancia',
    desc: 'Entre la casa natal de Andersen y la casa de su infancia: las callecitas antiguas de Overgade, el museo Møntergården y la catedral, no lejos del jardín de los cuentos.',
    tip: 'En la cripta de la catedral gótica de San Canuto descansan el rey Canuto el Santo, muerto como mártir en 1086, y su hermano.',
    nombra: ['b:wd-Q490485', 'b:wd-Q12304739', 'b:wd-Q492584', 'b:wd-osmr8779501', 'b:wd-Q1522203'],
    hechos: [
      { dato: 'En la cripta de la catedral gótica de San Canuto están las tumbas de Canuto el Santo, que murió como mártir en 1086, y de su hermano', fuente: 'wikivoyage:en:Odense' },
      { dato: 'La casita amarilla donde se supone que nació Andersen es un símbolo de Odense y quizá la casa más fotografiada de la ciudad', fuente: 'wikivoyage:en:Odense' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-odense-kongens-have-teatro-brandts',
    nombre: 'De los jardines del rey al centro de arte Brandts',
    wiki: 'King\'s Garden (Odense)',
    anclas: ['osm:w144913939@0.652', 'osm:w54475954@0.452', 'osm:w1283761785@0.572', 'osm:w289290601@0.471'],
    desde: 'Kongens Have', hasta: 'Brandts',
    desc: 'Entre Kongens Have y Brandts, por el centro de Odense: el palacio, el teatro, el ayuntamiento y la peatonal Vestergade hasta el centro cultural y artístico.',
    tip: 'Brandts, en una antigua fábrica textil, es el centro de arte y cultura de Odense.',
    nombra: ['b:wd-Q10547585', 'b:wd-osmr2068313', 'b:wd-Q4568447', 'b:wd-Q11885103', 'b:wd-Q12323135'],
    hechos: [
      { dato: 'Brandts Klædefabrik es el centro de arte y cultura de Odense', fuente: 'wikivoyage:en:Odense' },
    ],
    refs: ['Wikivoyage'],
  },
];
