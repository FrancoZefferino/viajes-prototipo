// Paseos a pie de Verona. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/verona.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/verona.json.
export const PASEOS = [
  {
    id: "w-verona-arena-scaligere",
    name: "De la Arena a las Arche Scaligere por la Piazza delle Erbe",
    wiki: "Verona_Arena",
    km: 1.12,
    visit: 30,
    desc: "Del anfiteatro romano al corazón medieval de Verona: sale de la Arena, sigue por la Via Mazzini, pasa por la Casa di Giulietta, cruza la Piazza delle Erbe, con la torre dei Lamberti, y la Piazza dei Signori, y termina en las Arche Scaligere.",
    tip: "En la Piazza delle Erbe mirá la torre Gardello, del siglo XIV, y la fuente: en tiempos romanos ahí estaba el foro.",
    desde: "Arena",
    hasta: "Arche Scaligere",
    fuentes: ["Wikivoyage"],
    path: [[45.43896,10.99437],[45.43951,10.99383],[45.43933,10.99336],[45.43957,10.99347],[45.44083,10.99506],[45.44194,10.99723],[45.44176,10.99744],[45.44201,10.99861],[45.44187,10.99827],[45.44287,10.99714],[45.44359,10.99791],[45.44369,10.99887]],
    traza: [[45.43896,10.99437],[45.43951,10.99383],[45.43929,10.99359],[45.43933,10.99336],[45.43957,10.99347],[45.43965,10.99366],[45.44083,10.99506],[45.44194,10.99723],[45.4418,10.99732],[45.44176,10.99744],[45.44204,10.99811],[45.44187,10.99827],[45.44201,10.99861],[45.44187,10.99827],[45.44287,10.99714],[45.443,10.99745],[45.44312,10.99734],[45.443,10.99745],[45.44304,10.99754],[45.44323,10.99733],[45.44359,10.99791],[45.44376,10.99827],[45.44351,10.99851],[45.44369,10.99887]],
  },
  {
    id: "w-verona-ponte-pietra-giusti",
    name: "Del Duomo al Giardino Giusti por el Ponte Pietra",
    wiki: "Ponte_Pietra_(Verona)",
    km: 1.88,
    visit: 50,
    desc: "Del Duomo a la otra orilla del Adigio: sale de la catedral, cruza el Ponte Pietra, pasa por el Teatro Romano, al pie de la colina, y llega al palacio y al jardín Giusti.",
    tip: "En el Giardino Giusti fijate en las máscaras que parecen escupir fuego, talladas en la ladera.",
    desde: "Duomo",
    hasta: "Giardino Giusti",
    fuentes: ["Wikivoyage"],
    path: [[45.4471,10.99707],[45.44694,10.99685],[45.44501,10.99914],[45.44553,10.99863],[45.44649,10.99997],[45.44735,10.99943],[45.44813,11.00053],[45.44788,11.00126],[45.44712,11.0016],[45.4462,11.0033],[45.44302,11.00635],[45.44365,11.00722]],
    traza: [[45.4471,10.99707],[45.44717,10.9972],[45.4471,10.99733],[45.44694,10.99685],[45.447,10.99711],[45.44501,10.99914],[45.44511,10.99935],[45.44501,10.99914],[45.44553,10.99863],[45.44598,10.99954],[45.44615,10.99975],[45.44649,10.99997],[45.44735,10.99943],[45.44813,11.00053],[45.44778,11.00091],[45.44789,11.00114],[45.44788,11.00126],[45.44743,11.00166],[45.44788,11.00126],[45.44789,11.00114],[45.44778,11.00091],[45.44712,11.0016],[45.44699,11.00179],[45.4468,11.00231],[45.44637,11.00293],[45.4462,11.0033],[45.44514,11.00442],[45.44302,11.00635],[45.44321,11.00681],[45.44326,11.00677],[45.44334,11.00695],[45.44342,11.00693],[45.44347,11.00704],[45.44356,11.00695],[45.44365,11.00722]],
  },
];
