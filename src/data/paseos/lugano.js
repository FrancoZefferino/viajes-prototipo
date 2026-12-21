// Paseos a pie de Lugano. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/lugano.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/lugano.json.
export const PASEOS = [
  {
    id: "w-lugano-catedral-via-nassa-masi",
    name: "Lugano: de la catedral al MASI por la Via Nassa",
    wiki: "Lugano_Cathedral",
    km: 0.91,
    visit: 25,
    desc: "Entre la catedral de San Lorenzo y el MASI, el paseo atraviesa el centro de Lugano por la Via Cattedrale, la Via Pessina y la Via Nassa, la calle de las tiendas de marcas del centro, y pasa cerca del Palazzo Civico, el ayuntamiento, y de la iglesia de Santa Maria degli Angioli.",
    tip: "En Santa Maria degli Angioli hay un fresco de Bernardino Luini del siglo XVI que cubre toda una pared.",
    desde: "Catedral de San Lorenzo",
    hasta: "MASI Lugano",
    fuentes: ["Wikivoyage"],
    path: [[46.0049,8.94885],[46.0052,8.94888],[46.00453,8.94967],[46.00424,8.95039],[46.00371,8.9504],[46.00385,8.95094],[46.0037,8.95105],[46.00346,8.95032],[46.00261,8.94982],[46.00086,8.94934],[45.99949,8.94935],[45.99934,8.94839]],
    traza: [[46.0049,8.94885],[46.00514,8.94879],[46.0052,8.94888],[46.00453,8.94967],[46.00424,8.95039],[46.00402,8.95028],[46.00371,8.9504],[46.00385,8.95094],[46.0037,8.95105],[46.00368,8.95085],[46.00346,8.95032],[46.00261,8.94982],[46.00204,8.94961],[46.00086,8.94934],[46.00015,8.94926],[45.99993,8.94935],[45.99949,8.94935],[45.99934,8.94839]],
  },
  {
    id: "w-lugano-costanera-parque-ciani-musec",
    name: "Lugano: la costanera, del Parco Civico al MUSEC",
    wiki: "Museum_of_Cultures_(Lugano)",
    km: 1.47,
    visit: 40,
    desc: "Entre el Parco Civico y el MUSEC, el paseo recorre la costanera de Lugano, a orillas del lago, y pasa por la Piazza Manzoni, cerca del Palazzo Civico, el ayuntamiento de la ciudad.",
    tip: "En el Parco Civico, con gran variedad de flores y árboles, está la Villa Ciani.",
    desde: "Parco Civico",
    hasta: "MUSEC",
    fuentes: ["Wikivoyage"],
    path: [[46.00402,8.95858],[46.00423,8.9582],[46.00416,8.95668],[46.00376,8.95576],[46.00343,8.9526],[46.00265,8.95073],[46.00109,8.94985],[45.99974,8.94971],[45.99891,8.94988],[45.99779,8.94788],[45.99784,8.94765],[45.99642,8.94692]],
    traza: [[46.00402,8.95858],[46.00423,8.9582],[46.00425,8.95772],[46.00416,8.95668],[46.00376,8.95576],[46.00343,8.9526],[46.00265,8.95073],[46.00229,8.95043],[46.00109,8.94985],[45.99974,8.94971],[45.99954,8.94973],[45.99924,8.94991],[45.99891,8.94988],[45.99869,8.94931],[45.99791,8.94797],[45.99779,8.94788],[45.99784,8.94765],[45.9974,8.9474],[45.99679,8.94725],[45.99642,8.94692]],
  },
];
