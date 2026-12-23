// Paseos a pie de Bratislava. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/bratislava.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/bratislava.json.
export const PASEOS = [
  {
    id: "w-bratislava-puerta-segismundo-san-miguel",
    name: "Del pie del castillo a la puerta de San Miguel",
    wiki: "St_Martin's_Cathedral,_Bratislava",
    km: 0.9,
    visit: 25,
    desc: "Entre la puerta de Segismundo, en la subida al castillo, y la puerta de San Miguel: la catedral de San Martín, la calle Panská, la plaza mayor y la calle Michalská.",
    tip: "La torre de la puerta de San Miguel, del siglo XIV y con techo de cobre verde, es una de las construcciones más antiguas y conocidas de Bratislava.",
    desde: "Puerta de Segismundo",
    hasta: "Puerta de San Miguel",
    fuentes: ["Wikivoyage"],
    path: [[48.14132,17.10267],[48.14173,17.10393],[48.14167,17.10419],[48.14139,17.10418],[48.14149,17.10485],[48.14139,17.10514],[48.14289,17.10892],[48.14319,17.10819],[48.14329,17.10831],[48.14319,17.10819],[48.1439,17.10658],[48.14479,17.10674]],
    traza: [[48.14132,17.10267],[48.14154,17.10324],[48.14158,17.1036],[48.14173,17.10393],[48.14167,17.10419],[48.14139,17.10418],[48.14141,17.1047],[48.14149,17.10485],[48.1414,17.10498],[48.14139,17.10514],[48.14168,17.10569],[48.14164,17.1058],[48.14205,17.10653],[48.14289,17.10892],[48.14319,17.10819],[48.14329,17.10831],[48.14319,17.10819],[48.1439,17.10658],[48.14479,17.10674]],
  },
  {
    id: "w-bratislava-plaza-mayor-primado-iglesia-azul",
    name: "De la plaza mayor a la Iglesia Azul",
    wiki: "Hlavné_námestie_(Bratislava)",
    km: 0.9,
    visit: 25,
    desc: "Entre la plaza mayor y la Iglesia Azul, la modernista Santa Isabel: el Palacio del Primado, sede del alcalde, y la calle Laurinská.",
    tip: "La Iglesia Azul de Santa Isabel se terminó en 1913.",
    desde: "Plaza mayor",
    hasta: "Iglesia Azul",
    fuentes: ["Wikivoyage"],
    path: [[48.14329,17.10831],[48.14373,17.10868],[48.1441,17.10999],[48.14356,17.11069],[48.1442,17.11211],[48.14405,17.11308],[48.14433,17.11372],[48.14469,17.1159],[48.14426,17.11601],[48.14426,17.11674],[48.14339,17.11712]],
    traza: [[48.14329,17.10831],[48.14361,17.10869],[48.14369,17.10861],[48.14373,17.10868],[48.14389,17.10926],[48.14382,17.10931],[48.14395,17.10956],[48.14403,17.10993],[48.1441,17.10999],[48.14389,17.11034],[48.14356,17.11069],[48.1442,17.11211],[48.14403,17.1128],[48.14405,17.11308],[48.14411,17.11308],[48.14433,17.11372],[48.14469,17.1159],[48.14426,17.11601],[48.14433,17.11667],[48.14426,17.11674],[48.1436,17.11697],[48.14362,17.11705],[48.14339,17.11712]],
  },
];
