// Paseos a pie de Bamberg. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/bamberg.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/bamberg.json.
export const PASEOS = [
  {
    id: "w-bamberg-altes-rathaus-dom-michelsberg",
    name: "Bamberg: del Altes Rathaus al Dom y a la abadía de Michelsberg",
    wiki: "Bamberg_Cathedral",
    km: 0.96,
    visit: 25,
    desc: "El paseo sale del Altes Rathaus, el antiguo ayuntamiento levantado en medio del río Regnitz, sigue hacia la colina de la catedral, con el Dom, la Alte Hofhaltung y la Neue Residenz, y termina en la abadía de Michelsberg.",
    tip: "El Altes Rathaus está sobre el río, así que conviene mirarlo también desde los puentes vecinos.",
    desde: "Altes Rathaus",
    hasta: "Abadía de Michelsberg",
    fuentes: ["Wikivoyage"],
    path: [[49.89149,10.88696],[49.89086,10.88453],[49.89122,10.88372],[49.89107,10.88292],[49.89074,10.88223],[49.89108,10.88142],[49.89071,10.87972],[49.89085,10.87907],[49.89107,10.87895],[49.891,10.87821],[49.89177,10.87807],[49.89256,10.8765]],
    traza: [[49.89149,10.88696],[49.89098,10.88534],[49.89086,10.88453],[49.89122,10.88372],[49.89097,10.88327],[49.89109,10.88307],[49.89107,10.88292],[49.89074,10.88223],[49.89072,10.88206],[49.89087,10.88189],[49.89108,10.88142],[49.89102,10.88105],[49.89076,10.88025],[49.89071,10.87972],[49.89085,10.87907],[49.89107,10.87895],[49.891,10.87821],[49.89165,10.87815],[49.89177,10.87807],[49.89259,10.8766],[49.89256,10.8765]],
  },
];
