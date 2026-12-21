// Paseos a pie de Salzburgo. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/salzburgo.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/salzburgo.json.
export const PASEOS = [
  {
    id: "w-salzburgo-altstadt",
    name: "La Altstadt: de la Kapitelplatz al Festspielhaus",
    wiki: "Getreidegasse",
    km: 0.91,
    visit: 25,
    desc: "El casco antiguo de punta a punta: sale de la Kapitelplatz, bordea la catedral hasta la Mozartplatz, cruza la Residenzplatz y el Alter Markt, recorre la Getreidegasse, con la casa donde nació Mozart, y sigue por la Hofstallgasse, junto al Festspielhaus.",
    tip: "En la Getreidegasse conviene mirar hacia arriba: los comercios cuelgan sobre la calle carteles de oficio al estilo antiguo.",
    desde: "Kapitelplatz",
    hasta: "Hofstallgasse (Festspielhaus)",
    fuentes: ["Wikivoyage"],
    path: [[47.7974,13.04696],[47.79782,13.04736],[47.79871,13.04728],[47.7988,13.046],[47.79912,13.04502],[47.79997,13.04528],[47.79997,13.04162],[47.79961,13.04158],[47.79964,13.0413],[47.7993,13.04084],[47.79876,13.04165]],
    traza: [[47.7974,13.04696],[47.79739,13.04707],[47.79753,13.04704],[47.79782,13.04736],[47.79871,13.04728],[47.7988,13.046],[47.79912,13.04502],[47.79997,13.04528],[47.80006,13.04334],[47.79997,13.04162],[47.79961,13.04158],[47.79964,13.0413],[47.7993,13.04084],[47.79876,13.04165]],
  },
  {
    id: "w-salzburgo-monchsberg",
    name: "El Mönchsberg: de la fortaleza al Museum der Moderne",
    wiki: "Mönchsberg",
    km: 1.83,
    visit: 50,
    desc: "Por la cresta del Mönchsberg, el monte rocoso que domina el casco antiguo: sale de la fortaleza de Hohensalzburg, sigue por el Oskar-Kokoschka-Weg, pasa por el mirador de la Richterhöhe y por el Dr.-Ludwig-Prähauser-Weg hasta el Museum der Moderne, sobre el acantilado.",
    tip: "A lo largo del camino hay varios miradores: son buenos lugares para parar y mirar los techos del casco antiguo.",
    desde: "Fortaleza de Hohensalzburg",
    hasta: "Museum der Moderne (Mönchsberg)",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[47.79554,13.04795],[47.79538,13.0435],[47.79425,13.04193],[47.79422,13.04023],[47.79345,13.04025],[47.7942,13.04021],[47.79431,13.04082],[47.79653,13.0397],[47.79851,13.03974],[47.79893,13.03927],[47.79873,13.03841],[47.80073,13.03836]],
    traza: [[47.79554,13.04795],[47.79565,13.04672],[47.79572,13.04666],[47.79567,13.04637],[47.7953,13.04603],[47.79519,13.04567],[47.79538,13.0435],[47.79525,13.04336],[47.7949,13.04263],[47.79436,13.04221],[47.79425,13.04193],[47.7942,13.04166],[47.79431,13.04082],[47.7941,13.0405],[47.79424,13.04035],[47.79422,13.04023],[47.79401,13.04018],[47.79379,13.03996],[47.79345,13.04025],[47.79379,13.03996],[47.79401,13.04018],[47.7942,13.04021],[47.79424,13.04035],[47.7941,13.0405],[47.79431,13.04082],[47.79441,13.04058],[47.79539,13.04003],[47.79625,13.03993],[47.79653,13.0397],[47.79706,13.03964],[47.79773,13.03974],[47.79781,13.03959],[47.79788,13.03959],[47.79851,13.03974],[47.79861,13.03971],[47.79893,13.03927],[47.79865,13.03864],[47.79864,13.03855],[47.79873,13.03841],[47.7991,13.03861],[47.79963,13.03835],[47.80025,13.0385],[47.80047,13.03838],[47.80066,13.03803],[47.80073,13.03836]],
  },
  {
    id: "w-salzburgo-mirabell-kapuzinerberg",
    name: "De los jardines de Mirabell al Kapuzinerberg",
    wiki: "Mirabell_Palace",
    km: 2.07,
    visit: 55,
    desc: "Del barroco de Mirabell al bosque del Kapuzinerberg: sale de los jardines del palacio, cruza la Makartplatz y la Dreifaltigkeitsgasse hasta la Linzer Gasse, la calle peatonal de la orilla derecha, y sigue por el Stefan-Zweig-Weg hasta el mirador del Franziskischlössl.",
    tip: "En el Kapuzinerberg hay varios miradores a lo largo del camino: vale la pena parar en cada uno para ver la ciudad y los Alpes.",
    desde: "Mirabellgarten",
    hasta: "Franziskischlössl",
    fuentes: ["Wikivoyage"],
    path: [[47.80406,13.04268],[47.80196,13.04522],[47.80288,13.04705],[47.80208,13.04714],[47.80213,13.04861],[47.80307,13.04859],[47.80337,13.04937],[47.80283,13.05063],[47.8019,13.05768],[47.80248,13.05803],[47.80359,13.05708],[47.8051,13.05861]],
    traza: [[47.80406,13.04268],[47.80416,13.0427],[47.80419,13.04285],[47.80321,13.0434],[47.80327,13.04362],[47.80306,13.04373],[47.80309,13.04386],[47.80283,13.044],[47.80297,13.04445],[47.80294,13.04455],[47.8022,13.04495],[47.80196,13.04522],[47.80244,13.04577],[47.80229,13.04615],[47.8023,13.04634],[47.80266,13.04667],[47.80288,13.04705],[47.80286,13.0472],[47.80273,13.04725],[47.80248,13.04713],[47.80229,13.04718],[47.8023,13.04724],[47.80208,13.04714],[47.80201,13.04762],[47.80213,13.04861],[47.80251,13.04874],[47.80267,13.04855],[47.80307,13.04859],[47.80331,13.04898],[47.80337,13.04937],[47.80329,13.04975],[47.80306,13.05005],[47.80283,13.05063],[47.80291,13.05126],[47.80271,13.05195],[47.80271,13.05338],[47.80227,13.05493],[47.802,13.05618],[47.8019,13.05768],[47.80196,13.05783],[47.80212,13.05795],[47.80248,13.05803],[47.80359,13.05708],[47.80384,13.05733],[47.80414,13.05735],[47.8043,13.05746],[47.80488,13.05815],[47.8051,13.05861]],
  },
];
