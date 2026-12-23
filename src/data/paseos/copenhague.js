// Paseos a pie de Copenhague. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/copenhague.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/copenhague.json.
export const PASEOS = [
  {
    id: "w-copenhague-nyhavn-amalienborg-sirenita",
    name: "De Nyhavn a la Sirenita, pasando por Amalienborg",
    wiki: "Nyhavn",
    km: 2.19,
    visit: 55,
    desc: "Entre Nyhavn y la estatua de la Sirenita: las casas de colores del canal, la Iglesia de Mármol, las cuatro mansiones de Amalienborg, la fuente de Gefion y Kastellet.",
    tip: "La Sirenita, obra de Edvard Eriksen colocada en 1913, está inspirada en el cuento de Andersen; es una de las estatuas más fotografiadas.",
    desde: "Nyhavn",
    hasta: "La Sirenita",
    fuentes: ["Wikivoyage"],
    path: [[55.67998,12.58915],[55.68036,12.58772],[55.68069,12.588],[55.68087,12.58734],[55.6847,12.59056],[55.68478,12.5891],[55.68484,12.59006],[55.68405,12.59283],[55.68419,12.59337],[55.68888,12.59728],[55.68979,12.59884],[55.69293,12.59874]],
    traza: [[55.67998,12.58915],[55.68036,12.58772],[55.68069,12.588],[55.68087,12.58734],[55.6847,12.59056],[55.68484,12.59006],[55.68463,12.58987],[55.68461,12.58975],[55.68478,12.5891],[55.68461,12.58984],[55.68484,12.59006],[55.68409,12.59287],[55.68405,12.59283],[55.68428,12.59303],[55.68419,12.59337],[55.68888,12.59728],[55.68896,12.59763],[55.68942,12.59784],[55.68956,12.59833],[55.68967,12.59845],[55.68964,12.59874],[55.68979,12.59884],[55.69009,12.59893],[55.69093,12.59869],[55.69136,12.59887],[55.69181,12.59867],[55.69255,12.59884],[55.6926,12.59867],[55.69293,12.59874]],
  },
  {
    id: "w-copenhague-ayuntamiento-stroget-rosenborg",
    name: "De la plaza del Ayuntamiento al castillo de Rosenborg",
    wiki: "Rosenborg_Castle",
    km: 2.07,
    visit: 55,
    desc: "Entre la plaza del Ayuntamiento y el castillo de Rosenborg: la calle peatonal Strøget, la plaza Amagertorv, la Torre Redonda y los jardines del rey, Kongens Have.",
    tip: "Kongens Have, junto a Rosenborg, es el parque más concurrido de la ciudad: ideal para sentarse en el césped o hacer un picnic.",
    desde: "Plaza del Ayuntamiento",
    hasta: "Castillo de Rosenborg",
    fuentes: ["Wikivoyage"],
    path: [[55.67579,12.56926],[55.67604,12.56877],[55.67652,12.56945],[55.67861,12.57438],[55.67898,12.5797],[55.68045,12.57841],[55.68162,12.57488],[55.68348,12.57409],[55.6837,12.57441],[55.6841,12.57352],[55.68676,12.57736],[55.68635,12.57837]],
    traza: [[55.67579,12.56926],[55.67604,12.56877],[55.67652,12.56945],[55.67787,12.57243],[55.67861,12.57438],[55.67866,12.57484],[55.6786,12.57584],[55.67866,12.57763],[55.67898,12.5797],[55.67999,12.57903],[55.68045,12.57841],[55.68129,12.57584],[55.68141,12.57523],[55.68162,12.57488],[55.68224,12.57444],[55.68257,12.57434],[55.68275,12.57444],[55.68348,12.57409],[55.6837,12.57441],[55.6841,12.57352],[55.6843,12.5738],[55.68441,12.5737],[55.68465,12.574],[55.68462,12.57414],[55.6863,12.5765],[55.68676,12.57736],[55.68635,12.57837]],
  },
  {
    id: "w-copenhague-christiansborg-christianshavn-christiania",
    name: "Del palacio de Christiansborg a la Christiania",
    wiki: "Christiansborg_Palace",
    km: 1.68,
    visit: 45,
    desc: "Entre el palacio de Christiansborg y la ciudad libre de Christiania, cruzando el puerto: el barrio de Christianshavn, con sus canales y la iglesia de Nuestro Salvador.",
    tip: "Christiansborg reúne en un mismo edificio los tres poderes de Dinamarca: el ejecutivo, el legislativo y el judicial.",
    desde: "Palacio de Christiansborg",
    hasta: "Christiania",
    fuentes: ["Wikivoyage"],
    path: [[55.67704,12.58053],[55.67638,12.58185],[55.67663,12.58204],[55.67558,12.58444],[55.67509,12.58641],[55.67249,12.59122],[55.67292,12.59194],[55.6725,12.59276],[55.67285,12.59336],[55.67239,12.59427],[55.67413,12.59769],[55.67358,12.59967]],
    traza: [[55.67704,12.58053],[55.67683,12.58107],[55.67638,12.58185],[55.67663,12.58204],[55.67594,12.5837],[55.67575,12.5845],[55.67563,12.58446],[55.67578,12.58399],[55.67563,12.58446],[55.67558,12.58444],[55.67509,12.58641],[55.6735,12.58899],[55.67353,12.58903],[55.67265,12.5907],[55.67272,12.59083],[55.67249,12.59122],[55.67292,12.59194],[55.6725,12.59276],[55.67285,12.59336],[55.67239,12.59427],[55.6734,12.59597],[55.67338,12.5962],[55.67346,12.5966],[55.67413,12.59769],[55.67405,12.59854],[55.67358,12.59967]],
  },
];
