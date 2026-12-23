// Paseos a pie de Kaunas. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/kaunas.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/kaunas.json.
export const PASEOS = [
  {
    id: "w-kaunas-castillo-rotuse-vytautas",
    name: "El casco viejo: del castillo a Vytautas el Grande",
    wiki: "Kaunas_Castle",
    km: 0.9,
    visit: 25,
    desc: "Entre el castillo y la iglesia de Vytautas el Grande: la catedral, la plaza de la Rotušė con el ayuntamiento, llamado el «Cisne Blanco», y la casa de Perkūnas.",
    tip: "El castillo es el edificio más antiguo de Kaunas; hoy la torre redonda aloja una galería de arte.",
    desde: "Castillo de Kaunas",
    hasta: "Iglesia de Vytautas el Grande",
    fuentes: ["Wikivoyage"],
    path: [[54.89881,23.88624],[54.89852,23.88725],[54.89793,23.88735],[54.89771,23.88832],[54.89713,23.88803],[54.8969,23.88893],[54.8971,23.88815],[54.89732,23.88575],[54.89654,23.88519],[54.89608,23.88706],[54.89527,23.88642],[54.89511,23.88656]],
    traza: [[54.89881,23.88624],[54.89852,23.88725],[54.89825,23.88722],[54.89793,23.88735],[54.89771,23.88832],[54.89713,23.88803],[54.8969,23.88893],[54.8971,23.88815],[54.89702,23.88772],[54.89736,23.88601],[54.89732,23.88575],[54.89654,23.88519],[54.89608,23.88706],[54.89527,23.88642],[54.89522,23.88663],[54.89511,23.88656]],
  },
  {
    id: "w-kaunas-laisves-aleja-san-miguel",
    name: "Por Laisvės alėja hasta la cúpula de San Miguel",
    wiki: "Church_of_St._Michael_the_Archangel,_Kaunas",
    km: 1.99,
    visit: 50,
    desc: "Entre la calle Vilniaus y la iglesia de San Miguel Arcángel: toda la Laisvės alėja, la gran peatonal de Kaunas, con la cúpula de la iglesia en uno de sus extremos.",
    tip: "La iglesia de San Miguel, de estilo neobizantino, se inauguró en 1895 y remata la perspectiva de la Laisvės alėja.",
    desde: "Calle Vilniaus",
    hasta: "San Miguel Arcángel",
    fuentes: ["Wikivoyage"],
    path: [[54.89655,23.891],[54.89647,23.89293],[54.89673,23.8966],[54.89698,23.89807],[54.89781,23.90016],[54.89698,23.92078],[54.89672,23.92114]],
    traza: [[54.89655,23.891],[54.89647,23.89293],[54.89662,23.89566],[54.89673,23.8966],[54.89698,23.89807],[54.89781,23.90016],[54.89756,23.90642],[54.89751,23.90642],[54.89756,23.90642],[54.89698,23.92078],[54.8968,23.92093],[54.89672,23.92114]],
  },
];
