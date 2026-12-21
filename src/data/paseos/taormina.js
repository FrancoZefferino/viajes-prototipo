// Paseos a pie de Taormina. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/taormina.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/taormina.json.
export const PASEOS = [
  {
    id: "w-taormina-teatro-corso-umberto",
    name: "Del Teatro Antiguo a la Porta Catania por el Corso Umberto",
    wiki: "Ancient_theatre_of_Taormina",
    km: 0.98,
    visit: 30,
    desc: "Del teatro griego a la puerta oeste de la ciudad: sigue por la Via Teatro Greco hasta el Palazzo Corvaja y recorre el Corso Umberto, la calle peatonal de Taormina, con la Piazza IX Aprile a mitad de camino, hasta la Porta Catania.",
    tip: "La Piazza IX Aprile tiene un balcón frente al Mediterráneo y al Etna: es un buen lugar para detenerse a mirar.",
    desde: "Teatro Antiguo",
    hasta: "Porta Catania",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[37.85256,15.29088],[37.8538,15.28851],[37.8539,15.28858],[37.85357,15.28805],[37.85212,15.28666],[37.85165,15.28574],[37.85115,15.28387],[37.85111,15.28174]],
    traza: [[37.85256,15.29088],[37.8538,15.28851],[37.8539,15.28858],[37.85378,15.28849],[37.85357,15.28805],[37.85278,15.28735],[37.85212,15.28666],[37.85165,15.28574],[37.85125,15.28441],[37.85115,15.28387],[37.85111,15.28174]],
  },
];
