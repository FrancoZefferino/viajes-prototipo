// Paseos a pie de Siracusa. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/siracusa.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/siracusa.json.
export const PASEOS = [
  {
    id: "w-siracusa-ortigia-maniace",
    name: "De Ortigia al Castello Maniace, pasando por la catedral",
    wiki: "Cathedral_of_Syracuse",
    km: 1.23,
    visit: 35,
    desc: "Por la isla de Ortigia, de las ruinas del Templo de Apolo, junto al puente, a la Piazza Duomo, con la catedral levantada sobre un templo griego, y de ahí por la iglesia de Santa Lucia alla Badia hasta la Fuente Aretusa y el Castello Maniace, en la punta de la isla.",
    tip: "La Fuente Aretusa es un estanque de agua dulce rodeado de papiros: un lugar tranquilo para hacer una pausa.",
    desde: "Templo de Apolo",
    hasta: "Castello Maniace",
    fuentes: ["Wikivoyage"],
    path: [[37.06372,15.2931],[37.06328,15.29312],[37.06329,15.29274],[37.06033,15.29322],[37.05805,15.29317],[37.05758,15.29291],[37.05726,15.29317],[37.05721,15.29281],[37.0554,15.29408],[37.05547,15.2943],[37.05464,15.29478],[37.0545,15.2952]],
    traza: [[37.06372,15.2931],[37.06371,15.29303],[37.06328,15.29312],[37.06329,15.29274],[37.06304,15.29287],[37.06301,15.29275],[37.06294,15.29275],[37.06159,15.29298],[37.0611,15.29315],[37.06033,15.29322],[37.0594,15.29312],[37.05872,15.2932],[37.05805,15.29317],[37.05758,15.29291],[37.05744,15.29295],[37.05726,15.29317],[37.05713,15.29293],[37.05721,15.29281],[37.05713,15.29293],[37.05716,15.293],[37.05668,15.29336],[37.05607,15.29361],[37.0554,15.29408],[37.05547,15.2943],[37.05464,15.29478],[37.05468,15.29506],[37.0545,15.2952]],
  },
];
