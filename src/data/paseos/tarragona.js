// Paseos a pie de Tarragona. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/tarragona.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/tarragona.json.
export const PASEOS = [
  {
    id: "w-tarragona-balco-anfiteatro-circo-catedral",
    name: "Tarragona: del Balcó al Anfiteatro, el Circo y la Catedral",
    wiki: "Tarragona_Amphitheatre",
    km: 1.05,
    visit: 25,
    desc: "Se parte del Balcó del Mediterrani, el mirador al final de la Rambla, y se sigue hasta el anfiteatro romano, que mira al mar; después viene el circo romano y, por las calles de la ciudad vieja, la catedral.",
    tip: "El anfiteatro queda junto al mar, muy cerca del Balcó; en el circo se pueden recorrer algunos pasadizos y bóvedas del subsuelo.",
    desde: "Balcó del Mediterrani",
    hasta: "Catedral de Tarragona",
    fuentes: ["Wikivoyage"],
    path: [[41.11373,1.25645],[41.11438,1.2577],[41.11427,1.25789],[41.11483,1.25813],[41.11493,1.25871],[41.11546,1.25814],[41.11562,1.2576],[41.11551,1.25711],[41.11578,1.25651],[41.11632,1.25696],[41.11676,1.25597],[41.11866,1.25782]],
    traza: [[41.11373,1.25645],[41.11415,1.25727],[41.11413,1.25743],[41.11424,1.25744],[41.11421,1.25752],[41.11432,1.25755],[41.11438,1.2577],[41.11427,1.25789],[41.11462,1.25793],[41.11483,1.25813],[41.11499,1.25846],[41.11498,1.25869],[41.11493,1.25871],[41.11488,1.25859],[41.11493,1.25871],[41.11498,1.25869],[41.11496,1.25849],[41.11546,1.25814],[41.11541,1.25802],[41.1155,1.25796],[41.11547,1.25786],[41.11558,1.2578],[41.11557,1.25766],[41.11562,1.2576],[41.11563,1.25739],[41.11552,1.25727],[41.11551,1.25711],[41.11574,1.25661],[41.1158,1.25681],[41.11574,1.25661],[41.11578,1.25651],[41.11582,1.25648],[41.11615,1.25675],[41.11632,1.25696],[41.11676,1.25597],[41.11711,1.25618],[41.11716,1.25649],[41.11848,1.25757],[41.11869,1.25777],[41.11866,1.25782]],
  },
  {
    id: "w-tarragona-roser-castellarnau-sant-antoni",
    name: "Tarragona: del Portal del Roser a Sant Antoni por el casco antiguo",
    wiki: "Tarragona_Cathedral",
    km: 0.98,
    visit: 25,
    desc: "Se arranca en el Portal del Roser, la puerta noroeste de la ciudad vieja, y se cruza el casco antiguo por la Casa Castellarnau y la plaza de la catedral hasta el Portal de Sant Antoni, donde queda la Casa Canals. Fuera del Portal del Roser empieza el Passeig Arqueològic, el sendero sobre las murallas, que este recorrido no incluye.",
    tip: "La Casa Canals, junto al Portal de Sant Antoni, es una mansión decorada al estilo recargado del siglo XIX.",
    desde: "Portal del Roser",
    hasta: "Portal de Sant Antoni",
    fuentes: ["Wikivoyage"],
    path: [[41.11847,1.25489],[41.11806,1.25458],[41.11734,1.25665],[41.11671,1.25767],[41.11671,1.25803],[41.11766,1.2589],[41.11811,1.25799],[41.11846,1.25825],[41.11866,1.25782],[41.11816,1.25884],[41.11847,1.26003],[41.11832,1.26055]],
    traza: [[41.11847,1.25489],[41.11842,1.25497],[41.11836,1.25494],[41.11806,1.25458],[41.11722,1.25627],[41.11716,1.25649],[41.11734,1.25665],[41.11671,1.25767],[41.11682,1.25778],[41.11671,1.25803],[41.11766,1.2589],[41.11811,1.25799],[41.11846,1.25825],[41.11866,1.25782],[41.11816,1.25884],[41.11826,1.25955],[41.11847,1.26003],[41.11832,1.26055]],
  },
];
