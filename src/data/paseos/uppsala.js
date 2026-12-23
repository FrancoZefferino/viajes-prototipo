// Paseos a pie de Uppsala. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/uppsala.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/uppsala.json.
export const PASEOS = [
  {
    id: "w-uppsala-linneo-catedral-castillo",
    name: "Del jardín de Linneo al castillo por la catedral",
    wiki: "Uppsala_Cathedral",
    km: 1.3,
    visit: 35,
    desc: "Entre el jardín de Linneo y el castillo de Uppsala: el río Fyris, el museo regional en el viejo molino, la catedral gótica, el Gustavianum y la colina del castillo.",
    tip: "La catedral gótica tardó siglo y medio en construirse, de 1272 a 1435; su torre norte guarda una colección con objetos de coronaciones.",
    desde: "Jardín de Linneo",
    hasta: "Castillo de Uppsala",
    fuentes: ["Wikivoyage"],
    path: [[59.8618,17.63301],[59.86032,17.63375],[59.8595,17.63201],[59.85901,17.63277],[59.85829,17.63187],[59.85698,17.63209],[59.8556,17.63367],[59.85475,17.63362],[59.85447,17.63522],[59.85352,17.63638],[59.85314,17.6363],[59.85311,17.63492]],
    traza: [[59.8618,17.63301],[59.86147,17.63352],[59.86124,17.633],[59.86032,17.63375],[59.8595,17.63201],[59.85941,17.63219],[59.85927,17.63203],[59.85901,17.63277],[59.85829,17.63187],[59.85698,17.63209],[59.85664,17.63246],[59.85619,17.63259],[59.85561,17.63342],[59.8556,17.63367],[59.85517,17.63342],[59.85497,17.63343],[59.85475,17.63362],[59.85453,17.63433],[59.85447,17.63522],[59.85416,17.63574],[59.85352,17.63638],[59.8532,17.63642],[59.85314,17.6363],[59.85288,17.63512],[59.85311,17.63492]],
  },
];
