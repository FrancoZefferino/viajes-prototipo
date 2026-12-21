// Paseos a pie de Hamburgo. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/hamburgo.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/hamburgo.json.
export const PASEOS = [
  {
    id: "w-hamburgo-rathaus-chilehaus-elbphilharmonie",
    name: "Hamburgo: del Rathaus a la Speicherstadt y la Elbphilharmonie",
    wiki: "Speicherstadt",
    km: 2.65,
    visit: 70,
    desc: "El paseo sale del Rathaus, el ayuntamiento, pasa por el Chilehaus, un edificio de oficinas de ladrillo, atraviesa la Speicherstadt, el barrio de antiguos depósitos junto a los canales, y termina en la Elbphilharmonie, sobre el puerto.",
    tip: "La Elbphilharmonie tiene una plaza desde la que se mira todo el puerto de Hamburgo.",
    desde: "Rathaus de Hamburgo",
    hasta: "Elbphilharmonie",
    fuentes: ["Wikivoyage"],
    path: [[53.55031,9.99314],[53.55002,9.99891],[53.54894,10.00143],[53.5472,10.00183],[53.54547,9.99472],[53.54496,9.99514],[53.54421,9.99308],[53.54339,9.99323],[53.54261,9.98486],[53.54159,9.98514],[53.54148,9.98338],[53.54142,9.98425]],
    traza: [[53.55031,9.99314],[53.55035,9.99321],[53.55023,9.9934],[53.55034,9.99361],[53.55024,9.99376],[53.55001,9.99388],[53.54998,9.99608],[53.55,9.99634],[53.55007,9.99631],[53.54996,9.99821],[53.55002,9.99891],[53.54941,9.99919],[53.54943,9.99932],[53.5495,9.9993],[53.54952,9.99946],[53.54944,9.99947],[53.54945,9.99972],[53.54894,10.00143],[53.54858,10.00146],[53.54859,10.00173],[53.54798,10.00176],[53.54798,10.0019],[53.54783,10.00198],[53.54771,10.00199],[53.54769,10.00176],[53.5476,10.00166],[53.5472,10.00183],[53.54716,10.00154],[53.54719,10.00097],[53.54687,10.00006],[53.54666,9.99921],[53.54638,9.99751],[53.54641,9.99739],[53.54547,9.99472],[53.54503,9.99517],[53.54496,9.99514],[53.54421,9.99308],[53.54339,9.99323],[53.54337,9.99289],[53.54331,9.9929],[53.54314,9.99025],[53.54297,9.99027],[53.54261,9.98486],[53.54251,9.98497],[53.54159,9.98514],[53.54148,9.98338],[53.54142,9.98341],[53.54128,9.98397],[53.5413,9.98425],[53.54142,9.98425]],
  },
  {
    id: "w-hamburgo-landungsbruecken-reeperbahn-beatles",
    name: "Hamburgo: de los Landungsbrücken a la Reeperbahn y la Beatles-Platz",
    wiki: "Reeperbahn",
    km: 1.52,
    visit: 40,
    desc: "El paseo sale del Rickmer Rickmers, un velero museo amarrado en los Landungsbrücken, sigue hacia St. Pauli, pasa por el Panoptikum, sobre la Reeperbahn, y termina en la Beatles-Platz, un homenaje a los Beatles.",
    tip: "La Reeperbahn es el centro de la vida nocturna de Hamburgo; conviene cuidar los objetos de valor porque hay carteristas.",
    desde: "Rickmer Rickmers",
    hasta: "Beatles-Platz",
    fuentes: ["Wikivoyage"],
    path: [[53.54455,9.97287],[53.54511,9.97185],[53.54574,9.96965],[53.54608,9.96978],[53.54637,9.9689],[53.54806,9.96869],[53.54804,9.96795],[53.54961,9.96737],[53.54914,9.96271],[53.54945,9.95842],[53.54962,9.95845],[53.54974,9.95725]],
    traza: [[53.54455,9.97287],[53.54486,9.97166],[53.54511,9.97185],[53.5455,9.97035],[53.54557,9.97039],[53.54572,9.9701],[53.54574,9.96965],[53.54608,9.96978],[53.54619,9.96913],[53.54637,9.96904],[53.54637,9.9689],[53.54806,9.96869],[53.54804,9.96795],[53.54855,9.96791],[53.54888,9.96749],[53.54961,9.96737],[53.54914,9.96271],[53.54918,9.96239],[53.54923,9.96235],[53.54926,9.96116],[53.54945,9.95842],[53.54962,9.95845],[53.54974,9.95725]],
  },
];
