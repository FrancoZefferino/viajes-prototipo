// Paseos a pie de Atenas (v58.21). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// La Acrópolis se menciona como referencia (el paseo arqueológico bordea su ladera sur): su punto de Belanco está arriba, en la meseta, y por eso no figura entre los lugares nombrados.
// El Estadio Panathinaikó se nombra por la plaza de su entrada (osm:r19023845, «Plaza del Estadio»): el punto del estadio está en medio de la pista, a más de 150 m.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-atenas-paseo-arqueologico',
    nombre: 'Paseo arqueológico: del Arco de Adriano al Cerámico',
    wiki: 'Odeon of Herodes Atticus',
    anclas: ['osm:w970238502@0.05', 'osm:w298284884@0.5', 'osm:w911389021@1', 'osm:w763490824@0.5', 'osm:w219403896@0.5', 'osm:w900539141@0.9', 'osm:w977757277@0.5', 'osm:w219361268@0.5', 'osm:w409094515@0.9'],
    desde: 'Arco de Adriano', hasta: 'Calle Ermou (Cerámico)',
    desc: 'El gran paseo peatonal que une los sitios antiguos: la calle Dionysiou Areopagitou bordea la ladera sur de la Acrópolis, frente al Museo de la Acrópolis, el Teatro de Dioniso y el Odeón de Herodes Ático; Apostolou Pavlou sigue hacia el barrio de Thissio y la calle Ermou termina junto al Cerámico, el cementerio de la antigua Atenas.',
    tip: 'Llevá calzado cómodo y con buen agarre: el mármol de los sitios antiguos es liso y resbala. La zona del Cerámico y Gazi, donde termina el paseo, está llena de bares.',
    nombra: ['b:wd-Q1567576', 'b:wd-Q421084', 'b:wd-Q1227044', 'b:wd-Q1328165', 'b:wd-Q630974'],
    hechos: [
      { dato: 'Un paseo arqueológico, en su mayoría sin autos, empieza en la avenida Vasilisis Amalias, pasa frente al Museo de la Acrópolis, la Acrópolis, el teatro Herodion y Thissio (calle Apostolou Pavlou), sigue por la calle Ermou y termina en la zona de Kerameikos (Gazi), donde hay muchos bares', fuente: 'wikivoyage:es:Atenas' },
      { dato: 'Conviene calzado cómodo y con buena tracción: el mármol sobre el que se camina es suave y resbaladizo', fuente: 'wikivoyage:es:Atenas' },
      { dato: 'El Teatro de Dioniso está en la ladera sur de la Acrópolis', fuente: 'wikivoyage:es:Atenas' },
      { dato: 'El Cerámico es un antiguo cementerio, justo fuera de las murallas que rodeaban Atenas; queda en Ermou 148', fuente: 'wikivoyage:es:Atenas' },
      { dato: 'Dionysiou Areopagitou y Apostolou Pavlou son peatonales (highway=pedestrian)', fuente: 'osm:w298284884' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-atenas-plaka-monastiraki',
    nombre: 'Plaka y Monastiraki: de Sintagma a la Linterna de Lisícrates',
    wiki: 'Plaka',
    anclas: ['osm:w224401400@1', 'osm:w403438001@0.5', 'osm:w403438001@0.365', 'osm:w23216361@0.093', 'osm:w318678267@0.49', 'osm:w294492610@0.92', 'osm:w403438001@0', 'osm:w86438974@0.5', 'osm:w453933598@1', 'osm:w23216541@1', 'osm:w86307114@1', 'osm:w294492608@0.5', 'osm:w193768730@0.5', 'b:wd-Q1160691'],
    desde: 'Plaza Síntagma (calle Ermou)', hasta: 'Linterna de Lisícrates',
    desc: 'Del centro moderno a la Atenas vieja: se baja por la peatonal Ermou, con un desvío a la Catedral, hasta la iglesia bizantina de Kapnikarea y la plaza Monastiraki; después vienen la Biblioteca de Adriano, el Ágora Romana y la Torre de los Vientos, y la calle Adrianou cruza Plaka hasta la Linterna de Lisícrates.',
    tip: 'Plaka es un barrio de casas neoclásicas y calles peatonales al pie de la Acrópolis. Monastiraki es famoso por su mercado de pulgas, con tiendas de antigüedades.',
    nombra: ['b:wd-Q1137997', 'b:wd-Q1728667', 'b:wd-Q981372', 'b:wd-Q15958739', 'b:wd-Q1455447', 'b:wd-Q1435551', 'b:wd-Q372717', 'b:wd-Q1160691'],
    hechos: [
      { dato: 'Plaka es un distrito histórico al pie de la Acrópolis, con casas neoclásicas del siglo XIX restauradas, calles peatonales, tiendas y restaurantes, y ruinas de la época romana', fuente: 'wikivoyage:es:Atenas' },
      { dato: 'La iglesia de Panagia Kapnikarea es uno de los templos más antiguos de Atenas y un edificio bizantino, de principios del siglo XI', fuente: 'wikivoyage:es:Atenas' },
      { dato: 'Junto a la plaza Monastiraki está el mercado de las pulgas, que atrae a multitud de turistas y se compone principalmente de pequeñas tiendas de antigüedades', fuente: 'wikivoyage:es:Atenas' },
      { dato: 'La Torre de los Vientos es una torre octogonal situada justo al este del mercado romano', fuente: 'wikivoyage:es:Atenas' },
      { dato: 'Ermou y parte de Adrianou son peatonales (highway=pedestrian)', fuente: 'osm:w403438001' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-atenas-jardin-nacional',
    nombre: 'Jardín Nacional: del Parlamento al Estadio Panathinaikó',
    wiki: 'National Garden, Athens',
    anclas: ['osm:w221139568@0.9', 'osm:w327261700@0', 'osm:n7813657521', 'osm:n7813657433', 'osm:n7813657427', 'osm:r19023845'],
    desde: 'Monumento al Soldado Desconocido', hasta: 'Plaza del Estadio Panathinaikó',
    desc: 'Un respiro verde en pleno centro: frente al Parlamento, donde los evzones custodian el Monumento al Soldado Desconocido, se entra al Jardín Nacional, que fue el jardín del Palacio; sus senderos con sombra salen junto al Zappeion y, cruzando la avenida, se llega a la plaza del Estadio Panathinaikó, de mármol blanco, sede de los primeros Juegos Olímpicos modernos.',
    tip: 'Si aprieta el calor, el Jardín Nacional es un buen refugio: árboles frondosos y menos ruido que en las avenidas del centro.',
    nombra: ['b:wd-Q3531128', 'osm:r11505137', 'b:wd-Q147478', 'osm:r19023845'],
    hechos: [
      { dato: 'Frente al edificio del Parlamento está el Monumento al Soldado Desconocido, custodiado por los evzones, la guardia presidencial con traje tradicional', fuente: 'wikivoyage:es:Atenas' },
      { dato: 'El Jardín Nacional fue en sus primeros años el jardín del Palacio (actual Parlamento); su entrada principal está en la avenida Amalias', fuente: 'wikivoyage:es:Atenas' },
      { dato: 'El Jardín Nacional puede dar un respiro del calor y el ruido del centro; está entre el Parlamento y el Zappeion', fuente: 'wikivoyage:es:Atenas' },
      { dato: 'El Jardín Nacional tiene árboles frondosos', fuente: 'wikivoyage:es:Atenas' },
      { dato: 'Es un parque tranquilo en el centro de Atenas, de los mejores lugares para resguardarse del sol del verano', fuente: 'wikivoyage:en:Athens' },
      { dato: 'El Estadio Panathinaikó (Kallimarmaro), de mármol pentélico blanco, fue restaurado para los primeros Juegos Olímpicos modernos, en 1896', fuente: 'wikivoyage:es:Atenas' },
      { dato: 'La plaza de la entrada del estadio (Πλατεία Σταδίου, «Plaza del Estadio») es peatonal', fuente: 'osm:r19023845' },
    ],
    refs: ['Wikivoyage'],
  },
];
