// Paseos a pie de Fráncfort. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/francfort.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/francfort.json.
export const PASEOS = [
  {
    id: "w-francfort-catedral-eiserner-steg-staedel",
    name: "Fráncfort: de la catedral al Eiserner Steg y al Museo Städel",
    wiki: "Frankfurt_Cathedral",
    km: 1.37,
    visit: 35,
    desc: "Entre la catedral de Fráncfort, en el corazón del casco antiguo, y el Museo Städel, el paseo pasa junto a la Alte Nikolaikirche, por el puente Eiserner Steg, sobre el Meno, y por la orilla sur, con museos junto al río.",
    tip: "En la orilla sur del Meno está buena parte del Museumsufer, la hilera de museos junto al río.",
    desde: "Catedral de Fráncfort",
    hasta: "Museo Städel",
    fuentes: ["Wikivoyage"],
    path: [[50.11057,8.685],[50.11013,8.68201],[50.10969,8.68196],[50.1095,8.68139],[50.10897,8.68182],[50.10715,8.68242],[50.10688,8.68115],[50.10546,8.67757],[50.1053,8.67769],[50.10399,8.67442],[50.10347,8.67351]],
    traza: [[50.11057,8.685],[50.11017,8.68255],[50.11013,8.68201],[50.10969,8.68196],[50.1096,8.68155],[50.1095,8.68139],[50.10896,8.68169],[50.10897,8.68182],[50.10715,8.68242],[50.10688,8.68115],[50.10546,8.67757],[50.1053,8.67769],[50.10399,8.67442],[50.10347,8.67351]],
  },
];
