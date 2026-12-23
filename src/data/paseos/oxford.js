// Paseos a pie de Oxford. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/oxford.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/oxford.json.
export const PASEOS = [
  {
    id: "w-oxford-ashmolean-radcliffe-high-street",
    name: "Del Ashmolean al Magdalen Bridge por Radcliffe Square",
    wiki: "Radcliffe_Square",
    km: 1.38,
    visit: 35,
    desc: "Entre el Museo Ashmolean y el Magdalen Bridge, por el corazón universitario: el Monumento a los Mártires, el Teatro Sheldonian, el Puente de los Suspiros, la Radcliffe Camera y la High Street.",
    tip: "La torre de la iglesia de Santa María la Virgen tiene una de las mejores vistas de la ciudad; el Sheldonian fue el primer gran encargo de Christopher Wren.",
    desde: "Museo Ashmolean",
    hasta: "Magdalen Bridge",
    fuentes: ["Wikivoyage"],
    path: [[51.7552,-1.25955],[51.75509,-1.25875],[51.75426,-1.25839],[51.75482,-1.25442],[51.75447,-1.25405],[51.75376,-1.25447],[51.75301,-1.25419],[51.7531,-1.25352],[51.75262,-1.25326],[51.75265,-1.25149],[51.75226,-1.24833],[51.75115,-1.24613]],
    traza: [[51.7552,-1.25955],[51.75522,-1.25943],[51.75509,-1.25932],[51.75511,-1.25907],[51.75505,-1.25907],[51.75509,-1.25875],[51.75473,-1.25852],[51.75426,-1.25839],[51.75461,-1.25538],[51.75454,-1.25534],[51.75487,-1.2546],[51.75482,-1.25442],[51.75446,-1.25413],[51.75447,-1.25405],[51.75446,-1.25413],[51.75411,-1.25402],[51.75409,-1.25413],[51.75393,-1.25415],[51.75391,-1.25432],[51.75379,-1.25426],[51.75376,-1.25447],[51.75301,-1.25419],[51.7531,-1.25352],[51.75262,-1.25326],[51.75271,-1.25259],[51.75263,-1.25257],[51.75265,-1.25149],[51.75231,-1.24886],[51.75236,-1.24884],[51.75226,-1.24833],[51.75209,-1.24782],[51.75203,-1.24789],[51.75155,-1.24701],[51.7516,-1.24691],[51.75115,-1.24613]],
  },
  {
    id: "w-oxford-castillo-christ-church-botanico",
    name: "Del Castillo de Oxford a Christ Church y el Jardín Botánico",
    wiki: "Christ_Church,_Oxford",
    km: 1.36,
    visit: 35,
    desc: "Entre el Castillo de Oxford y el Jardín Botánico, por el cruce de Carfax, la Tom Tower de Christ Church y el Broad Walk, el sendero que bordea la gran pradera de Christ Church Meadow.",
    tip: "Christ Church está ligado a Lewis Carroll y fue escenario de la primera película de Harry Potter; el Jardín Botánico es el más antiguo de Gran Bretaña.",
    desde: "Castillo de Oxford",
    hasta: "Jardín Botánico",
    fuentes: ["Wikivoyage"],
    path: [[51.75209,-1.26171],[51.75159,-1.2601],[51.75177,-1.25855],[51.75204,-1.25778],[51.7502,-1.25683],[51.74906,-1.25671],[51.74925,-1.2491],[51.74986,-1.24878],[51.75086,-1.24894]],
    traza: [[51.75209,-1.26171],[51.75173,-1.26084],[51.75177,-1.26069],[51.75159,-1.2601],[51.75177,-1.25855],[51.75186,-1.25816],[51.75204,-1.25778],[51.75082,-1.25711],[51.75019,-1.25693],[51.7502,-1.25683],[51.74974,-1.25679],[51.74974,-1.25686],[51.74906,-1.25671],[51.74925,-1.2491],[51.74966,-1.24903],[51.74986,-1.24878],[51.75074,-1.24903],[51.75086,-1.24894]],
  },
];
