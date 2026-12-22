// Paseos a pie de Amberes. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/amberes.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/amberes.json.
export const PASEOS = [
  {
    id: "w-amberes-steen-catedral-meir-rubenshuis",
    name: "Amberes: del Steen a la catedral y al Rubenshuis por la Meir",
    wiki: "Cathedral_of_Our_Lady_(Antwerp)",
    km: 1.33,
    visit: 35,
    desc: "Entre el Steen, un pequeño castillo medieval a orillas del Escalda, y el Rubenshuis, la casa del pintor Rubens, el paseo pasa por la Grote Markt, el ayuntamiento y la fuente del Brabo, por la catedral gótica y por la Meir, la principal zona comercial.",
    tip: "En la catedral está El descendimiento de la cruz, un tríptico de Rubens.",
    desde: "Steen",
    hasta: "Rubenshuis",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[51.22257,4.39713],[51.22163,4.39814],[51.22104,4.39789],[51.2206,4.39969],[51.21979,4.40105],[51.21963,4.40217],[51.21849,4.40206],[51.21836,4.40313],[51.21859,4.40451],[51.21822,4.40645],[51.21809,4.40911],[51.21701,4.40916]],
    traza: [[51.22257,4.39713],[51.2224,4.39721],[51.22227,4.39746],[51.22226,4.39766],[51.22217,4.3976],[51.22209,4.39788],[51.22199,4.39783],[51.22163,4.39814],[51.22145,4.39816],[51.22104,4.39789],[51.22074,4.3991],[51.22052,4.3994],[51.22057,4.39932],[51.2206,4.39969],[51.21979,4.40105],[51.21963,4.40217],[51.21849,4.40206],[51.21836,4.40313],[51.2184,4.40374],[51.21858,4.4043],[51.21859,4.40451],[51.21833,4.40558],[51.21822,4.40645],[51.21809,4.40911],[51.21701,4.40916]],
  },
  {
    id: "w-amberes-san-pablo-mas-red-star-line",
    name: "Amberes: de San Pablo al MAS y al Red Star Line",
    wiki: "Museum_aan_de_Stroom",
    km: 1.59,
    visit: 40,
    desc: "Entre la iglesia de San Pablo, que formó parte de un convento de monjas, y el Red Star Line Museum, dedicado a la naviera que unía Amberes con Nueva York, el paseo pasa por la Falconplein, por el MAS, un gran museo sobre Amberes y el mundo, y por el puente Nassaubrug.",
    tip: "La azotea del MAS es un mirador con una vista muy amplia sobre Amberes.",
    desde: "Iglesia de San Pablo",
    hasta: "Red Star Line",
    fuentes: ["Wikivoyage"],
    path: [[51.2239,4.40013],[51.22385,4.40063],[51.22504,4.40113],[51.22655,4.40348],[51.22654,4.40515],[51.22586,4.40503],[51.22812,4.40523],[51.22813,4.40557],[51.2311,4.40549],[51.23129,4.40397],[51.23296,4.40395],[51.23297,4.40312]],
    traza: [[51.2239,4.40013],[51.22385,4.40063],[51.22446,4.40075],[51.22479,4.40106],[51.22504,4.40113],[51.22535,4.40183],[51.2254,4.40173],[51.22642,4.40343],[51.22655,4.40348],[51.22654,4.40515],[51.22643,4.40521],[51.22586,4.40503],[51.22643,4.40521],[51.22654,4.40515],[51.22812,4.40523],[51.22813,4.40557],[51.22981,4.40545],[51.22981,4.40557],[51.2311,4.40549],[51.2311,4.40425],[51.23129,4.40418],[51.23129,4.40397],[51.23296,4.40395],[51.23297,4.40312]],
  },
  {
    id: "w-amberes-mhka-fotomuseum-bellas-artes",
    name: "Amberes: del M HKA al Fotomuseum y al Museo de Bellas Artes",
    wiki: "Royal_Museum_of_Fine_Arts_Antwerp",
    km: 0.99,
    visit: 25,
    desc: "Entre el M HKA, el museo de arte contemporáneo, y el Museo Real de Bellas Artes, con la mayor colección de James Ensor del mundo, el paseo pasa por el Fotomuseum, un museo de fotografía, y por la Waterpoort, una puerta de Amberes.",
    tip: "El Museo Real de Bellas Artes reúne pintura del siglo XV al XX, con maestros como Rubens, Brueghel, Van Eyck, Van Dyck y Jordaens.",
    desde: "M HKA",
    hasta: "Museo de Bellas Artes",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[51.21204,4.39004],[51.21078,4.39014],[51.20869,4.38764],[51.20824,4.38861],[51.20832,4.38898],[51.20817,4.3891],[51.20843,4.39255],[51.20952,4.39426]],
    traza: [[51.21204,4.39004],[51.21078,4.39014],[51.20869,4.38764],[51.20824,4.38861],[51.20832,4.38898],[51.20817,4.3891],[51.20846,4.39213],[51.20843,4.39255],[51.20857,4.39263],[51.20868,4.39288],[51.20865,4.39293],[51.20904,4.39342],[51.20899,4.39353],[51.20944,4.39406],[51.20952,4.39426]],
  },
];
