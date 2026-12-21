// Paseos a pie de Padua. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/padua.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/padua.json.
export const PASEOS = [
  {
    id: "w-padua-scrovegni-piazze",
    name: "De la Capilla Scrovegni a las plazas del centro de Padua",
    wiki: "Scrovegni_Chapel",
    km: 1.22,
    visit: 30,
    desc: "De los frescos de Giotto al corazón de Padua: sale de la Capilla de los Scrovegni, pasa por el Caffè Pedrocchi y el Palazzo del Bo, y llega a la Piazza dei Signori por las plazas del mercado, junto al Palazzo della Ragione.",
    tip: "La Capilla de los Scrovegni queda al norte del centro, no lejos de las estaciones de tren y de buses: es fácil sumarla al llegar a la ciudad.",
    desde: "Capilla Scrovegni",
    hasta: "Piazza dei Signori",
    fuentes: ["Wikivoyage"],
    path: [[45.4119,11.87945],[45.41132,11.87937],[45.41099,11.87883],[45.41035,11.87898],[45.41023,11.87821],[45.40926,11.87767],[45.40707,11.87695],[45.4069,11.87723],[45.40695,11.8757],[45.40762,11.87287],[45.40789,11.87292],[45.4078,11.87353]],
    traza: [[45.4119,11.87945],[45.41181,11.87922],[45.41159,11.87944],[45.41132,11.87937],[45.41112,11.87917],[45.41099,11.87883],[45.41035,11.87898],[45.41023,11.87821],[45.40957,11.87805],[45.40956,11.87796],[45.40932,11.87784],[45.40926,11.87767],[45.40887,11.87769],[45.40795,11.87743],[45.40781,11.87737],[45.40784,11.87725],[45.40781,11.87737],[45.40707,11.87695],[45.40699,11.87728],[45.4069,11.87723],[45.40699,11.87728],[45.40707,11.87695],[45.40691,11.87689],[45.40695,11.8757],[45.40722,11.87578],[45.40719,11.87527],[45.40732,11.87529],[45.40727,11.87465],[45.40737,11.87466],[45.40762,11.87287],[45.40789,11.87292],[45.4078,11.87353]],
  },
  {
    id: "w-padua-santo-prato",
    name: "De la Basílica del Santo al Prato della Valle",
    wiki: "Prato_della_Valle",
    km: 1.37,
    visit: 35,
    desc: "Del santuario más visitado de Padua al Orto Botanico, el jardín botánico más antiguo del mundo todavía en funcionamiento, y a la enorme plaza del Prato della Valle, rodeada por un canal con estatuas.",
    tip: "En la plaza frente a la basílica está el Oratorio de San Giorgio, con frescos de dos discípulos de Giotto y casi siempre sin gente: se puede mirar sin apuro.",
    desde: "Basílica del Santo",
    hasta: "Prato della Valle",
    fuentes: ["Wikivoyage"],
    path: [[45.40137,11.88053],[45.40121,11.87975],[45.40002,11.87991],[45.39959,11.87972],[45.39975,11.87854],[45.39833,11.87875],[45.39816,11.87823],[45.39703,11.87881],[45.39671,11.87978],[45.39676,11.87776],[45.39777,11.87441],[45.39896,11.87506]],
    traza: [[45.40137,11.88053],[45.40121,11.87975],[45.40097,11.87983],[45.40087,11.87967],[45.40002,11.87991],[45.39977,11.87987],[45.39959,11.87972],[45.39955,11.87964],[45.39977,11.87907],[45.39975,11.87854],[45.39833,11.87875],[45.39816,11.87823],[45.39703,11.87881],[45.39683,11.8797],[45.39672,11.87966],[45.39671,11.87978],[45.39682,11.87892],[45.39686,11.87794],[45.39676,11.87776],[45.39777,11.87441],[45.39896,11.87506]],
  },
];
