// Paseos a pie de Kotor. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/kotor.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/kotor.json.
export const PASEOS = [
  {
    id: "w-kotor-plaza-de-armas-dobrota",
    name: "De la ciudad vieja de Kotor a Dobrota",
    wiki: "Kotor_Cathedral",
    km: 1.91,
    visit: 55,
    desc: "Entre la plaza de Armas de la ciudad vieja y el Aquarium Boka, en Dobrota: la catedral de San Trifón, la iglesia de San Lucas y el camino junto a la bahía.",
    tip: "La catedral de San Trifón, románica y gótica, guarda las reliquias del santo patrono de Kotor y se reconstruyó después de varios terremotos.",
    desde: "Plaza de Armas",
    hasta: "Aquarium Boka",
    fuentes: ["Wikivoyage"],
    path: [[42.42489,18.76977],[42.42431,18.77143],[42.4255,18.77132],[42.42601,18.77216],[42.42691,18.77204],[42.42704,18.76963],[42.42836,18.76977],[42.42846,18.76911],[42.4304,18.76761],[42.43419,18.76695],[42.43557,18.76593],[42.43626,18.76464]],
    traza: [[42.42489,18.76977],[42.42479,18.76981],[42.4248,18.76992],[42.42473,18.76997],[42.4247,18.77035],[42.42458,18.7708],[42.42462,18.77083],[42.42453,18.77108],[42.4244,18.77115],[42.42431,18.77143],[42.42443,18.77155],[42.4246,18.77141],[42.4248,18.77142],[42.42501,18.77127],[42.4255,18.77132],[42.42563,18.77196],[42.42601,18.77216],[42.42666,18.77213],[42.42666,18.77202],[42.42691,18.77204],[42.42704,18.76963],[42.42793,18.76982],[42.42836,18.76977],[42.42846,18.76911],[42.42874,18.76908],[42.4296,18.76816],[42.4304,18.76761],[42.43096,18.76769],[42.43156,18.76743],[42.43238,18.76733],[42.43315,18.76741],[42.43419,18.76695],[42.43557,18.76593],[42.43606,18.76481],[42.43626,18.76464]],
  },
];
