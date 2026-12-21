// Paseos a pie de Asís. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/asis.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/asis.json.
export const PASEOS = [
  {
    id: "w-asis-san-rufino-san-francisco",
    name: "De San Rufino a la Basílica de San Francisco",
    wiki: "Basilica_of_Saint_Francis_of_Assisi",
    km: 1.15,
    visit: 35,
    desc: "El corazón de Asís de punta a punta: de la catedral de San Rufino a la plaza del Comune, con el templo romano de Minerva, y de ahí por las calles de tiendas hasta la basílica de San Francisco, en el extremo oeste del pueblo.",
    tip: "Dentro de la basílica no te vayas sin bajar a la iglesia inferior y a la tumba de san Francisco.",
    desde: "Catedral de San Rufino",
    hasta: "Basílica de San Francisco",
    fuentes: ["Wikivoyage"],
    path: [[43.07055,12.61798],[43.07112,12.61692],[43.07099,12.61653],[43.07101,12.6152],[43.07142,12.61366],[43.0713,12.61262],[43.07147,12.61196],[43.07358,12.6073],[43.07446,12.60636],[43.07458,12.60598]],
    traza: [[43.07055,12.61798],[43.07073,12.61779],[43.07112,12.61692],[43.07099,12.61653],[43.07099,12.61608],[43.07107,12.61568],[43.07101,12.6152],[43.07129,12.61446],[43.07123,12.61438],[43.07142,12.61366],[43.07144,12.61323],[43.0713,12.61262],[43.07147,12.61196],[43.07227,12.61001],[43.07238,12.60996],[43.07292,12.60858],[43.07358,12.6073],[43.07389,12.60688],[43.07436,12.60638],[43.07446,12.60636],[43.07447,12.60612],[43.07458,12.60598]],
  },
  {
    id: "w-asis-santa-clara-san-damian",
    name: "De San Francesco Piccolino a San Damián, por Santa Clara",
    wiki: "San_Damiano,_Assisi",
    km: 1.21,
    visit: 40,
    desc: "Del pequeño oratorio de San Francesco Piccolino, donde la leyenda dice que nació Francisco, a la basílica de Santa Clara, y de ahí fuera de las murallas, a media ladera, hasta la iglesita de San Damián.",
    tip: "La plaza frente a la basílica de Santa Clara tiene unas vistas muy lindas del valle.",
    desde: "Oratorio San Francesco Piccolino",
    hasta: "San Damián",
    fuentes: ["Wikivoyage"],
    path: [[43.07027,12.61578],[43.07006,12.61584],[43.06965,12.61678],[43.06933,12.61706],[43.06903,12.61678],[43.06933,12.61706],[43.06697,12.61938],[43.06685,12.61922],[43.06656,12.61943],[43.06532,12.61925],[43.06417,12.61841],[43.06159,12.618]],
    traza: [[43.07027,12.61578],[43.07016,12.61575],[43.07006,12.61584],[43.06965,12.61678],[43.06933,12.61706],[43.06921,12.61711],[43.06903,12.61678],[43.06921,12.61711],[43.06933,12.61706],[43.06697,12.61938],[43.06685,12.61922],[43.06656,12.61943],[43.0658,12.61923],[43.06532,12.61925],[43.06417,12.61841],[43.06262,12.61813],[43.06209,12.61812],[43.06164,12.61788],[43.06159,12.618]],
  },
];
