// Paseos a pie de Hallstatt. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/hallstatt.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/hallstatt.json.
export const PASEOS = [
  {
    id: "w-hallstatt-orilla-del-lago",
    name: "Hallstatt junto al lago: de Lahn al mirador de la postal",
    wiki: "Hallstatt",
    km: 0.93,
    visit: 30,
    desc: "El pueblo de punta a punta por la calle del lago: sale de Lahn, donde paran los buses y está el monumento a Francisco José I, sigue por la Seestraße, pasa frente al Museo de Hallstatt y llega a la Plaza del Mercado, con su columna de la Trinidad; después bordea la iglesia evangélica y sale al mirador de la foto de postal.",
    tip: "El centro es solo para peatones y buses. En el mirador entran en una sola foto el pueblo, el lago y las montañas; para uno más tranquilo, al sur de Lahn hay una isla con puente de madera desde la que se ven las montañas.",
    desde: "Lahn (monumento a Francisco José I)",
    hasta: "Mirador de la postal (Gosaumühlstraße)",
    fuentes: ["Wikivoyage"],
    path: [[47.55716,13.64712],[47.55763,13.64682],[47.55832,13.64698],[47.56106,13.64825],[47.56197,13.64948],[47.56249,13.64946],[47.56316,13.64903],[47.5643,13.6493],[47.5646,13.64994]],
    traza: [[47.55716,13.64712],[47.55743,13.64687],[47.55763,13.64682],[47.55832,13.64698],[47.56004,13.64769],[47.56106,13.64825],[47.56128,13.64868],[47.56142,13.64876],[47.56197,13.64948],[47.56249,13.64946],[47.56243,13.64945],[47.56316,13.64903],[47.56369,13.64924],[47.5643,13.6493],[47.56448,13.64953],[47.5646,13.64994]],
  },
];
