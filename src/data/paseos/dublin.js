// Paseos a pie de Dublín. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/dublin.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/dublin.json.
export const PASEOS = [
  {
    id: "w-dublin-trinity-castillo-san-patricio",
    name: "De Trinity College a la catedral de San Patricio",
    wiki: "Christ_Church_Cathedral,_Dublin",
    km: 1.66,
    visit: 45,
    desc: "Entre Trinity College y San Patricio: College Green, la calle Dame junto al castillo de Dublín y la catedral de Christ Church, una de las construcciones más antiguas de la ciudad.",
    tip: "Christ Church empezó como una iglesia de madera levantada por los vikingos hacia 1030; la de piedra es de la década de 1180.",
    desde: "Trinity College",
    hasta: "Catedral de San Patricio",
    fuentes: ["Wikivoyage"],
    path: [[53.34395,-6.25468],[53.34403,-6.25636],[53.34436,-6.25633],[53.34453,-6.26032],[53.34424,-6.2643],[53.34426,-6.26652],[53.34355,-6.26994],[53.34321,-6.27004],[53.34297,-6.27159],[53.34282,-6.27147],[53.34232,-6.2721],[53.33962,-6.27248]],
    traza: [[53.34395,-6.25468],[53.34403,-6.25636],[53.34436,-6.25633],[53.34448,-6.25941],[53.34439,-6.25964],[53.34447,-6.25966],[53.34442,-6.25996],[53.34448,-6.25998],[53.34445,-6.26028],[53.34453,-6.26023],[53.34453,-6.26032],[53.34435,-6.26201],[53.34424,-6.2643],[53.34426,-6.26652],[53.34417,-6.26725],[53.34411,-6.26723],[53.34407,-6.26765],[53.34399,-6.26762],[53.34355,-6.26994],[53.34352,-6.27001],[53.34321,-6.27004],[53.34326,-6.27026],[53.34308,-6.2707],[53.34297,-6.27159],[53.34282,-6.27147],[53.34267,-6.2717],[53.34269,-6.27178],[53.34232,-6.2721],[53.3421,-6.27221],[53.34035,-6.27221],[53.33962,-6.27248]],
  },
  {
    id: "w-dublin-aguja-puente-hapenny-temple-bar",
    name: "De la Aguja de Dublín a Temple Bar",
    wiki: "Ha'penny_Bridge",
    km: 0.85,
    visit: 20,
    desc: "Entre la Aguja de Dublín y Temple Bar: la calle O'Connell, con el correo del levantamiento de 1916, el río Liffey, el puente Ha'penny y la orilla sur.",
    tip: "El puente Ha'penny, un arco de hierro fundido, es el que aparece en las postales y las películas de Dublín.",
    desde: "Spire de Dublín",
    hasta: "Temple Bar",
    fuentes: ["Wikivoyage"],
    path: [[53.34978,-6.2604],[53.34706,-6.25899],[53.34702,-6.25926],[53.34743,-6.25949],[53.34655,-6.26324],[53.34561,-6.26284],[53.34553,-6.26421]],
    traza: [[53.34978,-6.2604],[53.34977,-6.26025],[53.34706,-6.25899],[53.34702,-6.25926],[53.34743,-6.25949],[53.34655,-6.26324],[53.34599,-6.26291],[53.34561,-6.26284],[53.34553,-6.26421]],
  },
];
