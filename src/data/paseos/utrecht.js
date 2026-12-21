// Paseos a pie de Utrecht. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/utrecht.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/utrecht.json.
export const PASEOS = [
  {
    id: "w-utrecht-oudegracht",
    name: "Utrecht: el Oudegracht, del Jacobibrug al Geertebrug",
    wiki: "Oudegracht",
    km: 1.35,
    visit: 35,
    desc: "El paseo une el Jacobibrug, cerca de la Jacobikerk, con el Geertebrug a lo largo del Oudegracht, un canal importante que cruza el centro de Utrecht, y pasa por el Winkel van Sinkel y la Buurkerk.",
    tip: "Muchos sótanos del canal están a nivel del agua: antes servían para almacenar y comerciar y hoy alojan restaurantes y bares. La Stadhuisbrug es quizá el puente más famoso del Oudegracht.",
    desde: "Jacobibrug",
    hasta: "Geertebrug",
    fuentes: ["Wikivoyage"],
    path: [[52.09498,5.11638],[52.09388,5.11638],[52.09288,5.11673],[52.09192,5.11661],[52.0916,5.11721],[52.09159,5.11951],[52.0901,5.12018],[52.08827,5.12138],[52.08507,5.12237]],
    traza: [[52.09498,5.11638],[52.0948,5.11639],[52.0948,5.1165],[52.09389,5.11652],[52.09388,5.11638],[52.09288,5.11673],[52.09192,5.11661],[52.0916,5.11721],[52.09152,5.11817],[52.09159,5.11951],[52.09093,5.11989],[52.0901,5.12018],[52.08904,5.12097],[52.08825,5.12127],[52.08827,5.12138],[52.08731,5.12174],[52.08725,5.12161],[52.0864,5.12188],[52.08618,5.12196],[52.0862,5.12208],[52.08512,5.12247],[52.08507,5.12237]],
  },
  {
    id: "w-utrecht-pieterskerk-domtoren-centraal-museum",
    name: "Utrecht: de la Pieterskerk a la Domtoren y el Centraal Museum",
    wiki: "Dom_Tower_of_Utrecht",
    km: 1.33,
    visit: 35,
    desc: "Entre la Pieterskerk y el Centraal Museum, el paseo pasa por el Paushuize, que mandó construir Adriano VI, el único papa neerlandés; por la catedral de San Martín y la Domtoren; y por el museo Catharijneconvent, con una gran colección de objetos cristianos históricos.",
    tip: "La nave de la iglesia se derrumbó en 1674 por una tormenta; por eso la Domtoren quedó separada de ella por la Domplein.",
    desde: "Pieterskerk",
    hasta: "Centraal Museum",
    fuentes: ["Wikivoyage"],
    path: [[52.0915,5.12439],[52.09146,5.12339],[52.09051,5.12392],[52.09009,5.12393],[52.09071,5.123],[52.09058,5.12236],[52.09044,5.12243],[52.09037,5.12174],[52.0862,5.12425],[52.08408,5.12638],[52.08369,5.12539],[52.08341,5.12547]],
    traza: [[52.0915,5.12439],[52.09146,5.12339],[52.09051,5.12392],[52.09009,5.12393],[52.0905,5.12319],[52.09071,5.123],[52.09058,5.12236],[52.09044,5.12243],[52.0903,5.12177],[52.09037,5.12174],[52.08866,5.12263],[52.0862,5.12425],[52.08408,5.12638],[52.08369,5.12539],[52.08344,5.12561],[52.08341,5.12547]],
  },
];
