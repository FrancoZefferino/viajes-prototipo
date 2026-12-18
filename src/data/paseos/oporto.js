// Paseos a pie de Oporto. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/oporto.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/oporto.json.
export const PASEOS = [
  {
    id: "w-oporto-aliados-serra-do-pilar",
    name: "La ciudad alta: de la avenida dos Aliados a la Sierra del Pilar",
    wiki: "Dom_Luís_I_Bridge",
    km: 2.44,
    visit: 80,
    desc: "Oporto por arriba: la avenida dos Aliados va del Ayuntamiento a la Praça da Liberdade, a un paso de la estación de São Bento y sus azulejos con la historia de Portugal. En lo alto de la colina, la Rua de Dom Hugo rodea la Catedral y el Palacio Episcopal; después, el piso de arriba del puente Don Luis I cruza el Duero y, pasando el Jardim do Morro, se sube al mirador del Monasterio de la Sierra del Pilar.",
    tip: "El piso de arriba del puente lo usa el metro, pero se cruza a pie y tiene buenas vistas. En la Catedral se puede subir a una de las torres para ver toda la ciudad.",
    desde: "Ayuntamiento (av. dos Aliados)",
    hasta: "Mirador de la Sierra del Pilar",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[41.14976,-8.61084],[41.14653,-8.61138],[41.14601,-8.61071],[41.1432,-8.61045],[41.14291,-8.61176],[41.14202,-8.61199],[41.14182,-8.61121],[41.14265,-8.61053],[41.14302,-8.61108],[41.14311,-8.61029],[41.13634,-8.60839],[41.13831,-8.60866]],
    traza: [[41.14976,-8.61084],[41.14975,-8.61106],[41.14967,-8.61098],[41.14931,-8.61105],[41.14867,-8.61095],[41.14818,-8.61105],[41.14813,-8.61113],[41.14761,-8.6111],[41.14757,-8.61117],[41.1472,-8.61124],[41.14716,-8.61132],[41.1471,-8.61126],[41.14653,-8.61138],[41.14648,-8.6113],[41.14622,-8.61134],[41.14614,-8.61078],[41.14602,-8.61078],[41.14601,-8.61071],[41.14527,-8.61074],[41.14521,-8.61066],[41.14494,-8.61074],[41.14492,-8.61091],[41.14423,-8.6107],[41.14428,-8.61065],[41.14422,-8.61075],[41.1441,-8.61074],[41.1432,-8.61045],[41.14304,-8.61135],[41.14291,-8.61176],[41.14224,-8.61173],[41.14218,-8.612],[41.14203,-8.61194],[41.14202,-8.61199],[41.14169,-8.61181],[41.14182,-8.61121],[41.14222,-8.61071],[41.14265,-8.61053],[41.14302,-8.61076],[41.14302,-8.61108],[41.14316,-8.61044],[41.14311,-8.61029],[41.14196,-8.61015],[41.13634,-8.60839],[41.13642,-8.60806],[41.13745,-8.60828],[41.13827,-8.60857],[41.13831,-8.60866]],
  },
  {
    id: "w-oporto-clerigos-ribeira",
    name: "Clérigos y Ribeira: de la Iglesia del Carmen al Cais de Gaia",
    wiki: "Ribeira_Square",
    km: 2.51,
    visit: 80,
    desc: "Del centro al río: desde la Iglesia del Carmen y la Fonte dos Leões se pasa por la Librería Lello y la Torre de los Clérigos, barroca. La peatonal Rua das Flores lleva a la Iglesia de la Misericordia y al Palacio de la Bolsa, vecino de la Iglesia de San Francisco. Abajo espera la Praça da Ribeira; el piso bajo del puente Don Luis I cruza a Vila Nova de Gaia, la orilla de las bodegas de vino de Oporto.",
    tip: "Conviene ir del Carmen hacia el río: las cuestas del centro son empinadas y así las bajás. Desde el Cais de Gaia, el teleférico evita subir a pie hasta el Jardim do Morro, junto al piso alto del puente.",
    desde: "Iglesia del Carmen",
    hasta: "Cais de Gaia (teleférico)",
    dir: "rec",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[41.14718,-8.61621],[41.1471,-8.61513],[41.14603,-8.61398],[41.14599,-8.61224],[41.1454,-8.61206],[41.14458,-8.61238],[41.14272,-8.6153],[41.14091,-8.61531],[41.14046,-8.61453],[41.14083,-8.61007],[41.13904,-8.60915],[41.13705,-8.6161]],
    traza: [[41.14718,-8.61621],[41.14729,-8.61594],[41.14724,-8.61594],[41.14716,-8.61525],[41.14711,-8.61524],[41.1471,-8.61513],[41.14688,-8.61515],[41.14626,-8.6142],[41.14609,-8.61414],[41.14603,-8.61398],[41.14605,-8.61383],[41.14595,-8.6134],[41.14588,-8.61338],[41.14599,-8.61224],[41.14562,-8.61223],[41.1454,-8.61206],[41.14504,-8.61246],[41.14458,-8.61238],[41.14338,-8.61461],[41.14309,-8.61474],[41.14287,-8.61471],[41.14282,-8.61515],[41.14275,-8.61515],[41.14272,-8.6153],[41.14091,-8.61531],[41.14106,-8.61478],[41.14093,-8.61466],[41.14046,-8.61453],[41.14063,-8.61354],[41.14064,-8.6131],[41.14058,-8.61287],[41.14045,-8.61284],[41.14044,-8.61264],[41.14083,-8.61007],[41.14072,-8.60972],[41.13904,-8.60915],[41.13896,-8.60933],[41.13898,-8.60957],[41.13823,-8.61101],[41.13705,-8.6161]],
  },
  {
    id: "w-oporto-santa-catarina",
    name: "Santa Catarina: de la Capilla de las Almas a la Muralla Fernandina",
    wiki: "Chapel_of_Santa_Catarina",
    km: 0.95,
    visit: 30,
    desc: "La calle para pasear de Oporto: la Capilla de las Almas, con su famosa fachada de azulejos, está a un paso del Mercado de Bolhão, de productos frescos. La peatonal Santa Catarina, la gran calle comercial, pasa frente al Café Majestic hasta la Iglesia de San Ildefonso y la Praça da Batalha; de ahí, la Rua de Augusto Rosa lleva a la Igreja de Santa Clara y a un tramo de la Muralla Fernandina, del siglo XIV.",
    tip: "El Mercado de Bolhão sigue siendo un mercado a la antigua. Junto a la muralla sale el funicular dos Guindais, que baja a la Ribeira con vistas del Duero y del puente Don Luis I.",
    desde: "Capilla de las Almas",
    hasta: "Muralla Fernandina",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[41.1499,-8.60574],[41.14981,-8.60587],[41.14992,-8.60637],[41.14853,-8.60709],[41.14834,-8.60639],[41.14618,-8.60711],[41.14595,-8.60705],[41.14549,-8.60742],[41.14477,-8.60701],[41.1428,-8.60828]],
    traza: [[41.1499,-8.60574],[41.14981,-8.60587],[41.14992,-8.60637],[41.14853,-8.60709],[41.14834,-8.60639],[41.14798,-8.60646],[41.14618,-8.60711],[41.14595,-8.60705],[41.14549,-8.60742],[41.14477,-8.60701],[41.14319,-8.60809],[41.1428,-8.60828]],
  },
];
