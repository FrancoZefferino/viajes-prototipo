// Paseos a pie de Brujas. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/brujas.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/brujas.json.
export const PASEOS = [
  {
    id: "w-brujas-markt-burg-rozenhoedkaai-begijnhof",
    name: "Brujas: de la Markt al Begijnhof por la Burg y la Rozenhoedkaai",
    wiki: "Basilica_of_the_Holy_Blood",
    km: 1.27,
    visit: 35,
    desc: "Entre la Markt, con su campanario, y el Begijnhof, el paseo pasa por la Burg, con la Basílica de la Santa Sangre, que guarda una reliquia atribuida a la sangre de Jesús; por la Rozenhoedkaai; por el Museo Groeninge, centrado sobre todo en pintores que trabajaron en Brujas, y por la iglesia de Nuestra Señora, la Onze-Lieve-Vrouwekerk, con las tumbas de Carlos el Temerario y de su hija María de Borgoña.",
    tip: "Para visitar el Begijnhof conviene evitar los grupos: es un lugar tranquilo para caminar.",
    desde: "Markt",
    hasta: "Begijnhof",
    fuentes: ["Wikivoyage"],
    path: [[51.2085,3.22493],[51.2085,3.22712],[51.20735,3.22795],[51.20594,3.22569],[51.20568,3.2254],[51.20527,3.22592],[51.20413,3.22432],[51.20306,3.22514],[51.20282,3.22449],[51.20198,3.22503],[51.2016,3.22468],[51.20171,3.22331]],
    traza: [[51.2085,3.22493],[51.20846,3.22501],[51.20862,3.22633],[51.20838,3.22661],[51.2085,3.22712],[51.20797,3.2278],[51.20781,3.22759],[51.20735,3.22795],[51.207,3.22721],[51.20594,3.22569],[51.2059,3.22577],[51.20568,3.2254],[51.20527,3.22592],[51.20505,3.22551],[51.20493,3.22545],[51.20486,3.22518],[51.20433,3.22487],[51.20413,3.22432],[51.20306,3.22514],[51.20282,3.22449],[51.20248,3.22455],[51.20234,3.22466],[51.2023,3.22461],[51.20198,3.22503],[51.20175,3.22474],[51.2016,3.22468],[51.20173,3.22372],[51.20171,3.22331]],
  },
  {
    id: "w-brujas-jan-van-eyckplein-jeruzalemkerk-molinos",
    name: "Brujas: de la Jan van Eyckplein a los molinos por la Jeruzalemkerk",
    wiki: "Jan_van_Eyckplein",
    km: 1.45,
    visit: 40,
    desc: "Entre la Jan van Eyckplein y los molinos de viento Sint-Janshuismolen y Bonne-Chièremolen, el paseo pasa por la Spiegelrei, por la Sint-Annarei, por la Jeruzalemkerk, una iglesia con torre octogonal, y por la Kruisvest.",
    tip: "Para buscar tranquilidad conviene recorrer las callejuelas empedradas alejadas de las plazas principales.",
    desde: "Jan van Eyckplein",
    hasta: "Sint-Janshuismolen",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[51.21149,3.22597],[51.21175,3.22611],[51.21228,3.22786],[51.21205,3.22802],[51.21281,3.22954],[51.21245,3.23001],[51.2131,3.23119],[51.2122,3.23363],[51.21254,3.23867],[51.21317,3.23939],[51.21506,3.23793],[51.21551,3.23819]],
    traza: [[51.21149,3.22597],[51.21156,3.22619],[51.21175,3.22611],[51.21228,3.22786],[51.21205,3.22802],[51.21254,3.22912],[51.21281,3.22954],[51.21245,3.23001],[51.21253,3.22991],[51.21287,3.23087],[51.2131,3.23119],[51.21248,3.23263],[51.2122,3.23363],[51.21231,3.23468],[51.21227,3.2348],[51.21227,3.2364],[51.21249,3.2379],[51.21243,3.2383],[51.21257,3.23856],[51.21254,3.23867],[51.21317,3.23939],[51.21386,3.23869],[51.21506,3.23793],[51.21522,3.23799],[51.21536,3.23822],[51.21551,3.23819]],
  },
];
