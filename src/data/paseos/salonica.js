// Paseos a pie de Salónica. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/salonica.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/salonica.json.
export const PASEOS = [
  {
    id: "w-salonica-torre-blanca-plaza-aristoteles",
    name: "Junto al mar: de la Torre Blanca a la plaza de Aristóteles",
    wiki: "White_Tower_of_Thessaloniki",
    km: 1.09,
    visit: 30,
    desc: "Entre la Torre Blanca y la plaza de Aristóteles, por la costanera de la avenida Niki: el mar de un lado y la plaza central de la ciudad.",
    tip: "La Torre Blanca, una fortificación que formó parte de las murallas, es el principal símbolo de la ciudad.",
    desde: "Torre Blanca",
    hasta: "Plaza de Aristóteles",
    fuentes: ["Wikivoyage"],
    path: [[40.62659,22.94857],[40.62641,22.94883],[40.62634,22.94874],[40.63071,22.94245],[40.63189,22.9404],[40.63209,22.94064],[40.63199,22.94081],[40.63243,22.94124]],
    traza: [[40.62659,22.94857],[40.62641,22.94883],[40.62634,22.94874],[40.63071,22.94245],[40.63189,22.9404],[40.63203,22.94049],[40.63199,22.94055],[40.63209,22.94064],[40.63199,22.94081],[40.63243,22.94124]],
  },
  {
    id: "w-salonica-rotonda-san-demetrio",
    name: "Romana y bizantina: de la Rotonda a San Demetrio",
    wiki: "Arch_of_Galerius_and_Rotunda",
    km: 1.93,
    visit: 50,
    desc: "Entre la Rotonda de Galerio y la basílica de San Demetrio: el arco de Galerio, la iglesia de Santa Sofía, la de la Acheiropoietos y el Foro romano.",
    tip: "El arco triunfal junto a la Rotonda celebra la victoria de Galerio sobre los persas sasánidas; Santa Sofía se inspira en la de Constantinopla.",
    desde: "Rotonda de Galerio",
    hasta: "Basílica de San Demetrio",
    fuentes: ["Wikivoyage"],
    path: [[40.63346,22.95328],[40.63356,22.95231],[40.63217,22.95155],[40.63302,22.94968],[40.63238,22.94726],[40.63298,22.94599],[40.63473,22.94764],[40.63531,22.94731],[40.63663,22.94479],[40.63737,22.94527],[40.63686,22.94622],[40.63862,22.94828]],
    traza: [[40.63346,22.95328],[40.63379,22.9527],[40.63361,22.95249],[40.63356,22.95231],[40.63325,22.95223],[40.633,22.95233],[40.63217,22.95155],[40.63255,22.95085],[40.63251,22.95082],[40.63258,22.95068],[40.63253,22.95063],[40.63302,22.94968],[40.63279,22.94786],[40.63242,22.9474],[40.63238,22.94726],[40.63239,22.94711],[40.63298,22.94599],[40.63312,22.94589],[40.63488,22.94736],[40.63473,22.94764],[40.63488,22.94736],[40.63531,22.94731],[40.63599,22.94601],[40.63593,22.94595],[40.63599,22.94583],[40.63663,22.94479],[40.63737,22.94527],[40.63686,22.94622],[40.63845,22.94768],[40.63828,22.94801],[40.63862,22.94828]],
  },
];
