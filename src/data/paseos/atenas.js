// Paseos a pie de Atenas. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/atenas.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/atenas.json.
export const PASEOS = [
  {
    id: "w-atenas-paseo-arqueologico",
    name: "Paseo arqueológico: del Arco de Adriano al Cerámico",
    wiki: "Odeon_of_Herodes_Atticus",
    km: 2.27,
    visit: 65,
    desc: "El gran paseo peatonal que une los sitios antiguos: la calle Dionysiou Areopagitou bordea la ladera sur de la Acrópolis, frente al Museo de la Acrópolis, el Teatro de Dioniso y el Odeón de Herodes Ático; Apostolou Pavlou sigue hacia el barrio de Thissio y la calle Ermou termina junto al Cerámico, el cementerio de la antigua Atenas.",
    tip: "Llevá calzado cómodo y con buen agarre: el mármol de los sitios antiguos es liso y resbala. La zona del Cerámico y Gazi, donde termina el paseo, está llena de bares.",
    desde: "Arco de Adriano",
    hasta: "Calle Ermou (Cerámico)",
    fuentes: ["Wikivoyage"],
    path: [[37.96967,23.73153],[37.96943,23.72859],[37.97034,23.72177],[37.97087,23.72126],[37.97555,23.71951],[37.97595,23.7197],[37.97657,23.72101],[37.97701,23.72114],[37.97726,23.72076],[37.97742,23.7208],[37.97785,23.71762],[37.97767,23.71523]],
    traza: [[37.96967,23.73153],[37.96949,23.72988],[37.96943,23.72859],[37.96965,23.7266],[37.96992,23.72578],[37.9699,23.72502],[37.97034,23.72177],[37.97068,23.72136],[37.97087,23.72126],[37.97555,23.71951],[37.97574,23.71955],[37.97595,23.7197],[37.97657,23.72101],[37.97701,23.72114],[37.97726,23.72076],[37.97742,23.7208],[37.97785,23.71762],[37.97767,23.71523]],
  },
  {
    id: "w-atenas-plaka-monastiraki",
    name: "Plaka y Monastiraki: de Sintagma a la Linterna de Lisícrates",
    wiki: "Plaka",
    km: 2.02,
    visit: 60,
    desc: "Del centro moderno a la Atenas vieja: se baja por la peatonal Ermou, con un desvío a la Catedral, hasta la iglesia bizantina de Kapnikarea y la plaza Monastiraki; después vienen la Biblioteca de Adriano, el Ágora Romana y la Torre de los Vientos, y la calle Adrianou cruza Plaka hasta la Linterna de Lisícrates.",
    tip: "Plaka es un barrio de casas neoclásicas y calles peatonales al pie de la Acrópolis. Monastiraki es famoso por su mercado de pulgas, con tiendas de antigüedades.",
    desde: "Plaza Síntagma (calle Ermou)",
    hasta: "Linterna de Lisícrates",
    fuentes: ["Wikivoyage"],
    path: [[37.97569,23.734],[37.97615,23.7305],[37.97547,23.73048],[37.97579,23.72824],[37.97636,23.7288],[37.97664,23.72673],[37.9763,23.72657],[37.97638,23.72595],[37.97459,23.72516],[37.97425,23.72922],[37.97258,23.73037],[37.97109,23.73004]],
    traza: [[37.97569,23.734],[37.97615,23.7305],[37.97547,23.73048],[37.97556,23.72993],[37.97552,23.72995],[37.97586,23.72828],[37.97579,23.72824],[37.97625,23.72853],[37.97628,23.72878],[37.97636,23.7288],[37.97628,23.72878],[37.97623,23.72863],[37.97626,23.72847],[37.9764,23.72845],[37.97664,23.72673],[37.9763,23.72657],[37.97638,23.72595],[37.97627,23.72602],[37.97459,23.72516],[37.97456,23.72542],[37.97467,23.72549],[37.97444,23.72624],[37.97473,23.7264],[37.97437,23.72738],[37.97432,23.72784],[37.9744,23.72805],[37.97432,23.72834],[37.97453,23.72847],[37.97425,23.72922],[37.97357,23.73003],[37.97258,23.73037],[37.97169,23.73033],[37.9716,23.7301],[37.97109,23.73004]],
  },
  {
    id: "w-atenas-jardin-nacional",
    name: "Jardín Nacional: del Parlamento al Estadio Panathinaikó",
    wiki: "National_Garden,_Athens",
    km: 0.98,
    visit: 30,
    desc: "Un respiro verde en pleno centro: frente al Parlamento, donde los evzones custodian el Monumento al Soldado Desconocido, se entra al Jardín Nacional, que fue el jardín del Palacio; sus senderos con sombra salen junto al Zappeion y, cruzando la avenida, se llega a la plaza del Estadio Panathinaikó, de mármol blanco, sede de los primeros Juegos Olímpicos modernos.",
    tip: "Si aprieta el calor, el Jardín Nacional es un buen refugio: árboles frondosos y menos ruido que en las avenidas del centro.",
    desde: "Monumento al Soldado Desconocido",
    hasta: "Plaza del Estadio Panathinaikó",
    fuentes: ["Wikivoyage"],
    path: [[37.97547,23.7357],[37.974,23.7354],[37.97389,23.73633],[37.97351,23.73705],[37.97312,23.73696],[37.97227,23.73774],[37.97187,23.73758],[37.97138,23.73853],[37.97033,23.73946],[37.9699,23.73939],[37.96994,23.73984],[37.96957,23.74011]],
    traza: [[37.97547,23.7357],[37.974,23.7354],[37.97397,23.73561],[37.97389,23.73563],[37.97386,23.73591],[37.97393,23.73592],[37.97389,23.73633],[37.97375,23.73644],[37.9737,23.73658],[37.97356,23.73664],[37.97356,23.73677],[37.97344,23.73692],[37.97351,23.73705],[37.97346,23.7371],[37.97312,23.73696],[37.97282,23.73718],[37.97277,23.73731],[37.97264,23.7373],[37.97245,23.73747],[37.97232,23.73746],[37.97231,23.73759],[37.9722,23.73768],[37.97227,23.73774],[37.972,23.73768],[37.97187,23.73758],[37.97138,23.73853],[37.97134,23.73846],[37.97097,23.73893],[37.97033,23.73946],[37.9699,23.73939],[37.96992,23.73962],[37.96985,23.73966],[37.96994,23.73984],[37.96957,23.74011]],
  },
];
