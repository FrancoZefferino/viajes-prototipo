// Paseos a pie de Heidelberg. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/heidelberg.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/heidelberg.json.
export const PASEOS = [
  {
    id: "w-heidelberg-hauptstrasse-bismarckplatz-heiliggeist",
    name: "Heidelberg: por la Hauptstraße hasta la Heiliggeistkirche",
    wiki: "Church_of_the_Holy_Spirit,_Heidelberg",
    km: 1.46,
    visit: 40,
    desc: "El paseo recorre la Hauptstraße, la calle peatonal principal del casco antiguo: sale de la Bismarckplatz, pasa por la Universitätsplatz, el corazón de la universidad, y por la Jesuitenkirche, y termina en la Heiliggeistkirche, junto al Marktplatz.",
    tip: "La Hauptstraße es la calle comercial peatonal más larga de Alemania, según se dice.",
    desde: "Bismarckplatz",
    hasta: "Heiliggeistkirche",
    fuentes: ["Wikivoyage"],
    path: [[49.4094,8.69317],[49.4096,8.69331],[49.41001,8.69487],[49.41156,8.70562],[49.41055,8.70604],[49.41067,8.70684],[49.41076,8.70701],[49.41115,8.70688],[49.41133,8.70862],[49.41176,8.70857],[49.412,8.70975]],
    traza: [[49.4094,8.69317],[49.4096,8.69331],[49.4096,8.69356],[49.41001,8.69487],[49.41024,8.69674],[49.41092,8.70075],[49.41156,8.70562],[49.41055,8.70604],[49.41067,8.70684],[49.41076,8.70701],[49.41115,8.70688],[49.41129,8.70774],[49.41133,8.70862],[49.41176,8.70857],[49.41184,8.7092],[49.41199,8.70926],[49.412,8.70975]],
  },
];
