// Paseos a pie de San Gimignano (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// El casco antiguo es chico: alcanza para un solo paseo que cruza el pueblo de la puerta sur a Sant'Agostino.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-sangimignano-torres-eje',
    nombre: "De Porta San Giovanni a Sant'Agostino, entre las torres",
    wiki: 'Torre Grossa',
    anclas: ['osm:w949363396', 'b:wd-Q1014472', 'b:wd-Q737663', 'osm:n1929146628', 'b:wd-Q1132860'],
    desde: 'Porta San Giovanni', hasta: "Iglesia de Sant'Agostino",
    desc: "Por el eje de las torres de San Gimignano: de la Porta San Giovanni por la Piazza della Cisterna y la Piazza del Duomo, con la Collegiata y la Torre Grossa, hasta las ruinas de la Rocca di Montestaffoli y la iglesia de Sant'Agostino.",
    tip: 'La Torre Grossa es la más alta de la ciudad y se puede subir: desde arriba se ve todo el pueblo.',
    nombra: ['osm:w949363396', 'b:wd-Q1014472', 'b:wd-Q737663', 'b:wd-Q3995190', 'b:wd-Q1097330', 'osm:n1929146628', 'b:wd-Q1132860'],
    hechos: [
      { dato: 'La Porta San Giovanni es una puerta en el extremo sur de las murallas del siglo XIII del pueblo', fuente: 'wikivoyage:en:San Gimignano' },
      { dato: 'La Piazza della Cisterna es una plaza hermosa con un antiguo pozo de piedra, que ya no se usa, en el medio', fuente: 'wikivoyage:en:San Gimignano' },
      { dato: 'De las setenta y dos torres que tuvo San Gimignano quedan catorce: las construían los ricos para ponerse a salvo cuando saqueaban la ciudad, y casi todas se derribaron después de que Florencia tomó el control', fuente: 'wikivoyage:en:San Gimignano' },
      { dato: 'La Collegiata es lo más parecido a una catedral en esta ciudad chica; es muy bonita y tiene una espléndida serie de frescos con temas del Antiguo y del Nuevo Testamento', fuente: 'wikivoyage:en:San Gimignano' },
      { dato: 'La Torre Grossa es la torre más alta de la ciudad y se puede subir para tener una buena vista; forma parte del Museo Civico, en el Palazzo Pubblico', fuente: 'wikivoyage:en:San Gimignano' },
      { dato: 'La Rocca di Montestaffoli es una fortaleza en ruinas, literalmente una gran roca, desde la que se ve un panorama del campo toscano', fuente: 'wikivoyage:en:San Gimignano' },
      { dato: "La iglesia de Sant'Agostino, en el noreste de la ciudad, guarda unos grandes frescos sobre la vida de san Agustín, de Benozzo Gozzoli", fuente: 'wikivoyage:en:San Gimignano' },
    ],
    refs: ['Wikivoyage'],
  },
];
