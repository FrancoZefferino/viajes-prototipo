// Paseos a pie de Portofino. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/portofino.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/portofino.json.
export const PASEOS = [
  {
    id: "w-portofino-san-martino-castillo-faro",
    name: "De la iglesia de San Martino al castillo Brown y al faro",
    wiki: "Castello_Brown",
    km: 1.19,
    visit: 35,
    desc: "Un paseo de Portofino hacia la punta del promontorio: de la iglesia de San Martino, a un paso del puerto, a la iglesia de San Giorgio y al Castello Brown, y de ahí hasta el faro.",
    tip: "El Castello Brown es hoy sobre todo un museo con una vista muy buena del puerto y del Mediterráneo: conviene dejar un rato para asomarse.",
    desde: "Iglesia de San Martino",
    hasta: "Faro de Portofino",
    fuentes: ["Wikivoyage"],
    path: [[44.30383,9.20946],[44.30335,9.20979],[44.30268,9.20956],[44.30229,9.21029],[44.30158,9.2107],[44.30143,9.21329],[44.30164,9.21389],[44.30099,9.21487],[44.30112,9.21605],[44.29884,9.21799],[44.29893,9.21825],[44.29868,9.21852]],
    traza: [[44.30383,9.20946],[44.30388,9.20949],[44.30374,9.20966],[44.30363,9.2096],[44.30369,9.20947],[44.30342,9.20961],[44.30335,9.20979],[44.30302,9.20958],[44.30289,9.20973],[44.3028,9.20972],[44.30268,9.20956],[44.30229,9.21029],[44.30207,9.21034],[44.30158,9.2107],[44.3015,9.21103],[44.30156,9.2118],[44.30148,9.21204],[44.30156,9.21242],[44.30143,9.21329],[44.30164,9.21389],[44.30099,9.21487],[44.30112,9.21605],[44.30105,9.21622],[44.30091,9.21625],[44.30056,9.21668],[44.30022,9.21682],[44.2999,9.21726],[44.29884,9.21799],[44.29882,9.21817],[44.29894,9.2182],[44.29893,9.21825],[44.29881,9.21834],[44.29875,9.21853],[44.29868,9.21852]],
  },
];
