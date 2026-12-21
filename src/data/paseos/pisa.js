// Paseos a pie de Pisa. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/pisa.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/pisa.json.
export const PASEOS = [
  {
    id: "w-pisa-miracoli-spina",
    name: "De la Piazza dei Miracoli a Santa Maria della Spina",
    wiki: "Piazza_dei_Miracoli",
    km: 1.36,
    visit: 35,
    desc: "Del conjunto de la Piazza dei Miracoli, con el Camposanto, el Duomo, el baptisterio y la Torre inclinada, por la Via Santa Maria hasta la orilla del Arno y la pequeña iglesia gótica de Santa Maria della Spina.",
    tip: "Santa Maria della Spina es tan chica que en 1800 la movieron piedra por piedra, de la orilla del Arno a un sitio más alto, para protegerla de las crecidas.",
    desde: "Camposanto",
    hasta: "Santa Maria della Spina",
    fuentes: ["Wikivoyage"],
    path: [[43.72378,10.39492],[43.72362,10.39663],[43.72281,10.39635],[43.7215,10.39714],[43.72053,10.39708],[43.71914,10.39747],[43.71723,10.39637],[43.71614,10.3966],[43.71555,10.39502],[43.7148,10.39565],[43.7152,10.39676]],
    traza: [[43.72378,10.39492],[43.72362,10.39663],[43.72281,10.39635],[43.72221,10.39663],[43.7215,10.39714],[43.72053,10.39708],[43.71988,10.39736],[43.71914,10.39747],[43.71723,10.39637],[43.71675,10.39637],[43.71614,10.3966],[43.71581,10.3955],[43.71567,10.39514],[43.71563,10.39518],[43.71555,10.39502],[43.7148,10.39565],[43.7152,10.39654],[43.71513,10.39659],[43.7152,10.39676]],
  },
  {
    id: "w-pisa-lungarno-cavalieri",
    name: "Del Arno a la Piazza dei Cavalieri por Borgo Stretto",
    wiki: "Piazza_dei_Cavalieri,_Pisa",
    km: 0.98,
    visit: 25,
    desc: "Del Lungarno Gambacorti al corazón de la ciudad: cruza el Ponte di Mezzo, sigue por la calle peatonal de Borgo Stretto y termina en la Piazza dei Cavalieri, la plaza donde estuvo el poder medieval de Pisa.",
    tip: "En la Piazza dei Cavalieri, la iglesia de Santo Stefano la diseñó Vasari en el siglo XVI para la orden de caballería fundada en 1561 para combatir la piratería.",
    desde: "Santa Maria della Spina",
    hasta: "Piazza dei Cavalieri",
    fuentes: ["Wikivoyage"],
    path: [[43.7152,10.39676],[43.71514,10.39688],[43.71561,10.39783],[43.71581,10.39885],[43.71586,10.40008],[43.7156,10.40172],[43.71632,10.40216],[43.7171,10.40208],[43.71715,10.40234],[43.71823,10.40208],[43.71832,10.40159],[43.71948,10.40006]],
    traza: [[43.7152,10.39676],[43.71512,10.39679],[43.71514,10.39688],[43.71556,10.39785],[43.71561,10.39783],[43.71581,10.39885],[43.71586,10.40008],[43.71578,10.40084],[43.71565,10.40148],[43.71561,10.40146],[43.71555,10.40168],[43.7156,10.40172],[43.71632,10.40216],[43.7171,10.40208],[43.71715,10.40234],[43.71823,10.40208],[43.71823,10.4018],[43.71832,10.40159],[43.71908,10.40072],[43.71948,10.40006]],
  },
];
