// Paseos a pie de Grindelwald. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/grindelwald.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/grindelwald.json.
export const PASEOS = [
  {
    id: "w-grindelwald-first-bachalpsee",
    name: "Grindelwald: de First al Bachalpsee",
    wiki: "Bachalpsee",
    km: 3.01,
    visit: 100,
    desc: "El paseo une First, la montaña de Grindelwald donde está el First Cliff Walk, una pasarela mirador, con el Bachalpsee, un lago de montaña entre prados alpinos, en una caminata popular de la zona.",
    tip: "La góndola de First tiene su estación en la Dorfstrasse, la calle principal de Grindelwald.",
    desde: "First",
    hasta: "Bachalpsee",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[46.66033,8.05307],[46.66053,8.05368],[46.66228,8.05153],[46.66354,8.04885],[46.66457,8.0492],[46.66606,8.04584],[46.66732,8.04537],[46.66691,8.04053],[46.66868,8.03003],[46.66798,8.02751],[46.66846,8.02462],[46.66954,8.02319]],
    traza: [[46.66033,8.05307],[46.66038,8.05335],[46.66053,8.05368],[46.66082,8.05313],[46.66148,8.05236],[46.66166,8.052],[46.66228,8.05153],[46.6624,8.05136],[46.66297,8.04994],[46.66324,8.04982],[46.66354,8.04885],[46.66399,8.04873],[46.66445,8.04917],[46.66457,8.0492],[46.66469,8.0482],[46.66529,8.04764],[46.66562,8.04703],[46.66582,8.0462],[46.66606,8.04584],[46.6663,8.04571],[46.66694,8.04559],[46.66732,8.04537],[46.66732,8.04514],[46.66687,8.04415],[46.66683,8.04395],[46.66709,8.04306],[46.6671,8.0428],[46.66708,8.04228],[46.66686,8.04135],[46.66691,8.04053],[46.66716,8.03905],[46.66758,8.0372],[46.66756,8.03666],[46.66776,8.0362],[46.66782,8.03551],[46.668,8.0351],[46.66795,8.03459],[46.66799,8.03438],[46.66832,8.03323],[46.66854,8.03166],[46.66856,8.03055],[46.66868,8.03003],[46.66865,8.02941],[46.66844,8.02904],[46.66835,8.02859],[46.66799,8.02782],[46.66798,8.02751],[46.6681,8.02665],[46.66831,8.02618],[46.6683,8.02593],[46.66845,8.02539],[46.66846,8.02462],[46.66856,8.02449],[46.66919,8.02416],[46.66943,8.02364],[46.66954,8.02319]],
  },
  {
    id: "w-grindelwald-dorfstrasse",
    name: "Grindelwald: de la estación al Heimatmuseum por la Dorfstrasse",
    wiki: "Grindelwald",
    km: 1.09,
    visit: 35,
    desc: "Entre la estación de Grindelwald y el Heimatmuseum, el paseo recorre la Dorfstrasse, la calle principal del pueblo, con la plaza Bärplatz y la Bruderklausenkirche; sobre esta misma calle hay tiendas y varios hoteles.",
    tip: "El Heimatmuseum es un museo pequeño dedicado a la región y tiene al lado una iglesia reformada.",
    desde: "Estación de Grindelwald",
    hasta: "Heimatmuseum",
    fuentes: ["Wikivoyage"],
    path: [[46.62436,8.0333],[46.62447,8.03332],[46.62439,8.03472],[46.62385,8.03535],[46.62385,8.03601],[46.62335,8.03772],[46.62332,8.03839],[46.62363,8.04046],[46.62416,8.04149],[46.62448,8.04422],[46.62503,8.04601],[46.62493,8.04606]],
    traza: [[46.62436,8.0333],[46.62447,8.03332],[46.62439,8.03472],[46.62424,8.03494],[46.62397,8.03513],[46.62385,8.03535],[46.62385,8.03601],[46.62335,8.03772],[46.62332,8.03839],[46.62363,8.04046],[46.62416,8.04149],[46.62424,8.0426],[46.62451,8.04359],[46.62448,8.04422],[46.62468,8.04495],[46.6248,8.04518],[46.62479,8.04551],[46.62487,8.04553],[46.62491,8.04586],[46.62503,8.04601],[46.62493,8.04606]],
  },
];
