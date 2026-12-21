// Paseos a pie de Perugia. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/perugia.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/perugia.json.
export const PASEOS = [
  {
    id: "w-perugia-rocca-priori",
    name: "De la Rocca Paolina a la Torre degli Sciri",
    wiki: "Palazzo_dei_Priori",
    km: 0.91,
    visit: 30,
    desc: "De la fortaleza renacentista de la Rocca Paolina, junto a la etrusca Porta Marzia, por el Corso Vannucci hasta la Piazza IV Novembre, donde se juntan la catedral, la Fontana Maggiore y el Palazzo dei Priori, y de ahí por la Via dei Priori, con sus escaleras, hasta la Torre degli Sciri.",
    tip: "La Piazza IV Novembre concentra la catedral, la fuente y el Palazzo dei Priori: conviene mirarlos con calma antes de seguir por la Via dei Priori.",
    desde: "Rocca Paolina",
    hasta: "Torre degli Sciri",
    fuentes: ["Wikivoyage"],
    path: [[43.10833,12.38806],[43.10841,12.38775],[43.11166,12.38877],[43.11203,12.389],[43.11217,12.38933],[43.11225,12.38797],[43.11249,12.38724],[43.11203,12.38671],[43.11271,12.38468]],
    traza: [[43.10833,12.38806],[43.10841,12.38775],[43.10889,12.38796],[43.10895,12.38792],[43.10924,12.38805],[43.10927,12.38799],[43.11166,12.38877],[43.11203,12.389],[43.11217,12.38933],[43.11233,12.38804],[43.11225,12.38797],[43.11249,12.38724],[43.11221,12.38681],[43.11203,12.38671],[43.11271,12.38468]],
  },
];
