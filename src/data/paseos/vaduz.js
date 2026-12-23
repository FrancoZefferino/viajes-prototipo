// Paseos a pie de Vaduz. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/vaduz.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/vaduz.json.
export const PASEOS = [
  {
    id: "w-vaduz-catedral-staedtle-castillo",
    name: "De la catedral de Vaduz al castillo por Städtle",
    wiki: "Vaduz_Castle",
    km: 1.33,
    visit: 35,
    desc: "Entre la catedral y el castillo de Vaduz: la peatonal Städtle, con el Landtag, el museo nacional y el Kunstmuseum, y el sendero por la ladera del castillo.",
    tip: "El castillo es la residencia oficial del príncipe de Liechtenstein; desde arriba hay buenas vistas de los alrededores.",
    desde: "Catedral de San Florián",
    hasta: "Castillo de Vaduz",
    fuentes: ["Wikivoyage"],
    path: [[47.13638,9.52278],[47.1369,9.52237],[47.14032,9.52259],[47.14096,9.52183],[47.14108,9.52108],[47.14109,9.52145],[47.14214,9.52261],[47.14209,9.52351],[47.14272,9.52393],[47.14213,9.52409],[47.1427,9.52424],[47.14054,9.52423]],
    traza: [[47.13638,9.52278],[47.13678,9.52239],[47.1369,9.52237],[47.14005,9.52268],[47.14032,9.52259],[47.14052,9.52242],[47.14087,9.52182],[47.14096,9.52183],[47.14109,9.52135],[47.14108,9.52108],[47.14109,9.52145],[47.1413,9.5216],[47.14214,9.52261],[47.1422,9.52311],[47.14208,9.52332],[47.14212,9.52337],[47.14209,9.52351],[47.14241,9.52382],[47.14272,9.52393],[47.14213,9.52409],[47.1427,9.52424],[47.14139,9.52429],[47.14148,9.52436],[47.14095,9.52443],[47.14078,9.52435],[47.14072,9.52414],[47.14054,9.52423]],
  },
];
