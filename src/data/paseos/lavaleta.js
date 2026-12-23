// Paseos a pie de La Valeta. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/lavaleta.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/lavaleta.json.
export const PASEOS = [
  {
    id: "w-lavaleta-puerta-republica-san-elmo",
    name: "La Valeta: de la puerta de la ciudad al fuerte San Elmo",
    wiki: "Fort_Saint_Elmo",
    km: 1.24,
    visit: 35,
    desc: "El eje de la ciudad, entre la fuente del Tritón y el fuerte San Elmo: la puerta de la ciudad, la calle República, el parlamento, la Concatedral de San Juan y la Casa Rocca Piccola.",
    tip: "La Concatedral de San Juan es poco llamativa por fuera y riquísima por dentro: entrá si podés.",
    desde: "Fuente del Tritón",
    hasta: "Fuerte San Elmo",
    fuentes: ["Wikivoyage"],
    path: [[35.89567,14.50804],[35.89597,14.50806],[35.89596,14.5088],[35.89828,14.51261],[35.8979,14.51297],[35.89824,14.51264],[35.9,14.51539],[35.8999,14.51548],[35.9,14.51539],[35.90124,14.51732],[35.90162,14.51763]],
    traza: [[35.89567,14.50804],[35.89597,14.50806],[35.89596,14.5088],[35.89828,14.51261],[35.8979,14.51297],[35.89824,14.51264],[35.9,14.51539],[35.8999,14.51548],[35.9,14.51539],[35.90124,14.51732],[35.90162,14.51763]],
  },
  {
    id: "w-lavaleta-castilla-barrakka",
    name: "De la fuente del Tritón a los jardines Barrakka",
    wiki: "Upper_Barrakka_Gardens",
    km: 1.22,
    visit: 35,
    desc: "Entre la fuente del Tritón y los jardines inferiores de Barrakka: el albergue de Castilla, los jardines superiores, con su vista del Gran Puerto, y las calles del lado del puerto.",
    tip: "El albergue de Castilla es hoy la oficina del primer ministro.",
    desde: "Fuente del Tritón",
    hasta: "Jardines Barrakka inferiores",
    fuentes: ["Wikivoyage"],
    path: [[35.89567,14.50804],[35.89597,14.50806],[35.89613,14.50935],[35.89536,14.51005],[35.8953,14.511],[35.89566,14.51155],[35.89501,14.51202],[35.89534,14.51172],[35.89626,14.51344],[35.89617,14.51358],[35.89755,14.51703],[35.89749,14.51781]],
    traza: [[35.89567,14.50804],[35.89597,14.50806],[35.89595,14.50878],[35.89616,14.50914],[35.89606,14.50922],[35.89613,14.50935],[35.89578,14.50966],[35.89574,14.50977],[35.89536,14.51005],[35.8953,14.511],[35.89542,14.51106],[35.89566,14.51155],[35.8956,14.51145],[35.89514,14.51195],[35.895,14.51196],[35.89501,14.51202],[35.895,14.51196],[35.89514,14.51195],[35.89534,14.51172],[35.89532,14.51192],[35.89626,14.51344],[35.89617,14.51358],[35.89709,14.51552],[35.89742,14.51679],[35.89755,14.51703],[35.89747,14.51718],[35.89762,14.51772],[35.89749,14.51781]],
  },
];
