// Paseos a pie de Ratisbona. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/ratisbona.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/ratisbona.json.
export const PASEOS = [
  {
    id: "w-ratisbona-puente-piedra-rathaus-alte-kapelle",
    name: "Ratisbona: del Puente de Piedra al Altes Rathaus y a la Alte Kapelle",
    wiki: "Stone_Bridge_(Regensburg)",
    km: 0.95,
    visit: 25,
    desc: "El paseo sale del Puente de Piedra, sobre el Danubio, junto a la Historische Wurstkuchl, sigue hasta el Altes Rathaus, sede de la antigua Dieta del Imperio, pasa por la catedral de San Pedro y termina en la Alte Kapelle, la basílica de Nuestra Señora.",
    tip: "La Historische Wurstkuchl, a orillas del Danubio, ya servía salchichas a los obreros que levantaron el puente y la catedral, en el siglo XII.",
    desde: "Puente de Piedra",
    hasta: "Alte Kapelle",
    fuentes: ["Wikivoyage"],
    path: [[49.02179,12.09713],[49.02029,12.09662],[49.02007,12.09442],[49.02017,12.09507],[49.01982,12.09551],[49.0197,12.09721],[49.01919,12.09777],[49.01931,12.09846],[49.01911,12.09846],[49.01895,12.09983],[49.01853,12.09971],[49.01853,12.10001]],
    traza: [[49.02179,12.09713],[49.02137,12.09706],[49.02029,12.09662],[49.0203,12.09577],[49.02007,12.09442],[49.02015,12.0944],[49.02005,12.09444],[49.02017,12.09507],[49.02001,12.09504],[49.02,12.09552],[49.01982,12.09551],[49.0197,12.09721],[49.01949,12.09717],[49.01919,12.09777],[49.01915,12.09808],[49.01924,12.09808],[49.01923,12.09846],[49.01931,12.09846],[49.01911,12.09846],[49.01907,12.09915],[49.01897,12.09915],[49.01895,12.09983],[49.01853,12.09971],[49.01853,12.10001]],
  },
  {
    id: "w-ratisbona-jakobskirche-neupfarrkirche-emmeram",
    name: "Ratisbona: de la Jakobskirche a la Neupfarrkirche y a San Emmeram",
    wiki: "Scots_Monastery,_Regensburg",
    km: 1.14,
    visit: 30,
    desc: "El paseo sale de la Jakobskirche, la antigua iglesia de los monjes escoceses, cruza el centro hasta la Neupfarrkirche, en la plaza central de la ciudad, y termina en la abadía y el palacio de San Emmeram, de la casa Thurn und Taxis.",
    tip: "El portal norte de la Jakobskirche, oscuro y lleno de esculturas enigmáticas, es su elemento arquitectónico más famoso.",
    desde: "Jakobskirche",
    hasta: "San Emmeram",
    fuentes: ["Wikivoyage"],
    path: [[49.0188,12.08829],[49.01848,12.09354],[49.01812,12.09631],[49.01704,12.09578],[49.01725,12.09465],[49.01685,12.09455],[49.01693,12.09349],[49.01606,12.09335],[49.01611,12.09293],[49.01559,12.09275]],
    traza: [[49.0188,12.08829],[49.01885,12.08886],[49.01868,12.08906],[49.01862,12.08985],[49.01868,12.08987],[49.01859,12.09062],[49.01848,12.09354],[49.01837,12.09409],[49.01832,12.09536],[49.01812,12.09631],[49.01704,12.09578],[49.01715,12.09514],[49.01721,12.09508],[49.01725,12.09465],[49.01685,12.09455],[49.01693,12.09349],[49.01667,12.09347],[49.01621,12.09327],[49.0162,12.09339],[49.01606,12.09335],[49.01611,12.09293],[49.01559,12.09275]],
  },
];
