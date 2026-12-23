// Paseos a pie de Breslavia. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/breslavia.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/breslavia.json.
export const PASEOS = [
  {
    id: "w-breslavia-rynek-ostrow-tumski",
    name: "De la plaza del Mercado a la isla de la catedral",
    wiki: "Cathedral_Island,_Wrocław",
    km: 1.54,
    visit: 40,
    desc: "Entre la plaza del Mercado y la catedral, en Ostrów Tumski: el ayuntamiento, la plaza Nowy Targ, el mercado cubierto, la isla de la Arena y el puente Tumski.",
    tip: "En Ostrów Tumski, la isla de la catedral, los faroles se encienden a mano cada noche.",
    desde: "Plaza del Mercado",
    hasta: "Catedral de Breslavia",
    fuentes: ["Wikivoyage"],
    path: [[51.10965,17.03164],[51.1107,17.03237],[51.11027,17.03463],[51.11058,17.03491],[51.11048,17.03542],[51.11069,17.03626],[51.11098,17.03638],[51.11073,17.03887],[51.11332,17.0394],[51.11496,17.04077],[51.11424,17.04459],[51.11421,17.04583]],
    traza: [[51.10965,17.03164],[51.1107,17.03237],[51.11027,17.03463],[51.11035,17.03466],[51.11034,17.03479],[51.11058,17.03491],[51.11048,17.03542],[51.11069,17.03626],[51.11098,17.03638],[51.11081,17.0373],[51.11085,17.03748],[51.11074,17.03826],[51.11073,17.03887],[51.11084,17.03883],[51.11155,17.03902],[51.11162,17.03912],[51.1122,17.03926],[51.11219,17.03934],[51.11262,17.03936],[51.11261,17.03924],[51.11332,17.0394],[51.11345,17.03965],[51.11431,17.04031],[51.11475,17.04055],[51.11473,17.04061],[51.11496,17.04077],[51.11473,17.04166],[51.11468,17.04268],[51.11458,17.04327],[51.11424,17.04459],[51.11429,17.04468],[51.11419,17.04546],[51.11421,17.04583]],
  },
];
