// Paseos a pie de La Spezia. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/laspezia.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/laspezia.json.
export const PASEOS = [
  {
    id: "w-laspezia-castillo-prione-naval",
    name: "Del castillo de San Giorgio al Museo Naval, por la Via del Prione",
    wiki: "Technical_Naval_Museum_at_La_Spezia",
    km: 1.05,
    visit: 25,
    desc: "Del Castello di San Giorgio, el edificio militar más antiguo de la ciudad, a la Via del Prione, en el centro de La Spezia, y de ahí hacia el mar, hasta el Museo Técnico Naval y el monumento a Garibaldi.",
    tip: "La iglesia del Sacro Cuore queda justo debajo del castillo: conviene verla antes de bajar hacia el centro.",
    desde: "Castello San Giorgio",
    hasta: "Monumento a Garibaldi",
    fuentes: ["Wikivoyage"],
    path: [[44.10648,9.82194],[44.10617,9.82172],[44.10621,9.82111],[44.10585,9.8211],[44.10538,9.82028],[44.10401,9.82175],[44.10246,9.82035],[44.10214,9.82086],[44.10162,9.82029],[44.10259,9.82144],[44.10206,9.82245],[44.10216,9.8228]],
    traza: [[44.10648,9.82194],[44.10627,9.82186],[44.10617,9.82172],[44.10614,9.82142],[44.10627,9.82125],[44.10621,9.82111],[44.10585,9.8211],[44.10538,9.82028],[44.10459,9.82101],[44.10401,9.82175],[44.10344,9.82102],[44.10331,9.8212],[44.10305,9.82087],[44.10246,9.82035],[44.10214,9.82086],[44.10162,9.82029],[44.10207,9.82075],[44.10259,9.82144],[44.1025,9.82159],[44.10255,9.82165],[44.10206,9.82245],[44.10221,9.82264],[44.10216,9.8228]],
  },
];
