// Paseos a pie de Visby. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/visby.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/visby.json.
export const PASEOS = [
  {
    id: "w-visby-almedalen-catedral-klinten",
    name: "De Almedalen a la catedral y el barrio de Klinten",
    wiki: "Visby_Cathedral",
    km: 0.92,
    visit: 25,
    desc: "Entre el parque de Almedalen y el barrio de Klinten: Strandgatan, donde está el museo de Gotland, las ruinas de iglesias medievales y la catedral de Visby.",
    tip: "Klinten, antiguo barrio obrero, es un laberinto de casitas cubiertas de rosas con una buena vista sobre la parte baja de la ciudad.",
    desde: "Almedalen",
    hasta: "Klinten",
    fuentes: ["Wikivoyage"],
    path: [[57.64001,18.28991],[57.63908,18.29154],[57.64015,18.29285],[57.63998,18.29449],[57.64039,18.29457],[57.64035,18.29492],[57.64086,18.29558],[57.64066,18.29655],[57.64147,18.29748],[57.64102,18.29905],[57.64189,18.2996],[57.64197,18.29939]],
    traza: [[57.64001,18.28991],[57.63908,18.29154],[57.64015,18.29285],[57.64,18.29365],[57.6401,18.29372],[57.63998,18.29449],[57.64039,18.29457],[57.64035,18.29492],[57.64057,18.2952],[57.64063,18.29542],[57.64086,18.29558],[57.64066,18.29655],[57.64091,18.29664],[57.64147,18.29748],[57.64102,18.29905],[57.64189,18.2996],[57.64197,18.29939]],
  },
  {
    id: "w-visby-catedral-ruinas-muralla-norte",
    name: "De la catedral a la muralla norte entre iglesias en ruinas",
    wiki: "Visby_City_Wall",
    km: 1.11,
    visit: 30,
    desc: "Entre la catedral y la torre Jungfrutornet: las ruinas de las iglesias del Espíritu Santo y de San Nicolás, la puerta Norderport y la muralla medieval del norte.",
    tip: "La muralla de Visby, levantada en los siglos XIII y XIV, todavía conserva treinta y seis torres y tres puertas principales.",
    desde: "Catedral de Visby",
    hasta: "Torre Jungfrutornet",
    fuentes: ["Wikivoyage"],
    path: [[57.64145,18.29756],[57.64317,18.29882],[57.64318,18.29832],[57.64433,18.29886],[57.64446,18.29832],[57.64433,18.29886],[57.644,18.29879],[57.64469,18.30107],[57.64451,18.3005],[57.64574,18.2988],[57.64663,18.29645],[57.64627,18.29568]],
    traza: [[57.64145,18.29756],[57.64147,18.29748],[57.64193,18.29757],[57.64211,18.29806],[57.64317,18.29882],[57.64323,18.29865],[57.64318,18.29832],[57.64323,18.29865],[57.64377,18.29858],[57.644,18.29879],[57.64433,18.29886],[57.64446,18.29832],[57.64433,18.29886],[57.644,18.29879],[57.64421,18.29927],[57.64469,18.30107],[57.64451,18.3005],[57.64486,18.3003],[57.64574,18.2988],[57.64663,18.29645],[57.64666,18.29621],[57.64627,18.29568]],
  },
];
