// Paseos a pie de Windsor. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/windsor.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/windsor.json.
export const PASEOS = [
  {
    id: "w-windsor-eton-puente-castillo",
    name: "De Eton al Castillo de Windsor por el puente",
    wiki: "Windsor_Castle",
    km: 0.99,
    visit: 25,
    desc: "Entre Eton y el Castillo de Windsor, por la calle principal de Eton, el puente peatonal sobre el Támesis y Thames Street, al pie de las murallas del castillo.",
    tip: "El Castillo de Windsor es el castillo habitado más grande y más antiguo del mundo, y sigue siendo una residencia oficial de la realeza.",
    desde: "Calle principal de Eton",
    hasta: "Castillo de Windsor",
    fuentes: ["Wikivoyage"],
    path: [[51.49029,-0.60947],[51.48631,-0.60877],[51.4846,-0.60711],[51.48356,-0.60851],[51.4826,-0.60763],[51.48271,-0.6069]],
    traza: [[51.49029,-0.60947],[51.48631,-0.60877],[51.48488,-0.60728],[51.4846,-0.60711],[51.48376,-0.60841],[51.48356,-0.60851],[51.4826,-0.60763],[51.48271,-0.6069]],
  },
  {
    id: "w-windsor-guildhall-long-walk",
    name: "La Long Walk: del Guildhall hacia el Copper Horse",
    wiki: "Windsor_Guildhall",
    km: 4.15,
    visit: 110,
    desc: "Entre el Guildhall y el tramo sur de la Long Walk, por Park Street y la gran avenida que atraviesa el Windsor Great Park desde el castillo hacia la estatua del Copper Horse.",
    tip: "Del Guildhall se cuenta que los concejales exigieron columnas y que Christopher Wren las dejó sin tocar el techo, para mostrar que no sostenían nada.",
    desde: "Guildhall de Windsor",
    hasta: "Tramo sur de la Long Walk",
    fuentes: ["Wikivoyage"],
    path: [[51.4822,-0.60727],[51.482,-0.6069],[51.48224,-0.60604],[51.48168,-0.60562],[51.48094,-0.6055],[51.48025,-0.60364],[51.4467,-0.60904]],
    traza: [[51.4822,-0.60727],[51.48224,-0.60731],[51.48228,-0.60721],[51.482,-0.6069],[51.48224,-0.60604],[51.48168,-0.60562],[51.48094,-0.6055],[51.48032,-0.60397],[51.48025,-0.60364],[51.4467,-0.60904]],
  },
];
