// Paseos a pie de Liubliana. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/liubliana.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/liubliana.json.
export const PASEOS = [
  {
    id: "w-liubliana-dragones-triple-puente-congreso",
    name: "Por el Ljubljanica: del puente de los Dragones al Congreso",
    wiki: "Dragon_Bridge_(Ljubljana)",
    km: 1.05,
    visit: 25,
    desc: "Entre el puente de los Dragones y la plaza del Congreso: el mercado central, el Triple Puente, el ayuntamiento y el puente de los Zapateros, junto al Ljubljanica.",
    tip: "En la plaza del Congreso, en 1988, hubo la primera manifestación libre, comienzo de la primavera eslovena.",
    desde: "Puente de los Dragones",
    hasta: "Plaza del Congreso",
    fuentes: ["Wikivoyage"],
    path: [[46.05215,14.51022],[46.05173,14.51041],[46.05095,14.50633],[46.05109,14.50624],[46.05014,14.50696],[46.04958,14.50649],[46.04847,14.50618],[46.0484,14.50537],[46.04935,14.50518],[46.04944,14.50455],[46.0496,14.50459],[46.04991,14.50366]],
    traza: [[46.05215,14.51022],[46.05173,14.51041],[46.05156,14.5093],[46.05095,14.50633],[46.05109,14.50624],[46.05014,14.50696],[46.04958,14.50649],[46.04847,14.50618],[46.04845,14.50574],[46.04839,14.50576],[46.04836,14.50562],[46.0484,14.50537],[46.04881,14.50521],[46.04935,14.50518],[46.04944,14.50455],[46.0496,14.50459],[46.04979,14.50361],[46.04991,14.50366]],
  },
  {
    id: "w-liubliana-preseren-parque-tivoli",
    name: "De la plaza Prešeren al parque Tivoli",
    wiki: "Tivoli_City_Park",
    km: 0.98,
    visit: 25,
    desc: "Entre la plaza Prešeren y el parque Tivoli, el principal de la ciudad: el Triple Puente, la Ópera, el Museo Nacional de Eslovenia y el Museo de Arte Moderno.",
    tip: "La estatua de la plaza es de France Prešeren (1800-1849), el poeta nacional esloveno.",
    desde: "Plaza Prešeren",
    hasta: "Parque Tivoli",
    fuentes: ["Wikivoyage"],
    path: [[46.05139,14.50592],[46.0511,14.50545],[46.05186,14.50275],[46.05247,14.49921],[46.05264,14.49927],[46.0529,14.49814],[46.05337,14.49856],[46.05336,14.49885],[46.05394,14.49632]],
    traza: [[46.05139,14.50592],[46.0511,14.50545],[46.0515,14.50429],[46.05186,14.50275],[46.052,14.50204],[46.05195,14.50201],[46.05255,14.49925],[46.05247,14.49921],[46.05264,14.49927],[46.0529,14.49814],[46.05337,14.49856],[46.05331,14.49883],[46.05336,14.49885],[46.05394,14.49632]],
  },
];
