// Paseos a pie de Estocolmo. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/estocolmo.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/estocolmo.json.
export const PASEOS = [
  {
    id: "w-estocolmo-fjallgatan-gamla-stan-palacio",
    name: "De Fjällgatan al Palacio Real por Gamla Stan",
    wiki: "Gamla_Stan",
    km: 1.64,
    visit: 45,
    desc: "Entre Fjällgatan y el Palacio Real: Slussen, las callecitas de Gamla Stan con Västerlånggatan y la plaza Stortorget, la más antigua de Estocolmo.",
    tip: "Stortorget data del siglo XIII; allí fue el Baño de Sangre de 1520, que provocó el levantamiento contra los daneses.",
    desde: "Fjällgatan",
    hasta: "Palacio Real",
    fuentes: ["Wikivoyage"],
    path: [[59.31768,18.0826],[59.31872,18.07834],[59.31959,18.07232],[59.32017,18.07171],[59.32049,18.07283],[59.32209,18.07403],[59.32233,18.07302],[59.32261,18.07317],[59.32393,18.07091],[59.3241,18.0713],[59.32508,18.07029],[59.32579,18.07201]],
    traza: [[59.31768,18.0826],[59.31772,18.08242],[59.31782,18.08252],[59.31808,18.08109],[59.31872,18.07834],[59.31916,18.07392],[59.31937,18.07306],[59.31965,18.07286],[59.31959,18.07232],[59.32022,18.07203],[59.32017,18.07171],[59.32032,18.07255],[59.32043,18.07249],[59.32049,18.07283],[59.32164,18.07389],[59.32179,18.07386],[59.32209,18.07403],[59.32233,18.07302],[59.32261,18.07317],[59.32268,18.07265],[59.3228,18.07278],[59.32303,18.07223],[59.32393,18.07091],[59.3241,18.0713],[59.32442,18.07084],[59.32508,18.07029],[59.32522,18.07125],[59.32566,18.07114],[59.32579,18.07201]],
  },
  {
    id: "w-estocolmo-ayuntamiento-riddarholmen-stortorget",
    name: "Del Ayuntamiento a Gamla Stan por Riddarholmen",
    wiki: "Stockholm_City_Hall",
    km: 1.37,
    visit: 35,
    desc: "Entre el Ayuntamiento y la plaza Stortorget: los puentes, la isla de Riddarholmen con su iglesia medieval y las calles de Gamla Stan.",
    tip: "La iglesia de Riddarholmen, medieval y muy bien conservada, guarda las tumbas de muchos reyes suecos; hoy funciona como museo.",
    desde: "Ayuntamiento de Estocolmo",
    hasta: "Plaza Stortorget",
    fuentes: ["Wikivoyage"],
    path: [[59.32809,18.05577],[59.32824,18.05778],[59.32787,18.05874],[59.32813,18.06285],[59.32586,18.0665],[59.32503,18.06486],[59.32483,18.0651],[59.3252,18.0652],[59.32578,18.06708],[59.32583,18.06969],[59.32509,18.07032],[59.32515,18.07077]],
    traza: [[59.32809,18.05577],[59.32824,18.05778],[59.32821,18.05803],[59.32811,18.05796],[59.32787,18.05874],[59.32825,18.06141],[59.32822,18.06226],[59.32813,18.06285],[59.32586,18.0665],[59.32503,18.06486],[59.32483,18.0651],[59.32503,18.06486],[59.3252,18.0652],[59.32544,18.06583],[59.32537,18.06594],[59.32541,18.06627],[59.32578,18.06708],[59.32574,18.06885],[59.32583,18.06969],[59.32509,18.07032],[59.32515,18.07077]],
  },
  {
    id: "w-estocolmo-strandvagen-vasa-skansen",
    name: "Por Strandvägen hasta el museo Vasa y Skansen",
    wiki: "Vasa_Museum",
    km: 2.38,
    visit: 60,
    desc: "Entre Strandvägen y Skansen, cruzando el puente de Djurgården: la elegante avenida junto al agua, el Museo Nórdico, el museo del barco Vasa y el parque al aire libre.",
    tip: "El Vasa, hundido en 1628 en su viaje inaugural y rescatado en 1961, está casi entero; Skansen, fundado en 1891, reúne casas antiguas.",
    desde: "Strandvägen",
    hasta: "Skansen",
    fuentes: ["Wikivoyage"],
    path: [[59.33251,18.07716],[59.3313,18.08155],[59.33161,18.09369],[59.33043,18.09434],[59.32985,18.09296],[59.32726,18.0919],[59.32755,18.0911],[59.32672,18.09453],[59.32593,18.09522],[59.32608,18.09612],[59.32486,18.09713],[59.324,18.10069]],
    traza: [[59.33251,18.07716],[59.33248,18.07727],[59.33234,18.07728],[59.33229,18.07777],[59.3313,18.08155],[59.33133,18.0844],[59.33145,18.08714],[59.33161,18.09369],[59.33043,18.09434],[59.33029,18.09341],[59.32985,18.09296],[59.32934,18.09275],[59.3289,18.09241],[59.32879,18.09252],[59.32865,18.09222],[59.32846,18.09227],[59.32813,18.09208],[59.32774,18.09232],[59.32768,18.09213],[59.32753,18.09216],[59.32744,18.09191],[59.32726,18.0919],[59.32735,18.0915],[59.32748,18.09144],[59.32748,18.09124],[59.32755,18.0911],[59.32748,18.09124],[59.32748,18.09144],[59.32735,18.0915],[59.32672,18.09453],[59.32608,18.09496],[59.32593,18.09522],[59.32608,18.09612],[59.32486,18.09713],[59.32501,18.09759],[59.32474,18.09782],[59.32452,18.09824],[59.32438,18.09869],[59.32401,18.10076],[59.324,18.10069]],
  },
];
