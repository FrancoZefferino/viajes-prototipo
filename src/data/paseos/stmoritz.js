// Paseos a pie de St. Moritz. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/stmoritz.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/stmoritz.json.
export const PASEOS = [
  {
    id: "w-stmoritz-schiefer-turm-segantini",
    name: "St. Moritz: del Schiefer Turm al Museo Segantini",
    wiki: "St._Moritz",
    km: 1.21,
    visit: 40,
    desc: "Entre el Schiefer Turm, la torre inclinada que es símbolo de St. Moritz, y el Museo Segantini, el paseo pasa por la Via Veglia y la Via Maistra, con la fuente Mauritiusbrunnen, y por la Via Somplaz, cerca del Berry Museum y del Museum Engiadinais.",
    tip: "Frente a la torre inclinada está el Hotel Kulm, uno de los cinco hoteles de lujo conocidos como los «Big 5» de St. Moritz.",
    desde: "Schiefer Turm",
    hasta: "Museo Segantini",
    fuentes: ["Wikivoyage"],
    path: [[46.49975,9.84136],[46.49973,9.84165],[46.49931,9.8415],[46.49868,9.84085],[46.49889,9.8403],[46.49849,9.84037],[46.49805,9.83976],[46.49731,9.83836],[46.49696,9.83693],[46.49553,9.83644],[46.49433,9.83476],[46.49255,9.83346]],
    traza: [[46.49975,9.84136],[46.4997,9.84138],[46.49965,9.84124],[46.49973,9.84165],[46.49947,9.84148],[46.49931,9.8415],[46.49868,9.84085],[46.4986,9.84068],[46.49895,9.84051],[46.49889,9.8403],[46.49874,9.84012],[46.49849,9.84037],[46.49822,9.8399],[46.49805,9.83976],[46.49798,9.83947],[46.49774,9.83919],[46.49758,9.83873],[46.49731,9.83836],[46.49717,9.83732],[46.49696,9.83693],[46.49649,9.8366],[46.49578,9.83656],[46.49553,9.83644],[46.49472,9.83549],[46.49433,9.83476],[46.49255,9.83346]],
  },
  {
    id: "w-stmoritz-via-maistra-bob-run",
    name: "St. Moritz: de la iglesia reformada al Olympia Bob Run",
    wiki: "St._Moritz-Celerina_Olympic_Bobrun",
    km: 0.97,
    visit: 30,
    desc: "Entre la Reformierte Kirche de St. Moritz y el Olympia Bob Run, una de las pistas de bobsleigh más antiguas del mundo, el paseo pasa por la Via Maistra, junto al Schiefer Turm, la torre inclinada, y cerca de la Cresta Run, una pista natural de skeleton.",
    tip: "Junto a la torre inclinada hay una estatua llamada Cresta Rider.",
    desde: "Reformierte Kirche",
    hasta: "Olympia Bob Run",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[46.49828,9.83996],[46.49842,9.84018],[46.49859,9.83997],[46.49889,9.8403],[46.50082,9.8444],[46.50388,9.84787],[46.5039,9.84862]],
    traza: [[46.49828,9.83996],[46.49842,9.84018],[46.49859,9.83997],[46.49889,9.8403],[46.49907,9.84081],[46.49966,9.84181],[46.50058,9.84403],[46.50082,9.8444],[46.50142,9.84515],[46.50302,9.84678],[46.50334,9.84729],[46.50388,9.84787],[46.50384,9.8486],[46.5039,9.84862]],
  },
];
