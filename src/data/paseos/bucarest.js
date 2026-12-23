// Paseos a pie de Bucarest. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/bucarest.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/bucarest.json.
export const PASEOS = [
  {
    id: "w-bucarest-curtea-veche-ateneo",
    name: "Casco antiguo: de Curtea Veche al Ateneo Rumano",
    wiki: "Romanian_Athenaeum",
    km: 1.8,
    visit: 45,
    desc: "Entre Curtea Veche y el Ateneo Rumano, la gran sala de conciertos: las calles de Lipscani, la iglesia Stavropoleos y la Calea Victoriei.",
    tip: "El museo de Curtea Veche puede estar cerrado por obras. El barrio viejo es parte del corazón histórico que Ceaușescu no llegó a demoler.",
    desde: "Curtea Veche",
    hasta: "Ateneo Rumano",
    fuentes: ["Wikivoyage"],
    path: [[44.42986,26.10091],[44.43071,26.09837],[44.43188,26.09864],[44.43202,26.09983],[44.43236,26.09862],[44.43299,26.09884],[44.43346,26.09787],[44.4365,26.09787],[44.43713,26.09697],[44.43735,26.0976],[44.44038,26.09612],[44.44108,26.09752]],
    traza: [[44.42986,26.10091],[44.4299,26.10036],[44.43046,26.09882],[44.43054,26.09878],[44.43071,26.09837],[44.43188,26.09864],[44.43183,26.0998],[44.43202,26.09983],[44.43236,26.09862],[44.43246,26.09856],[44.43299,26.09884],[44.43308,26.09865],[44.43329,26.09849],[44.43346,26.09787],[44.43414,26.09824],[44.43448,26.09831],[44.43557,26.0979],[44.4365,26.09787],[44.43651,26.0978],[44.4372,26.0975],[44.43713,26.09697],[44.43722,26.09763],[44.43735,26.0976],[44.43807,26.09729],[44.43805,26.09719],[44.43824,26.09706],[44.4391,26.09693],[44.43985,26.0965],[44.4399,26.09662],[44.44038,26.09612],[44.44108,26.09752]],
  },
  {
    id: "w-bucarest-catedral-patriarcal-parlamento",
    name: "De la plaza Unirii al pie del Palacio del Parlamento",
    wiki: "Romanian_Patriarchal_Cathedral",
    km: 1.34,
    visit: 35,
    desc: "Entre la plaza Unirii y la plaza de la Constitución: el pie de la colina de la catedral patriarcal y, a la vista, el enorme Palacio del Parlamento.",
    tip: "El Palacio del Parlamento, empezado en los años 80 por orden de Ceaușescu, es uno de los edificios más grandes del mundo.",
    desde: "Plaza Unirii",
    hasta: "Plaza de la Constitución",
    fuentes: ["Wikivoyage"],
    path: [[44.4269,26.10312],[44.42666,26.10272],[44.4259,26.10333],[44.42639,26.09983],[44.42507,26.09731],[44.42544,26.09765],[44.42639,26.09625],[44.42671,26.09628],[44.42686,26.09315],[44.42729,26.09318],[44.42735,26.09251],[44.42766,26.09231]],
    traza: [[44.4269,26.10312],[44.42666,26.10272],[44.42601,26.10341],[44.4259,26.10333],[44.42598,26.10165],[44.4261,26.10116],[44.42625,26.10105],[44.42632,26.10083],[44.42619,26.10066],[44.42639,26.09983],[44.42507,26.09731],[44.42512,26.09739],[44.42523,26.09728],[44.42544,26.09765],[44.42633,26.09662],[44.42639,26.09625],[44.42671,26.09628],[44.42686,26.09315],[44.42729,26.09318],[44.42735,26.09251],[44.42746,26.09238],[44.42766,26.09231]],
  },
];
