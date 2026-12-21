// Paseos a pie de Zermatt. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/zermatt.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/zermatt.json.
export const PASEOS = [
  {
    id: "w-zermatt-bahnhofstrasse-matterhorn-museum",
    name: "Zermatt: de la estación a la Oberdorfstrasse por la Bahnhofstrasse",
    wiki: "Matterhorn_Museum",
    km: 1.06,
    visit: 35,
    desc: "Entre el Bahnhof Zermatt y la Oberdorfstrasse, el paseo recorre la Bahnhofstrasse, la calle peatonal principal del pueblo, y pasa por el Matterhorn Museum, la Kirche St. Mauritius, la fuente Murmeli-Brunnen y la obra Bronze Alphorn.",
    tip: "Casi todos los vehículos de Zermatt son eléctricos y casi no hacen ruido: conviene mirar antes de cruzar.",
    desde: "Bahnhof Zermatt",
    hasta: "Oberdorfstrasse",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[46.02418,7.74755],[46.02389,7.74825],[46.02074,7.74643],[46.01944,7.74608],[46.0191,7.74546],[46.01781,7.74502],[46.01614,7.74284]],
    traza: [[46.02418,7.74755],[46.024,7.74798],[46.02394,7.74794],[46.02389,7.74825],[46.02275,7.7475],[46.02121,7.74682],[46.02074,7.74643],[46.01944,7.74608],[46.01926,7.74592],[46.01919,7.74554],[46.0191,7.74546],[46.01837,7.74528],[46.01781,7.74502],[46.01614,7.74284]],
  },
];
