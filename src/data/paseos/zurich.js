// Paseos a pie de Zúrich. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/zurich.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/zurich.json.
export const PASEOS = [
  {
    id: "w-zurich-bahnhofstrasse-paradeplatz-burkliplatz",
    name: "Zúrich: de la Bahnhofplatz a la Bürkliplatz por la Bahnhofstrasse",
    wiki: "Bahnhofstrasse",
    km: 1.44,
    visit: 40,
    desc: "Entre la Bahnhofplatz y la Bürkliplatz, sobre el lago, el paseo pasa por la Bahnhofstrasse, una de las calles comerciales más conocidas del mundo, y por la Paradeplatz.",
    tip: "En la Bürkliplatz están los embarcaderos de los barcos del lago, entre ellos vapores históricos restaurados.",
    desde: "Bahnhofplatz",
    hasta: "Bürkliplatz",
    fuentes: ["Wikivoyage"],
    path: [[47.37719,8.53999],[47.37695,8.53973],[47.37386,8.53843],[47.37238,8.53846],[47.36986,8.53921],[47.36974,8.53887],[47.36986,8.53921],[47.36966,8.53931],[47.36645,8.54039],[47.36623,8.54084],[47.36636,8.5415],[47.36616,8.54158]],
    traza: [[47.37719,8.53999],[47.37721,8.53989],[47.37695,8.53973],[47.37685,8.53972],[47.3768,8.53991],[47.37453,8.53874],[47.37443,8.53881],[47.37386,8.53843],[47.37238,8.53846],[47.3711,8.53892],[47.37106,8.53874],[47.3701,8.5391],[47.36997,8.53908],[47.36986,8.53921],[47.36974,8.53887],[47.36986,8.53921],[47.36966,8.53931],[47.36956,8.53925],[47.36926,8.53932],[47.36647,8.54044],[47.36645,8.54039],[47.36623,8.54084],[47.36636,8.5415],[47.36616,8.54158]],
  },
  {
    id: "w-zurich-niederdorf-grossmunster-fraumunster",
    name: "Zúrich: de Central al Fraumünster por el Niederdorf y el Grossmünster",
    wiki: "Grossmünster",
    km: 1.31,
    visit: 35,
    desc: "Entre Central, donde está la base de la Polybahn, y el Fraumünster, la iglesia gótica con ventanales de Marc Chagall, el paseo pasa por el Niederdorf, el barrio antiguo de callejones, por el Grossmünster, símbolo de la Zúrich reformada, y por la Münsterbrücke.",
    tip: "Desde la torre del Grossmünster hay una buena vista de la ciudad, aunque la escalera puede resultar angosta y empinada.",
    desde: "Central (Polybahn)",
    hasta: "Fraumünster",
    fuentes: ["Wikivoyage"],
    path: [[47.37647,8.54401],[47.37432,8.5438],[47.37423,8.54444],[47.37344,8.54498],[47.37313,8.54374],[47.37187,8.54378],[47.37011,8.5448],[47.36973,8.54444],[47.36998,8.5433],[47.36962,8.54345],[47.37004,8.54319],[47.36986,8.54111]],
    traza: [[47.37647,8.54401],[47.37636,8.54395],[47.37576,8.54403],[47.37514,8.54385],[47.37432,8.5438],[47.37423,8.54444],[47.37414,8.54442],[47.37344,8.54498],[47.37323,8.54449],[47.37313,8.54374],[47.37235,8.54385],[47.37187,8.54378],[47.37149,8.54395],[47.37113,8.5443],[47.37037,8.54449],[47.37011,8.5448],[47.36988,8.54453],[47.36998,8.54434],[47.36991,8.54427],[47.36994,8.54421],[47.36991,8.54427],[47.36998,8.54434],[47.36988,8.54453],[47.36973,8.54444],[47.36982,8.54408],[47.37001,8.54372],[47.36995,8.54353],[47.37001,8.54344],[47.36998,8.5433],[47.36962,8.54345],[47.36998,8.5433],[47.37004,8.54319],[47.36989,8.54195],[47.36983,8.54185],[47.36986,8.54111]],
  },
  {
    id: "w-zurich-bellevue-lago-chinagarten",
    name: "Zúrich: de Bellevue al Chinagarten por la orilla del lago",
    wiki: "Chinese_Garden,_Zurich",
    km: 1.59,
    visit: 40,
    desc: "Entre Bellevue y el Chinagarten, el jardín chino que la ciudad de Kunming ofreció a Zúrich, el paseo pasa por la orilla del lago y por el Centre Le Corbusier, el último edificio que proyectó el arquitecto.",
    tip: "En el Centre Le Corbusier el mayor atractivo es el edificio mismo; además tiene exposiciones de arquitectura que van cambiando.",
    desde: "Bellevue",
    hasta: "Chinagarten",
    fuentes: ["Wikivoyage"],
    path: [[47.36682,8.54434],[47.3618,8.54728],[47.36185,8.54776],[47.35665,8.55145],[47.3564,8.55095],[47.35611,8.55122],[47.35564,8.55109],[47.35442,8.552]],
    traza: [[47.36682,8.54434],[47.36676,8.54439],[47.36671,8.5443],[47.36563,8.54492],[47.3618,8.54728],[47.36181,8.54736],[47.36187,8.54734],[47.36181,8.54736],[47.36185,8.54776],[47.36073,8.54843],[47.35665,8.55145],[47.35659,8.55145],[47.3564,8.55095],[47.35611,8.55122],[47.35587,8.55109],[47.35567,8.55117],[47.35564,8.55109],[47.35442,8.552]],
  },
];
