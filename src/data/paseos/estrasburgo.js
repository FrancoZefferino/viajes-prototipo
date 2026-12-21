// Paseos a pie de Estrasburgo. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/estrasburgo.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/estrasburgo.json.
export const PASEOS = [
  {
    id: "w-estrasburgo-rohan-catedral-petite-france",
    name: "Estrasburgo: del Palais Rohan a la Petite France por la catedral",
    wiki: "Strasbourg_Cathedral",
    km: 1.46,
    visit: 40,
    desc: "Se arranca en la plaza de la catedral, junto al Palais Rohan, se cruza el centro por la Place Kléber y se sigue hasta los Ponts Couverts y el Barrage Vauban, sobre los canales de la Petite France.",
    tip: "El Barrage Vauban tiene una terraza en el techo con vistas a los Ponts Couverts y al barrio de la Petite France.",
    desde: "Place de la Cathédrale",
    hasta: "Barrage Vauban",
    fuentes: ["Wikivoyage"],
    path: [[48.5815,7.7502],[48.5816,7.74841],[48.58347,7.74674],[48.58327,7.7451],[48.58295,7.74403],[48.58131,7.7426],[48.58157,7.74154],[48.5805,7.74189],[48.57988,7.73948],[48.57954,7.73973],[48.5791,7.73876],[48.5795,7.73815]],
    traza: [[48.5815,7.7502],[48.58157,7.75014],[48.58129,7.74946],[48.58163,7.7491],[48.58154,7.74893],[48.58165,7.74881],[48.58154,7.74863],[48.58161,7.74855],[48.5816,7.74841],[48.58212,7.74773],[48.58274,7.7471],[48.58347,7.74674],[48.58327,7.7451],[48.5831,7.74516],[48.58295,7.74403],[48.58175,7.74307],[48.58131,7.7426],[48.58132,7.74222],[48.58157,7.74154],[48.58111,7.74151],[48.5805,7.74189],[48.58015,7.74053],[48.57995,7.74004],[48.57982,7.73952],[48.57988,7.73948],[48.57954,7.73973],[48.5791,7.73876],[48.5795,7.73815]],
  },
  {
    id: "w-estrasburgo-republica-orangerie-europa",
    name: "Estrasburgo: de la Place de la République al Parc de l'Orangerie",
    wiki: "Place_de_la_République,_Strasbourg",
    km: 2.19,
    visit: 55,
    desc: "De la Place de la République, rodeada de edificios públicos neoclásicos, por la Allée de la Robertsau hasta el Parc de l'Orangerie, el parque clásico de la ciudad.",
    tip: "El Parc de l'Orangerie tiene un pequeño zoológico y un buen patio de juegos, útil si se camina con chicos.",
    desde: "Place de la République",
    hasta: "Parc de l'Orangerie",
    fuentes: ["Wikivoyage"],
    path: [[48.58734,7.75399],[48.58682,7.75481],[48.58577,7.75927],[48.58667,7.76131],[48.58637,7.76217],[48.58659,7.76334],[48.58785,7.76479],[48.58778,7.76519],[48.59239,7.77032],[48.59246,7.77268],[48.5916,7.7748],[48.5919,7.77601]],
    traza: [[48.58734,7.75399],[48.58716,7.75459],[48.58706,7.75456],[48.587,7.75474],[48.58689,7.75465],[48.58682,7.75481],[48.58687,7.75492],[48.58684,7.755],[48.58691,7.75505],[48.58688,7.75518],[48.58584,7.75877],[48.58591,7.75881],[48.58577,7.75927],[48.58615,7.76026],[48.58667,7.76131],[48.58653,7.76196],[48.58642,7.76202],[48.58637,7.76217],[48.5864,7.76236],[48.58659,7.7625],[48.58651,7.76279],[48.58659,7.76334],[48.58785,7.76479],[48.58792,7.76491],[48.58781,7.76513],[48.58795,7.76529],[48.58781,7.76513],[48.58778,7.76519],[48.58918,7.76684],[48.58922,7.76677],[48.59019,7.76789],[48.59014,7.76797],[48.59094,7.76891],[48.59229,7.77011],[48.59239,7.77032],[48.59252,7.77155],[48.59246,7.77268],[48.59204,7.7737],[48.59177,7.77417],[48.5916,7.7748],[48.59169,7.77547],[48.59193,7.77596],[48.5919,7.77601]],
  },
];
