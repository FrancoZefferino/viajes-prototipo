// Paseos a pie de Vilna. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/vilna.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/vilna.json.
export const PASEOS = [
  {
    id: "w-vilna-puerta-aurora-ayuntamiento-pilies-catedral",
    name: "De la Puerta de la Aurora a la catedral de Vilna",
    wiki: "Pilies_Street",
    km: 1.57,
    visit: 40,
    desc: "Entre la Puerta de la Aurora y la catedral: las calles del casco antiguo, la iglesia de San Casimiro, la plaza del ayuntamiento y la calle Pilies.",
    tip: "La Puerta de la Aurora es la única que queda de las nueve puertas de la antigua muralla; encima hay una capilla con un ícono de la Virgen.",
    desde: "Puerta de la Aurora",
    hasta: "Catedral de Vilna",
    fuentes: ["Wikivoyage"],
    path: [[54.67404,25.28957],[54.67531,25.28916],[54.67774,25.28774],[54.67782,25.28847],[54.67774,25.28774],[54.67836,25.28749],[54.68145,25.28916],[54.68414,25.28948],[54.68477,25.28945],[54.6849,25.28906],[54.68612,25.28857],[54.68618,25.28788]],
    traza: [[54.67404,25.28957],[54.67531,25.28916],[54.67561,25.28899],[54.67621,25.28834],[54.6766,25.28819],[54.67667,25.28841],[54.67677,25.28818],[54.67774,25.28774],[54.67782,25.28847],[54.67774,25.28774],[54.67834,25.28766],[54.67836,25.28749],[54.67972,25.28804],[54.67995,25.28826],[54.68145,25.28916],[54.68295,25.28919],[54.68414,25.28948],[54.68477,25.28945],[54.68489,25.28929],[54.6849,25.28906],[54.68537,25.28896],[54.6859,25.28868],[54.68589,25.2886],[54.68612,25.28857],[54.68618,25.28788]],
  },
  {
    id: "w-vilna-catedral-santa-ana-uzupis",
    name: "De la catedral a la república bohemia de Užupis",
    wiki: "Church_of_St._Anne,_Vilnius",
    km: 0.92,
    visit: 25,
    desc: "Entre la catedral y el barrio de Užupis, al otro lado del río: la calle Pilies, la pequeña iglesia gótica de Santa Ana y la república bohemia.",
    tip: "Santa Ana, en estilo gótico flamígero, se terminó hacia 1500 y casi no cambió desde entonces; «Užupis» quiere decir «al otro lado del río».",
    desde: "Catedral de Vilna",
    hasta: "Užupis",
    fuentes: ["Wikivoyage"],
    path: [[54.68618,25.28788],[54.68612,25.28857],[54.6849,25.28906],[54.68477,25.28945],[54.68414,25.28948],[54.68387,25.29082],[54.68309,25.29247],[54.68317,25.29295],[54.68202,25.29299],[54.68143,25.29434],[54.68046,25.29516]],
    traza: [[54.68618,25.28788],[54.68612,25.28857],[54.68589,25.2886],[54.6859,25.28868],[54.68537,25.28896],[54.6849,25.28906],[54.68489,25.28929],[54.68477,25.28945],[54.68414,25.28948],[54.68412,25.28983],[54.68387,25.29082],[54.68319,25.29215],[54.68309,25.29247],[54.68308,25.29284],[54.68318,25.29284],[54.68317,25.29295],[54.68202,25.29299],[54.68176,25.29336],[54.68175,25.29371],[54.68143,25.29434],[54.68046,25.29516]],
  },
];
