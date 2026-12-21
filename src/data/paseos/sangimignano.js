// Paseos a pie de San Gimignano. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/sangimignano.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/sangimignano.json.
export const PASEOS = [
  {
    id: "w-sangimignano-torres-eje",
    name: "De Porta San Giovanni a Sant'Agostino, entre las torres",
    wiki: "Torre_Grossa",
    km: 1.02,
    visit: 30,
    desc: "Por el eje de las torres de San Gimignano: de la Porta San Giovanni por la Piazza della Cisterna y la Piazza del Duomo, con la Collegiata y la Torre Grossa, hasta las ruinas de la Rocca di Montestaffoli y la iglesia de Sant'Agostino.",
    tip: "La Torre Grossa es la más alta de la ciudad y se puede subir: desde arriba se ve todo el pueblo.",
    desde: "Porta San Giovanni",
    hasta: "Iglesia de Sant'Agostino",
    fuentes: ["Wikivoyage"],
    path: [[43.46474,11.0426],[43.46678,11.04289],[43.46755,11.04345],[43.46752,11.04368],[43.46793,11.04302],[43.4679,11.04201],[43.46819,11.04161],[43.46792,11.04121],[43.46925,11.04175],[43.46996,11.0411],[43.47017,11.04161],[43.47068,11.04173]],
    traza: [[43.46474,11.0426],[43.46619,11.04271],[43.46678,11.04289],[43.46702,11.04303],[43.46716,11.04335],[43.46755,11.04345],[43.46752,11.04368],[43.46755,11.04345],[43.46767,11.04342],[43.46786,11.04312],[43.46779,11.04304],[43.46786,11.04312],[43.46793,11.04302],[43.46803,11.04246],[43.4679,11.04201],[43.46811,11.04194],[43.46819,11.04161],[43.46816,11.04138],[43.46792,11.04121],[43.46813,11.04138],[43.46838,11.04133],[43.46872,11.0415],[43.46875,11.04142],[43.4689,11.04145],[43.46881,11.04151],[43.46925,11.04175],[43.4695,11.0414],[43.46996,11.0411],[43.47017,11.04161],[43.4703,11.04153],[43.47064,11.0418],[43.47068,11.04173]],
  },
];
