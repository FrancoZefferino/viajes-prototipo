// Paseos a pie de Perugia (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: el Corso Cavour de San Pietro a la Piazza Italia (a pie, el servicio da rodeos de 1,5 a 3,4 veces la línea recta, y partirlo con anclas lo empeora)
// y su tramo solo hasta San Domenico (0,75 km, menos del mínimo); el norte de la ciudad (Sant'Angelo, San Bernardino) no tiene fuente suficiente para contar nada.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-perugia-rocca-priori',
    nombre: 'De la Rocca Paolina a la Torre degli Sciri',
    wiki: 'Palazzo dei Priori',
    anclas: ['b:wd-Q3437424', 'b:wd-Q16590029', 'osm:w618620695', 'b:wd-Q16616971'],
    desde: 'Rocca Paolina', hasta: 'Torre degli Sciri',
    desc: 'De la fortaleza renacentista de la Rocca Paolina, junto a la etrusca Porta Marzia, por el Corso Vannucci hasta la Piazza IV Novembre, donde se juntan la catedral, la Fontana Maggiore y el Palazzo dei Priori, y de ahí por la Via dei Priori, con sus escaleras, hasta la Torre degli Sciri.',
    tip: 'La Piazza IV Novembre concentra la catedral, la fuente y el Palazzo dei Priori: conviene mirarlos con calma antes de seguir por la Via dei Priori.',
    nombra: ['b:wd-Q3437424', 'b:wd-Q3398702', 'b:wd-Q16590029', 'b:wd-Q2004573', 'b:wd-Q1132503', 'b:wd-Q16616971'],
    hechos: [
      { dato: 'La Rocca Paolina es una fortaleza renacentista construida entre 1540 y 1543 para el papa Pablo III, según los planos de Antonio da Sangallo el Joven; se levantó sobre calles medievales que le sirvieron de cimientos, y hoy las escaleras mecánicas desde la ciudad baja suben atravesando sus restos', fuente: 'wikivoyage:en:Perugia' },
      { dato: 'La Porta Marzia es una puerta etrusca del siglo III a. C. que mucho después se incorporó a las murallas de la ciudad; está cerca de los restos de la fortaleza Paolina', fuente: 'wikivoyage:en:Perugia' },
      { dato: 'El Palazzo dei Priori es un gran edificio de estilo gótico italiano de comienzos del siglo XIV; del lado de la plaza tiene un grifo, el emblema de Perugia, y un león de bronce del siglo XIV; por dentro está la Sala dei Notari y funciona la Galería Nacional de Umbría', fuente: 'wikivoyage:en:Perugia' },
      { dato: 'La Fontana Maggiore, entre la catedral y el Palazzo dei Priori, se hizo entre 1277 y 1278 y es obra de Nicola y Giovanni Pisano; en los veinticinco lados de su pileta hay esculturas de profetas y santos, de los trabajos de cada estación, de los signos del zodíaco, de escenas bíblicas y de hechos de la historia romana', fuente: 'wikivoyage:en:Perugia' },
      { dato: 'La catedral tiene un trazado poco común en Italia: hacia la plaza principal mira su costado y no su entrada, y su fachada quedó sin terminar; de ese lado está la Loggia di Braccio, una obra de comienzos del Renacimiento', fuente: 'wikivoyage:en:Perugia' },
    ],
    refs: ['Wikivoyage'],
  },
];
