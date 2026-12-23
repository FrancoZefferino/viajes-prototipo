// Paseos a pie de Santorini (Fira). Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/santorini.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/santorini.json.
export const PASEOS = [
  {
    id: "w-santorini-fira-imerovigli",
    name: "De Fira a Imerovigli por el borde de la caldera",
    wiki: "Santorini_caldera",
    km: 2.09,
    visit: 65,
    desc: "Entre la catedral de Fira e Imerovigli, por el sendero que sigue la cresta de la caldera: las Tres Campanas, Firostefani y las vistas sobre el volcán.",
    tip: "El sendero de Fira a Oia sigue la cresta del cráter, con vistas de la caldera a lo largo del camino; este paseo cubre la parte entre Fira e Imerovigli.",
    desde: "Catedral de la Candelaria",
    hasta: "Imerovigli",
    fuentes: ["Wikivoyage"],
    path: [[36.41694,25.43163],[36.42014,25.43091],[36.42014,25.43032],[36.42146,25.42925],[36.42178,25.42831],[36.42378,25.42818],[36.427,25.42872],[36.42912,25.42646],[36.43038,25.42599],[36.43119,25.42509],[36.43197,25.42393],[36.43185,25.42319]],
    traza: [[36.41694,25.43163],[36.41761,25.43164],[36.41824,25.43148],[36.41866,25.43146],[36.41877,25.43142],[36.41875,25.43133],[36.41949,25.43119],[36.42014,25.43091],[36.4201,25.43047],[36.42014,25.43032],[36.4203,25.43034],[36.42045,25.43022],[36.42075,25.42979],[36.42146,25.42925],[36.42151,25.42905],[36.42148,25.42866],[36.42178,25.42831],[36.42229,25.42832],[36.42239,25.42838],[36.42268,25.42826],[36.42378,25.42818],[36.42426,25.42851],[36.42475,25.42859],[36.42513,25.42881],[36.42586,25.42875],[36.42651,25.42884],[36.427,25.42872],[36.4276,25.4282],[36.42771,25.42796],[36.42861,25.42728],[36.42912,25.42646],[36.42938,25.42635],[36.42953,25.42644],[36.43038,25.42599],[36.43119,25.42509],[36.43197,25.42393],[36.43199,25.42365],[36.43185,25.42319]],
  },
  {
    id: "w-santorini-oia-castillo",
    name: "Oia: por el pueblo blanco hasta el castillo",
    wiki: "Oia,_Greece",
    km: 0.8,
    visit: 25,
    desc: "Entre la entrada de Oia y su castillo: las callecitas blancas del pueblo, la iglesia de la Anástasis y el castillo sobre el borde de la caldera.",
    tip: "Las casas blancas de Oia están encajadas en la roca volcánica, y sus cúpulas azules asoman sobre la bahía de Ammoudi.",
    desde: "Entrada de Oia",
    hasta: "Castillo de Oia",
    fuentes: ["Wikivoyage"],
    path: [[36.4612,25.37985],[36.46104,25.37923],[36.46124,25.37816],[36.46146,25.37787],[36.46122,25.37746],[36.46197,25.37719],[36.46195,25.37686],[36.46164,25.37604],[36.46152,25.37441],[36.4609,25.37399],[36.46063,25.37336],[36.46028,25.3731]],
    traza: [[36.4612,25.37985],[36.46109,25.37963],[36.46104,25.37923],[36.46118,25.37892],[36.46118,25.37868],[36.46125,25.37857],[36.46118,25.37841],[36.46125,25.37829],[36.46124,25.37816],[36.4614,25.37805],[36.46146,25.37787],[36.46122,25.37746],[36.46139,25.37729],[36.46156,25.37724],[36.46163,25.3774],[36.46197,25.37719],[36.46195,25.37686],[36.46185,25.37641],[36.46164,25.37604],[36.46152,25.37441],[36.46131,25.37413],[36.4609,25.37399],[36.46063,25.37336],[36.46043,25.37326],[36.46034,25.37309],[36.46028,25.3731]],
  },
];
