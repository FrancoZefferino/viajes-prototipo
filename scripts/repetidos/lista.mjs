// v58.69 · LOS LUGARES REPETIDOS de cada ciudad (auditoría de las 250 ciudades, 31/12/2026 y 1/1/2027). Qué es un repetido, cómo se decide y cómo se suma uno: LEEME.md de esta carpeta.
// La regla, igual para todas las ciudades: si con visitar el que queda ya viste el otro, es la misma visita y se ofrece uno solo.
//   queda    el que se sigue ofreciendo, con su nombre (los números son los de src/data/gen/<ciudad>.js; lo escrito a mano, con su id de manuales.js)
//   igual    el mismo lugar con otro nombre                                            (en la ficha: «También figura como…»)
//   adentro  está adentro, o es el edificio de ese museo: se ve en la misma visita     (en la ficha: «En la misma visita:…»)
//   noEs     no es un lugar para visitar aparte: la institución que reúne museos ya cargados, un museo que cerró, un edificio que ya no existe (va con lo que hoy ocupa su lugar)
//   min      minutos de la visita completa, estimados. Sin esto vale la parte más larga. Nunca en un lugar escrito a mano
//   datosDe  de qué parte toma el que queda el horario y el precio, con sus marcas de estimado (el museo que se paga adentro de un palacio que figuraba gratis)
// Nada escrito a mano se esconde. Nada se borra: el repetido sigue en los datos con su número y un viaje guardado que lo usa lo sigue viendo (src/lib/repetidos.js).
// Al final de cada línea, la evidencia: a cuántos metros está el repetido del que queda y qué dice Wikidata de los dos (etapa «relaciones» del importador, 31/12/2026).
// «(Wikipedia)»: además se leyó su página, el 1/1/2027, porque con eso no alcanzaba para estar seguro.
// Los pares parecidos que se miraron y NO son repetidos están en distintos.mjs.
export const REPETIDOS = {
  // París
  paris: [
    { queda: 'fondationlv', nombre: 'Fundación Louis Vuitton', igual: { Q3075489: 'Fondation Louis-Vuitton' } },   // 15 m
    { queda: 'invalides', nombre: 'Los Inválidos y Museo del Ejército', igual: { Q1996069: 'Musée de l\'Armée' } },   // 217 m, está en el que queda y ocupa el que queda
    { queda: 'louvre', nombre: 'Museo del Louvre', adentro: { Q216402: 'Victoria alada de Samotracia' } },   // 126 m, está en el que queda
    { queda: 'arco', nombre: 'Arco del Triunfo', adentro: { Q523312: 'Tumba del soldado desconocido', Q390243: 'Plaza Charles-de-Gaulle' } },   // Q523312: 11 m, es parte del que queda; Q390243: 23 m
    { queda: 'evolucion', nombre: 'Gran Galería de la Evolución', adentro: { Q838691: 'Museo Nacional de Historia Natural de Francia' } },   // 13 m
    { queda: 'tuileries', nombre: 'Jardín de las Tullerías', noEs: { Q234364: 'Palacio de las Tullerías' } },   // 300 m
  ],
  // Roma
  roma: [
    { queda: 'r-altare', nombre: 'Altar de la Patria (Vittoriano)', igual: { Q506234: 'Monumento a Víctor Manuel II' } },   // 14 m
    { queda: 'r-espana', nombre: 'Plaza de España y Escalinata', adentro: { Q1114231: 'Fuente de la Barcaza' } },   // 53 m
    { queda: 'r-navona', nombre: 'Piazza Navona', adentro: { Q655470: 'Fuente de los Cuatro Ríos' } },   // 28 m, está en el que queda
    { queda: 'r-capitolinos', nombre: 'Museos Capitolinos', adentro: { Q64103: 'Palacio de los Conservadores', Q586468: 'Templo de Júpiter Óptimo Máximo', Q907387: 'Estatua ecuestre de Marco Aurelio' } },   // Q64103: 44 m, lo ocupa el que queda; Q586468: 164 m; Q907387: 87 m, el original está adentro del museo y la copia, en su plaza (Wikipedia)
    { queda: 'r-vaticanos', nombre: 'Museos Vaticanos y Capilla Sixtina', adentro: { Q2943: 'Capilla Sixtina', Q619135: 'Apolo del Belvedere', Q145093: 'Palacio Apostólico Vaticano' } },   // Q2943: 400 m; Q619135: 71 m, está en el que queda; Q145093: 396 m
    { queda: 'r-foro', nombre: 'Foro Romano y Monte Palatino', adentro: { Q723887: 'Arco de Tito', Q162353: 'Arco de Septimio Severo', Q369075: 'Columna de Focas', Q752555: 'Templo de Antonino y Faustina', Q1133288: 'Templo de César', Q655172: 'Vía Sacra', Q200642: 'Monte Palatino', Q430792: 'Templo de Venus y Roma', Q529806: 'Domus Flavia' } },   // Q723887: 337 m, está en el que queda; Q162353: 57 m, está en el que queda; Q369075: 48 m, está en el que queda; Q752555: 122 m, está en el que queda; Q1133288: 83 m, está en el que queda y es parte del que queda; Q655172: 102 m, está en el que queda; Q200642: 483 m; Q430792: 410 m, está en el que queda; Q529806: 464 m
    { queda: 'Q947037', nombre: 'Plaza Barberini', adentro: { Q267971: 'Fuente del Tritón' } },   // 0 m, está en el que queda
    { queda: 'Q265384', nombre: 'Columna de Marco Aurelio', adentro: { Q63785: 'Plaza Colonna' } },   // 26 m
    { queda: 'Q216568', nombre: 'Foros imperiales', adentro: { Q211295: 'Foro de Trajano' }, datosDe: 'Q211295' },   // 112 m, es uno de los foros imperiales (Wikipedia)
  ],
  // Londres
  londres: [
    { queda: 'l-trafalgar', nombre: 'Trafalgar Square', adentro: { Q842089: 'Columna de Nelson' } },   // 30 m
    { queda: 'l-hydepark', nombre: 'Hyde Park', noEs: { Q1330941: 'Parques Reales de Londres' } },   // 91 m, tiene como parte al que queda y el que queda es parte de él
    { queda: 'l-bigben', nombre: 'Big Ben y Palacio de Westminster', adentro: { Q1858077: 'Torre Victoria' } },   // 270 m
    { queda: 'l-buckingham', nombre: 'Palacio de Buckingham', adentro: { Q1333411: 'Victoria Memorial' }, noEs: { Q1459037: 'Royal Collection' } },   // Q1333411: 99 m; Q1459037: 45 m, la colección está repartida en más de trece residencias
  ],
  // Madrid
  madrid: [
    { queda: 'm-reina', nombre: 'Museo Reina Sofía', igual: { Q460889: 'Museo Nacional Centro de Arte Reina Sofía' } },   // 34 m
    { queda: 'm-cristal', nombre: 'Palacio de Cristal (Retiro)', igual: { Q2420025: 'Palacio de Cristal del Retiro' } },   // 22 m
    { queda: 'm-cibeles', nombre: 'Plaza de Cibeles', adentro: { Q2736564: 'Fuente de Cibeles' } },   // 14 m, está en el que queda
    { queda: 'm-alcala', nombre: 'Puerta de Alcalá', adentro: { Q4967671: 'Plaza de la Independencia' } },   // 16 m, el que queda está ahí
    { queda: 'm-thyssen', nombre: 'Museo Thyssen-Bornemisza', adentro: { Q5358601: 'Palacio de Villahermosa' } },   // 55 m, lo ocupa el que queda y el que queda está ahí
    { queda: 'm-sol', nombre: 'Puerta del Sol', adentro: { Q3887613: 'Oso y Madroño' } },   // 88 m, está en el que queda
    { queda: 'm-granvia', nombre: 'Gran Vía y edificio Metrópolis', igual: { Q1324163: 'Gran Vía' } },   // 529 m
    { queda: 'Q970525', nombre: 'Plaza de Colón', adentro: { Q2882441: 'Cristóbal Colón' } },   // 91 m
  ],
  // Barcelona
  barcelona: [
    { queda: 'b-reial', nombre: 'Plaça Reial', igual: { Q1519964: 'Plaza Real' } },   // 33 m
    { queda: 'b-campnou', nombre: 'Spotify Camp Nou (museo y tour)', igual: { Q616238: 'Museo del Fútbol Club Barcelona' } },   // 189 m, está en el que queda
    { queda: 'b-muhba', nombre: 'Museo de Historia de Barcelona (MUHBA)', adentro: { Q14924660: 'Casa Padellás', Q1116546: 'Palacio Real Mayor de Barcelona', Q3896289: 'Capilla de Santa Ágata' } },   // Q14924660: 11 m, lo ocupa el que queda; Q1116546: 19 m; Q3896289: 31 m
    { queda: 'Q9046889', nombre: 'Museo de Ciencias Naturales de Barcelona', adentro: { Q2842986: 'Edificio Forum' }, datosDe: 'Q2842986' },   // 34 m, lo ocupa el que queda y el que queda está ahí
    { queda: 'Q19256590', nombre: 'Basílica de la Purísima Concepción', noEs: { Q3354707: 'Monasterio de Jonqueres' } },   // 973 m
  ],
  // Múnich
  munich: [
    { queda: 'mu-marienplatz', nombre: 'Marienplatz y el Glockenspiel', adentro: { Q824403: 'Columna de María', Q1419864: 'Fischbrunnen' } },   // Q824403: 22 m; Q1419864: 57 m, está en el que queda
    { queda: 'Q464404', nombre: 'Staatliche Graphische Sammlung München', adentro: { Q320557: 'Münchner Haus der Kulturinstitute' } },   // 7 m, lo ocupa el que queda y el que queda está ahí
    { queda: 'mu-olympia', nombre: 'Parque y Torre Olímpica', igual: { Q383296: 'Parque olímpico de Munich' } },   // 520 m, el que queda está sobre él
    { queda: 'Q561084', nombre: 'Königsplatz', adentro: { Q822301: 'Propileos' } },   // 103 m
    { queda: 'Q152974', nombre: 'Stachus', adentro: { Q567400: 'Karlstor' }, min: 20 },   // 77 m
    { queda: 'mu-altepin', nombre: 'Alte Pinakothek', noEs: { Q812285: 'Colecciones de Pinturas del Estado de Baviera' } },   // 202 m, tiene como parte al que queda y el que queda es parte de él
    { queda: 'Q153829', nombre: 'Alter Botanischer Garten', adentro: { Q879386: 'Fuente de Neptuno' }, noEs: { Q319069: 'Glaspalast' } },   // Q879386: 95 m, está sobre el que queda; Q319069: 59 m, está sobre el que queda
  ],
  // Berlín
  berlin: [
    { queda: 'be-dhm', nombre: 'Museo de Historia Alemana', igual: { Q688335: 'Museo Histórico Alemán' }, adentro: { Q196970: 'Zeughaus' } },   // Q688335: 29 m; Q196970: 0 m, lo ocupa el que queda y el que queda está ahí
    { queda: 'be-tiergarten', nombre: 'Tiergarten', igual: { Q694020: 'Tiergarten' } },   // 1147 m
    { queda: 'be-kadewe', nombre: 'KaDeWe', igual: { Q686011: 'Kaufhaus des Westens' } },   // 19 m
    { queda: 'be-neues', nombre: 'Neues Museum (Nefertiti)', adentro: { Q254156: 'Museo Egipcio de Berlín' } },   // 27 m, está en el que queda y es parte del que queda y ocupa el que queda
    { queda: 'be-muro', nombre: 'Memorial del Muro (Bernauer Straße)', igual: { Q95517: 'Gedenkstätte Berliner Mauer' } },   // 42 m
    { queda: 'Q157298', nombre: 'Museo de Pérgamo', adentro: { Q1954632: 'Museum für Islamische Kunst' } },   // 35 m, es parte del que queda y ocupa el que queda
    { queda: 'be-nationalgalerie', nombre: 'Alte Nationalgalerie', noEs: { Q162610: 'Galería Nacional de Berlín' } },   // 190 m, el que queda es parte de él
    { queda: 'Q20196262', nombre: 'Humboldt Forum', adentro: { Q688353: 'Museo etnológico de Berlín', Q370045: 'Museo de arte asiático de Berlín' } },   // Q688353: 0 m; Q370045: 0 m, es parte del que queda
    { queda: 'be-brandeburgo', nombre: 'Puerta de Brandeburgo', adentro: { Q156716: 'Plaza de París' } },   // 81 m
  ],
  // Venecia
  venecia: [
    { queda: 'v-vetro', nombre: 'Museo del Vidrio (Murano)', igual: { Q3867986: 'Museo del vetro di Murano' } },   // 298 m
    { queda: 'Q3867834', nombre: 'Museo de Historia Natural de Venecia', adentro: { Q182708: 'Fondaco dei Turchi' } },   // 59 m, tiene como parte al que queda y el que queda está ahí
    { queda: 'v-piazza', nombre: 'Plaza San Marcos', adentro: { Q10510932: 'Piazzetta San Marco', Q943347: 'Colonne di San Marco e San Todaro', Q3902500: 'Piazzetta dei Leoncini' } },   // Q10510932: 96 m, es parte del que queda; Q943347: 140 m; Q3902500: 115 m
    { queda: 'v-campanile', nombre: 'Campanile de San Marcos', adentro: { Q1447296: 'Loggetta de Sansovino' } },   // 15 m, es parte del que queda
    { queda: 'Q3654630', nombre: 'Campo Santi Giovanni e Paolo', adentro: { Q473237: 'Monumento a Bartolomeo Colleoni' } },   // 6 m, está en el que queda
    { queda: 'Q1470912', nombre: 'Museo Correr', adentro: { Q15961396: 'Museo Arqueológico Nacional de Venecia' } },   // 72 m
  ],
  // Milán
  milan: [
    { queda: 'Q261233', nombre: 'Museo del Novecento', adentro: { Q1107168: 'Palazzo dell\'Arengario' } },   // 13 m, lo ocupa el que queda y el que queda está ahí
    { queda: 'Q2054135', nombre: 'Gallerie d\'Italia – Milano', adentro: { Q3891432: 'Palacio del Banco Comercial Italiano' } },   // 41 m, el que queda está ahí y el que queda es parte de él
    { queda: 'Q3757721', nombre: 'Galería de Arte Moderno', adentro: { Q839379: 'Villa Real' } },   // 11 m, lo ocupa el que queda y el que queda está ahí
    { queda: 'Q776576', nombre: 'Arco della Pace', igual: { Q3875281: 'Puerta Sempione' } },   // 31 m, tiene como parte al que queda y el que queda es parte de él
    { queda: 'Q51108', nombre: 'Piazza del Duomo', adentro: { Q3862632: 'Monumento a Víctor Manuel II' } },   // 59 m, está en el que queda
    { queda: 'Q18068', nombre: 'Catedral de Milán', adentro: { Q3842780: 'Madonnina' } },   // 104 m, está en el que queda
    { queda: 'Q150066', nombre: 'Pinacoteca de Brera', adentro: { Q21748501: 'Palacio de Brera' } },   // 1034 m, lo ocupa el que queda y el que queda está ahí
    { queda: 'Q23354', nombre: 'Castillo Sforzesco', adentro: { Q3905124: 'Pinacoteca del Castello Sforzesco', Q3867896: 'Museo degli strumenti musicali', Q3868354: 'Museo Egipcio de Milán', Q3867848: 'Museo de Arte Antiguo', Q3701582: 'Museo dei Mobili e delle Sculture Lignee' }, min: 120, datosDe: 'Q3905124' },   // Q3905124: 150 m, está en el que queda; Q3867896: 97 m; Q3868354: 11 m; Q3867848: 95 m; Q3701582: 46 m
    { queda: 'Q608405', nombre: 'Cementerio monumental de Milán', adentro: { Q954402: 'Civico Mausoleo Palanti' } },   // 75 m, está en el que queda
    { queda: 'Q2783781', nombre: 'Piazza San Babila', adentro: { Q46374484: 'Colonna del Leone' } },   // 38 m
  ],
  // Salzburgo
  salzburgo: [
    { queda: 'Q875404', nombre: 'Salzburger Residenz', adentro: { Q1248553: 'Residenzgalerie' } },   // 0 m, está en el que queda
    { queda: 'Q2215920', nombre: 'Museo de Salzburgo', adentro: { Q1979726: 'Neue Residenz' } },   // 31 m, es parte del que queda y el que queda lo tiene como parte
  ],
  // Ámsterdam
  amsterdam: [
    { queda: 'Q1429748', nombre: 'Munttoren', adentro: { Q683180: 'Muntplein' }, datosDe: 'Q683180' },   // 0 m, la torre se mira desde la plaza
    { queda: 'Q839050', nombre: 'Plaza Dam', adentro: { Q473851: 'Nationaal Monument op de Dam' } },   // 65 m
    { queda: 'Q1568693', nombre: 'Nieuwmarkt', adentro: { Q2466999: 'Waag' } },   // 28 m, está en esa plaza (Wikipedia)
    { queda: 'Q1409805', nombre: 'Leidseplein', noEs: { Q2260956: 'Leidsepoort' } },   // 87 m, derribada en 1862 (Wikipedia)
    { queda: 'Q2134254', nombre: 'The Amsterdam Dungeon', noEs: { Q3913391: 'Heilige Stede' } },   // 26 m, derribada en 1908 (Wikipedia)
  ],
  // Lisboa
  lisboa: [
    { queda: 'li-padrao', nombre: 'Padrão dos Descobrimentos', igual: { Q1133712: 'Monumento a los Descubrimientos' } },   // 9 m
    { queda: 'li-luzia', nombre: 'Mirador de Santa Luzia', igual: { Q6837314: 'Mirador de Santa Lucía' } },   // 1 m
    { queda: 'li-alcantara', nombre: 'Mirador de São Pedro de Alcântara', igual: { Q6672039: 'Jardín de São Pedro de Alcântara' } },   // 25 m
    { queda: 'li-estrela', nombre: 'Jardín de la Estrela', igual: { Q10306236: 'Jardim da Estrela' } },   // 109 m
    { queda: 'li-panteon', nombre: 'Panteón Nacional', igual: { Q1601019: 'Igreja de Santa Engrácia' } },   // 26 m
    { queda: 'li-carmo', nombre: 'Convento do Carmo', igual: { Q1146790: 'Museu Arqueológico do Carmo' } },   // 50 m, ocupa el que queda
    { queda: 'Q959567', nombre: 'Praça dos Restauradores', adentro: { Q16990265: 'Monumento de los Restauradores' } },   // 0 m, está en el que queda
    { queda: 'li-comercio', nombre: 'Plaza del Comercio', adentro: { Q18476235: 'Estátua equestre de Dom José I' }, noEs: { Q1939953: 'Palacio de Ribeira' } },   // Q18476235: 7 m; Q1939953: 97 m, ya no existe: se cayó en el terremoto de 1755
    { queda: 'li-maat', nombre: 'MAAT', adentro: { Q1262183: 'Museo de la Electricidad de Lisboa' } },   // 253 m
    { queda: 'Q116125', nombre: 'Teatro Nacional Doña María II', noEs: { Q1342595: 'Palacio de los Estaus' } },   // 1 m
  ],
  // Praga
  praga: [
    { queda: 'p-mucha', nombre: 'Museo Mucha', igual: { Q959038: 'Muchovo muzeum' } },   // 79 m
    { queda: 'p-wenceslao', nombre: 'Plaza de Wenceslao', adentro: { Q3497632: 'Pomník svatého Václava' } },   // 183 m, está en el que queda
    { queda: 'p-castillo', nombre: 'Castillo de Praga', adentro: { Q1437065: 'Basílica de San Jorge de Praga', Q2340793: 'Antiguo Palacio Real', Q3506740: 'Daliborka', Q7479717: 'Mihulka' } },   // Q1437065: 125 m, está en el que queda y es parte del que queda; Q2340793: 93 m, es parte del que queda y el que queda lo tiene como parte; Q3506740: 360 m, es parte del que queda y el que queda lo tiene como parte; Q7479717: 55 m, es parte del que queda y el que queda lo tiene como parte
    { queda: 'p-judio', nombre: 'Barrio Judío (Museo Judío)', adentro: { Q599211: 'Pinkasova synagoga', Q517766: 'Sinagoga Maisel', Q990003: 'Sinagoga Española', Q898588: 'Sinagoga de Klausen', Q438026: 'Antiguo Cementerio Judío' } },   // Q599211: 111 m, lo ocupa el que queda; Q517766: 144 m; Q990003: 206 m; Q898588: 55 m; Q438026: 64 m
    { queda: 'Q1503199', nombre: 'Iglesia de Santa María de la Victoria', adentro: { Q603573: 'Niño Jesús de Praga' } },   // 25 m
    { queda: 'p-reloj', nombre: 'Plaza de la Ciudad Vieja y Reloj astronómico', adentro: { Q3499497: 'Monumento a Jan Hus' } },   // 34 m
  ],
  // Viena
  viena: [
    { queda: 'vi-prater', nombre: 'Prater (Hauptallee)', igual: { Q3487269: 'Prater' } },   // 432 m, está sobre el que queda y el que queda lo tiene como parte
    { queda: 'vi-belvedere', nombre: 'Belvedere (El beso de Klimt)', igual: { Q303139: 'Galería Belvedere' } },   // 24 m, es parte del que queda y ocupa el que queda
    { queda: 'Q689043', nombre: 'Palais Liechtenstein', adentro: { Q1824069: 'Museo Liechtenstein' } },   // 0 m
    { queda: 'Q666713', nombre: 'Globenmuseum', adentro: { Q610784: 'Palais Mollard-Clary' } },   // 34 m, tiene como parte al que queda y el que queda es parte de él
    { queda: 'vi-equitacion', nombre: 'Escuela Española de Equitación', adentro: { Q774259: 'Stallburg' } },   // 82 m
    { queda: 'Q240744', nombre: 'Cementerio central de Viena', adentro: { Q16102021: 'Iglesia de San Carlos Borromeo' } },   // 15 m, está en el que queda y es parte del que queda
    { queda: 'Q177008', nombre: 'Monumento a los Héroes del Ejército Rojo', adentro: { Q686552: 'Schwarzenbergplatz' } },   // 67 m
    { queda: 'Q699937', nombre: 'Graben', adentro: { Q688614: 'Pestsäule' }, min: 20 },   // 14 m, está en el que queda
  ],
  // Florencia
  florencia: [
    { queda: 'Q10855544', nombre: 'Galería de la Academia de Florencia', adentro: { Q179900: 'David' } },   // 52 m, está en el que queda
    { queda: 'Q1357573', nombre: 'Capilla de los Médici', adentro: { Q660876: 'Sacristía Nueva de San Lorenzo' }, min: 45 },   // 56 m, es parte del que queda y el que queda lo tiene como parte
    { queda: 'Q51175', nombre: 'Iglesia de Santa María Novella', adentro: { Q2593098: 'Capilla Tornabuoni' } },   // 92 m, está en el que queda y es parte del que queda y el que queda lo tiene como parte
    { queda: 'Q1062114', nombre: 'Iglesia de la Santa Trinidad de Florencia', adentro: { Q526637: 'Capilla Sassetti' } },   // 17 m, está en el que queda y es parte del que queda y el que queda lo tiene como parte
    { queda: 'Q51177', nombre: 'Basílica de la Santa Cruz', adentro: { Q600355: 'Capilla Pazzi' }, min: 60, datosDe: 'Q600355' },   // 119 m, está en el que queda y es parte del que queda y el que queda lo tiene como parte
    { queda: 'Q911047', nombre: 'Palacio Medici Riccardi', adentro: { Q737232: 'Cappella dei Magi' } },   // 23 m, es parte del que queda y el que queda lo tiene como parte
    { queda: 'Q271928', nombre: 'Palazzo Vecchio', adentro: { Q1089115: 'Studiolo de Francisco I' } },   // 55 m, está en el que queda y es parte del que queda
    { queda: 'Q839746', nombre: 'Loggia della Signoria', adentro: { Q599034: 'Perseo con la cabeza de Medusa' } },   // 11 m, está en el que queda y el que queda lo tiene como parte
    { queda: 'Q849846', nombre: 'Plaza de la Señoría', adentro: { Q645374: 'Fuente de Neptuno' } },   // 44 m, está en el que queda
    { queda: 'Q29286', nombre: 'Palacio Pitti', adentro: { Q866498: 'Galería Palatina' }, min: 120, datosDe: 'Q866498' },   // 6 m, está en el que queda y es parte del que queda y el que queda lo tiene como parte
    { queda: 'Q7406653', nombre: 'Museo Salvatore Ferragamo', adentro: { Q281532: 'Palazzo Spini Feroni' } },   // 0 m, el que queda está ahí
    { queda: 'Q1283790', nombre: 'Plaza de la República', adentro: { Q96747966: 'Colonna dell\'abbondanza' } },   // 40 m, está en el que queda
    { queda: 'Q917483', nombre: 'Loggia del Mercato Nuovo', adentro: { Q1713758: 'Fontana del Porcellino' } },   // 12 m, está en el que queda
    { queda: 'Q1088207', nombre: 'Piazza della Libertà', adentro: { Q3621797: 'Arco de Triunfo de Florencia', Q3908786: 'Porta San Gallo' } },   // Q3621797: 37 m, está en el que queda; Q3908786: 23 m, está en el que queda
    { queda: 'Q888825', nombre: 'Jardín de Bóboli', adentro: { Q22936182: 'Obelisco di Boboli' } },   // 429 m, está en el que queda
  ],
  // Budapest
  budapest: [
    { queda: 'Q1092030', nombre: 'Castillo de Vajdahunyad', adentro: { Q12815213: 'Museo Agrícola Húngaro' } },   // 90 m, está en el que queda y es parte del que queda y el que queda lo tiene como parte
    { queda: 'Q299975', nombre: 'Plaza de la Libertad', adentro: { Q17395483: 'Monumento a las Víctimas de la Ocupación Alemana' } },   // 0 m
    { queda: 'Q252071', nombre: 'Galería Nacional Húngara', adentro: { Q16854089: 'Nádori kripta' } },   // 9 m, es parte del que queda
    { queda: 'Q623345', nombre: 'Aquincum', adentro: { Q722554: 'Aquincumi Múzeum' }, min: 90, datosDe: 'Q722554' },   // 168 m
    { queda: 'Q46313', nombre: 'Castillo de Buda', adentro: { Q6791545: 'Fuente Matías' } },   // 47 m
    { queda: 'Q299973', nombre: 'Plaza de los Héroes', adentro: { Q1177277: 'Millenniumi emlékmű' } },   // 33 m
    { queda: 'Q1625053', nombre: 'Holokauszt Dokumentációs Központ és Emlékgyűjtemény', adentro: { Q80409571: 'Páva utcai zsinagóga' } },   // 85 m
    { queda: 'Q920826', nombre: 'Plaza Kossuth', adentro: { Q6433434: 'Monumento a Kossuth' } },   // 135 m
    { queda: 'Q240284', nombre: 'Clark Ádám tér', adentro: { Q161181: '„0” kilométerkő' } },   // 53 m, está en esa plaza (Wikipedia)
    { queda: 'Q922178', nombre: 'Zoológico y Jardín botánico de Budapest', noEs: { Q723078: 'Budapesti Vidám Park' } },   // 349 m, cerró en 2013 y el zoológico se quedó con el terreno (Wikipedia)
  ],
  // Estambul
  estambul: [
    { queda: 'Q525939', nombre: 'Museo de Arte Turco e Islámico', adentro: { Q1655940: 'İbrahim Paşa Sarayı' } },   // 2 m, lo ocupa el que queda
    { queda: 'Q776353', nombre: 'Columna de Arcadio', adentro: { Q1247271: 'Foro de Arcadio' } },   // 14 m, el que queda está ahí
    { queda: 'Q1247287', nombre: 'Columna de Constantino', adentro: { Q1231380: 'Foro de Constantino' }, min: 20 },   // 44 m
    { queda: 'Q636978', nombre: 'Museo arqueológico de Estambul', adentro: { Q3294735: 'Çinili Köşk' } },   // 43 m, el que queda está ahí
    { queda: 'Q632795', nombre: 'Fortaleza de Yedikule', adentro: { Q592270: 'Puerta Aurea' } },   // 75 m
    { queda: 'Q1472490', nombre: 'Palacio de los Porfirogenetas', adentro: { Q879941: 'Palacio de Blanquerna' } },   // 2 m
    { queda: 'Q170495', nombre: 'Palacio de Topkapı', adentro: { Q1721042: 'Altin kafes' }, min: 150 },   // 96 m
    { queda: 'Q736072', nombre: 'Plaza Taksim', adentro: { Q1143790: 'Monumento a la República' } },   // 70 m
    { queda: 'Q763854', nombre: 'Obelisco de Teodosio', adentro: { Q588892: 'Columna de las Serpientes', Q742474: 'Obelisco de Constantino', Q322920: 'Fuente Alemana' }, min: 30 },   // Q588892: 54 m; Q742474: 89 m; Q322920: 160 m, los cuatro están en el antiguo hipódromo (Wikipedia)
    { queda: 'Q80541', nombre: 'Mezquita Azul', noEs: { Q1152384: 'Palacio de Dafne' } },   // 97 m, ya no existe: está debajo de la mezquita (Wikipedia)
    { queda: 'Q12506', nombre: 'Santa Sofía', noEs: { Q1187380: 'Augustaion', Q1231440: 'Columna de Justiniano' } },   // Q1187380: 92 m, ya no existe: hoy es la plaza de Santa Sofía (Wikipedia); Q1231440: 123 m, estaba en esa plaza y tampoco existe
  ],
  // Edimburgo
  edimburgo: [
    { queda: 'Q212065', nombre: 'Castillo de Edimburgo', adentro: { Q2061784: 'Capilla de Santa Margarita', Q7437874: 'Scottish National War Memorial' }, min: 120 },   // Q2061784: 39 m, está en el que queda; Q7437874: 62 m, es parte del que queda
    { queda: 'Q505950', nombre: 'Palacio de Holyrood', adentro: { Q966862: 'Abadía de Holyrood' } },   // 68 m
    { queda: 'Q980646', nombre: 'Princes Street Gardens', adentro: { Q7369346: 'Fuente Ross' }, noEs: { Q4327251: 'Nor Loch' } },   // Q7369346: 7 m, está en el que queda; Q4327251: 186 m, era el lago: lo vaciaron y hoy es el parque
    { queda: 'Q2876448', nombre: 'Cementerio Greyfriars', adentro: { Q2113456: 'Greyfriars Kirk' } },   // 55 m, el que queda es parte de él
  ],
  // Atenas
  atenas: [
    { queda: 'Q19363322', nombre: 'Antiguo Parlamento de Grecia', adentro: { Q822101: 'National Historical Museum', Q4343385: 'Estatua ecuestre de Theodoros Kolokotronis' } },   // Q822101: 10 m, está en el que queda y ocupa el que queda; Q4343385: 51 m
    { queda: 'Q131013', nombre: 'Acrópolis de Atenas', adentro: { Q10288: 'Partenón', Q242741: 'Erecteión', Q384813: 'Templo de Atenea Niké', Q3407649: 'Propileos de Atenas', Q683988: 'Antiguo templo de Atenea', Q2070605: 'Atenea Partenos', Q394211: 'Aglaureion' }, min: 120 },   // Q10288: 46 m, es parte del que queda y el que queda lo tiene como parte; Q242741: 59 m, está en el que queda y es parte del que queda y el que queda lo tiene como parte; Q384813: 108 m, es parte del que queda y el que queda lo tiene como parte; Q3407649: 88 m, está en el que queda y es parte del que queda y el que queda lo tiene como parte; Q683988: 39 m, está en el que queda y es parte del que queda; Q2070605: 75 m; Q394211: 219 m, está en el que queda
    { queda: 'Q395367', nombre: 'Ágora de Atenas', adentro: { Q756824: 'Hefestión', Q2383284: 'Museo del Ágora de Atenas', Q2405583: 'Templo de Ares', Q745797: 'Odeón de Agripa', Q3142437: 'Templo de Apolo Patroos', Q2615369: 'Iglesia de los Santos Apóstoles' }, noEs: { Q3250992: 'Aristogitón y Harmodio' }, min: 120 },   // Q756824: 119 m, es parte del que queda; Q2383284: 146 m; Q2405583: 64 m, está en el que queda; Q745797: 61 m, está en el que queda; Q3142437: 67 m, está en el que queda; Q2615369: 161 m, está en el que queda; Q3250992: 80 m, se perdió; las copias están en Nápoles (Wikipedia)
    { queda: 'Q630974', nombre: 'Cerámico', adentro: { Q3708916: 'Dípilon', Q2372311: 'Pompeion', Q2574469: 'Museo Arqueológico del Cerámico' }, min: 75, datosDe: 'Q2574469' },   // Q3708916: 45 m, está en el que queda; Q2372311: 22 m, está en el que queda; Q2574469: 1268 m
    { queda: 'Q1227044', nombre: 'Teatro de Dioniso', adentro: { Q1905296: 'Estoa de Eumenes', Q2290491: 'Monumento de Trasilo', Q2278514: 'Asclepeion de Atenas', Q3323331: 'Monumento corégico de Nicias' } },   // Q1905296: 147 m; Q2290491: 69 m; Q2278514: 95 m; Q3323331: 78 m
    { queda: 'Q3531128', nombre: 'Tomb of the Unknown Soldier, Athens', adentro: { Q7084890: 'Antiguo Palacio Real' }, min: 20 },   // 52 m, el que queda está ahí: es el Parlamento, se ve por fuera (el cambio de guardia)
    { queda: 'Q1435551', nombre: 'Ágora romana de Atenas', adentro: { Q372717: 'Torre de los Vientos', Q5445954: 'Mezquita de Fethiye' }, min: 45, datosDe: 'Q372717' },   // Q372717: 78 m, está en el que queda; Q5445954: 52 m, está en el que queda
  ],
  // Sevilla
  sevilla: [
    { queda: 'Q231606', nombre: 'Catedral de Santa María de la Sede de Sevilla', adentro: { Q834479: 'Giralda', Q6153784: 'Tumba de Cristóbal Colón' }, min: 90 },   // Q834479: 78 m, es parte del que queda y el que queda lo tiene como parte; Q6153784: 44 m, está en el que queda
    { queda: 'Q8343569', nombre: 'Centro Andaluz de Arte Contemporáneo de Sevilla', adentro: { Q97641872: 'Antiguo Monasterio de la Cartuja de Santa María de las Cuevas' } },   // 26 m, lo ocupa el que queda y el que queda está ahí
    { queda: 'Q3087671', nombre: 'Metropol Parasol', adentro: { Q3906567: 'Plaza de la Encarnación' }, min: 45 },   // 36 m, está en esa plaza (Wikipedia)
  ],
  // Oporto
  oporto: [
    { queda: 'Q18484034', nombre: 'Centro Portugués de Fotografía', adentro: { Q9672205: 'Cadeia da Relação' } },   // 14 m, lo ocupa el que queda
    { queda: 'Q6541071', nombre: 'Praça da Liberdade', adentro: { Q11783: 'Monumento de Pedro IV de Portugal' } },   // 3 m
    { queda: 'Q1954380', nombre: 'Museu de Arte Contemporânea de Serralves', adentro: { Q2940773: 'Casa de Serralves' }, min: 120 },   // 261 m
  ],
  // Copenhague
  copenhague: [
    { queda: 'Q2178686', nombre: 'Rådhuspladsen', adentro: { Q2386053: 'Dragespringvandet' } },   // 43 m, está en el que queda
    { queda: 'Q4572749', nombre: 'Amagertorv', adentro: { Q3428616: 'Fuente Stork' } },   // 25 m, está en el que queda
    { queda: 'Q3289837', nombre: 'Gammeltorv', adentro: { Q3431282: 'Caritasbrønden' } },   // 7 m, está en el que queda
    { queda: 'Q648166', nombre: 'Museo Nacional de Dinamarca', adentro: { Q590286: 'Piedra rúnica de Kingittorsuaq', Q1605736: 'Tryggevældestenen' } },   // Q590286: 38 m, está en el que queda; Q1605736: 41 m, está en el que queda
    { queda: 'Q2010247', nombre: 'Ayuntamiento de Copenhague', adentro: { Q3071851: 'Reloj Mundial de Jens Olsen' } },   // 61 m, está en el que queda
    { queda: 'Q110289', nombre: 'Jardines de Tivoli', adentro: { Q1270418: 'Dæmonen' } },   // 146 m, está en el que queda
    { queda: 'Q221812', nombre: 'Kastellet', adentro: { Q751541: 'Kastelskirken' } },   // 40 m, está en el que queda
    { queda: 'Q940733', nombre: 'Palacio de Christiansborg', adentro: { Q4585653: 'Castillo de Absalón' }, min: 120 },   // 122 m
  ],
  // Estocolmo
  estocolmo: [
    { queda: 'Q579854', nombre: 'Gamla Stan', igual: { Q3284547: 'Stadsholmen' } },   // 35 m, está en el que queda y el que queda está sobre él
    { queda: 'Q750444', nombre: 'Palacio Real de Estocolmo', adentro: { Q10671642: 'Slottskyrkan', Q147009: 'Castillo de Tre Kronor' } },   // Q10671642: 61 m, es parte del que queda; Q147009: 95 m
    { queda: 'Q1726607', nombre: 'Museo de Antigüedades Nacionales de Suecia', adentro: { Q1750428: 'Ekonomiska museet - Kungliga myntkabinettet' } },   // 0 m
  ],
  // Cracovia
  cracovia: [
    { queda: 'Q5101500', nombre: 'Museo Histórico de Cracovia', adentro: { Q11749876: 'Krzysztofory w Krakowie' } },   // 2 m
    { queda: 'Q638519', nombre: 'Catedral de Wawel', adentro: { Q143915: 'La Capilla de Sigismundo en Wawel', Q7589531: 'Cripta de San Leonardo', Q11748568: 'Krypta Wieszczów Narodowych na Wawelu' } },   // Q143915: 22 m, es parte del que queda y el que queda lo tiene como parte; Q7589531: 23 m; Q11748568: 17 m, está en el que queda y el que queda lo tiene como parte
    { queda: 'Q18820', nombre: 'Castillo de Wawel', igual: { Q7975612: 'Zamek Królewski na Wawelu – Państwowe Zbiory Sztuki' }, adentro: { Q900540: 'Brama Herbowa na Wawelu' } },   // Q7975612: 95 m, está en el que queda; Q900540: 127 m
    { queda: 'Q3618', nombre: 'Sinagoga Remuh', adentro: { Q115001: 'Cmentarz Remuh w Krakowie' } },   // 30 m
    { queda: 'Q11814805', nombre: 'Pałac Mańkowskich w Krakowie', noEs: { Q6944419: 'Muzeum Lenina w Krakowie' } },   // 26 m
    { queda: 'Q194616', nombre: 'Museo Etnográfico de Cracovia', adentro: { Q15880176: 'Ratusz na Kazimierzu' } },   // 18 m, es la sede del museo (Wikipedia)
  ],
  // Dubrovnik
  dubrovnik: [
    { queda: 'Q931733', nombre: 'Murallas de Dubrovnik', adentro: { Q674521: 'Minčeta', Q3508984: 'Bokar' }, min: 120, datosDe: 'Q674521' },   // Q674521: 318 m; Q3508984: 184 m
    { queda: 'Q12640048', nombre: 'Pomorski muzej', adentro: { Q12644033: 'Tvrđava Sv. Ivan u Dubrovniku' } },   // 39 m
  ],
  // Dublín
  dublin: [
    { queda: 'Q1672830', nombre: 'Biblioteca Nacional de Irlanda', adentro: { Q6071135: 'Irish Queer Archive' } },   // 0 m
    { queda: 'Q742767', nombre: 'Castillo de Dublín', adentro: { Q4884577: 'Capilla Real de Dublín' } },   // 85 m, es parte del que queda
  ],
  // Brujas
  brujas: [
    { queda: 'Q917183', nombre: 'Iglesia de Nuestra Señora', adentro: { Q567833: 'Madonna de Brujas' } },   // 8 m, está en el que queda
  ],
  // Nápoles
  napoles: [
    { queda: 'Q897839', nombre: 'Capilla Sansevero', adentro: { Q3697674: 'Cristo velado' } },   // 0 m, está en el que queda
    { queda: 'Q637248', nombre: 'Museo Arqueológico Nacional de Nápoles', adentro: { Q3523: 'Gabinetto Segreto' } },   // 26 m, está en el que queda y es parte del que queda
    { queda: 'Q290549', nombre: 'Museo Nacional de Capodimonte', adentro: { Q4115652: 'Palacio Real de Capodimonte' } },   // 15 m
    { queda: 'Q718633', nombre: 'Plaza Trieste y Trento', adentro: { Q3747349: 'Fuente de la Alcachofa' } },   // 0 m
    { queda: 'Q1236912', nombre: 'Pizzofalcone', igual: { Q2794197: 'Monte Echia' } },   // 0 m
    { queda: 'Q3329345', nombre: 'Museo Nacional de San Martino', adentro: { Q859732: 'Cartuja de San Martino' } },   // 50 m, tiene como parte al que queda y el que queda es parte de él
    { queda: 'Q977606', nombre: 'Cripta Napolitana', adentro: { Q17053341: 'Tomba di Virgilio' } },   // 1 m
    { queda: 'Q719089', nombre: 'Piazza del Municipio', adentro: { Q834138: 'Fuente de Neptuno' } },   // 109 m, hoy está en esa plaza (Wikipedia)
    { queda: 'Q645041', nombre: 'Castel dell\'Ovo', adentro: { Q1549763: 'Islote de Megaride' }, noEs: { Q4012739: 'Villa di Licinio Lucullo' }, min: 75 },   // Q1549763: 100 m, es el islote del castillo (Wikipedia); Q4012739: 33 m, estaba ahí y no queda nada (Wikipedia)
  ],
  // Granada
  granada: [
    { queda: 'Q47476', nombre: 'Alhambra', adentro: { Q72622974: 'Partal', Q52866272: 'Alcazaba de la Alhambra', Q525811: 'Generalife', Q2046808: 'Palacio de Carlos V' }, min: 180 },   // Q72622974: 120 m, está en el que queda y es parte del que queda; Q52866272: 323 m, es parte del que queda; Q525811: 268 m; Q2046808: 128 m
  ],
  // Bruselas
  bruselas: [
    { queda: 'Q968055', nombre: 'Museo de la Ciudad de Bruselas', adentro: { Q14505682: 'Maison du Roi' } },   // 2 m, lo ocupa el que queda y el que queda está ahí
    { queda: 'Q377500', nombre: 'Museos Reales de Bellas Artes de Bélgica', adentro: { Q3330782: 'Musée Oldmasters', Q17354571: 'Musée Fin-de-Siècle' }, datosDe: 'Q3330782' },   // Q3330782: 0 m, es parte del que queda; Q17354571: 0 m, es parte del que queda
    { queda: 'Q1547264', nombre: 'Iglesia de Notre Dame de Laeken', adentro: { Q2239532: 'Cripta Real de Laeken' } },   // 75 m, está en el que queda
    { queda: 'Q2478731', nombre: 'Plaza de Luxemburgo', adentro: { Q16509720: 'Monument à John Cockerill' } },   // 10 m
    { queda: 'Q109937087', nombre: 'Porte de Hal', adentro: { Q83529852: 'Fortifications de Bruxelles' } },   // 7 m
    { queda: 'Q1101790', nombre: 'Parque del Cincuentenario', adentro: { Q2859916: 'Arcada del Cincuentenario' }, min: 60 },   // 15 m, está en el que queda
    { queda: 'Q1821749', nombre: 'Place de Brouckère', noEs: { Q2250817: 'Iglesia de los Agustinos' } },   // 55 m, demolida en 1893 (Wikipedia)
  ],
  // Lucerna
  lucerna: [
    { queda: 'Q25225', nombre: 'Kapellbrücke', adentro: { Q2551817: 'Wasserturm' }, min: 20 },   // 62 m, es parte del que queda y el que queda lo tiene como parte
    { queda: 'Q670595', nombre: 'Museo Suizo de Transporte', adentro: { Q3329191: 'Hans Erni Museum' } },   // 122 m, es parte del que queda
  ],
  // Valencia
  valencia: [
    { queda: 'Q9046886', nombre: 'Museo Nacional de Cerámica y de las Artes Suntuarias González Martí', adentro: { Q1993940: 'Palacio del Marqués de Dos Aguas' } },   // 6 m, lo ocupa el que queda y el que queda está ahí
    { queda: 'Q239935', nombre: 'Ciudad de las Artes y las Ciencias', adentro: { Q2437999: 'L\'Umbracle', Q2458493: 'Puente de l\'Assut de l\'Or' } },   // Q2437999: 330 m, está en el que queda y es parte del que queda y el que queda lo tiene como parte; Q2458493: 69 m, está en el que queda y es parte del que queda y el que queda lo tiene como parte
  ],
  // Tallin
  tallin: [
    { queda: 'Q2072409', nombre: 'Plaza de la Libertad', adentro: { Q2529281: 'Columna de la Victoria de la Guerra de la Independencia' } },   // 68 m, está en el que queda
    { queda: 'Q859010', nombre: 'Castillo de Toompea', adentro: { Q1420569: 'Pikk Hermann' } },   // 44 m, es parte del que queda
    { queda: 'Q5401903', nombre: 'Prisión Patarei', adentro: { Q14954945: 'Kalaranna fort' } },   // 57 m, el que queda es parte de él
    { queda: 'Q1070298', nombre: 'Raekoja plats', adentro: { Q1254067: 'Tallinna Jõuluturg' }, min: 20 },   // 25 m, está en el que queda
  ],
  // Split
  split: [
    { queda: 'Q322287', nombre: 'Palacio de Diocleciano', adentro: { Q12639517: 'Peristilo', Q3908683: 'Puerta dorada', Q85749176: 'Portón broncíneo' } },   // Q12639517: 147 m, es parte del que queda; Q3908683: 205 m, es parte del que queda y el que queda lo tiene como parte; Q85749176: 130 m
    { queda: 'Q17450667', nombre: 'Hrvatski pomorski muzej u Splitu', adentro: { Q15013540: 'Tvrđava Gripe' } },   // 0 m, tiene como parte al que queda y el que queda es parte de él y el que queda está sobre él
  ],
  // Estrasburgo
  estrasburgo: [
    { queda: 'Q745460', nombre: 'Catedral de Estrasburgo', adentro: { Q2716513: 'Reloj astronómico de Estrasburgo' }, noEs: { Q2361353: 'Argentoratum' } },   // Q2716513: 25 m, está en el que queda; Q2361353: 90 m, es el nombre antiguo de la ciudad
    { queda: 'Q3390435', nombre: 'Place de la République', adentro: { Q3323304: 'Monument aux morts de Strasbourg' } },   // 1 m
    { queda: 'Q3389841', nombre: 'Place Gutenberg', adentro: { Q62081873: 'Monument à Gutenberg' } },   // 27 m
    { queda: 'Q1561438', nombre: 'Palacio Rohan', adentro: { Q1955722: 'Museo de Artes Decorativas' }, min: 90, datosDe: 'Q1955722' },   // 20 m, está en el que queda
  ],
  // Bolonia
  bolonia: [
    { queda: 'Q16902146', nombre: 'Dos Torres', adentro: { Q16511590: 'Torre Asinelli', Q5875446: 'Garisenda' } },   // Q16511590: 20 m, es parte del que queda y el que queda lo tiene como parte; Q5875446: 20 m, es parte del que queda y el que queda lo tiene como parte
    { queda: 'Q1476981', nombre: 'Palazzo dell’Archiginnasio', adentro: { Q31192441: 'Cappella di Santa Maria dei Bulgari' } },   // 31 m, es parte del que queda
    { queda: 'Q3867844', nombre: 'Museo Cívico Medieval de Bolonia', adentro: { Q956147: 'Palacio Fava' } },   // 4 m, lo ocupa el que queda y el que queda está ahí
    { queda: 'Q3867868', nombre: 'Museo d\'arte moderna di Bologna', igual: { Q3757723: 'Galleria d\'arte moderna di Bologna' } },   // 0 m
    { queda: 'Q634917', nombre: 'Piazza Maggiore', adentro: { Q994471: 'Fuente de Neptuno' } },   // 63 m
  ],
  // Verona
  verona: [
    { queda: 'Q17631151', nombre: 'GAM Verona', adentro: { Q3891268: 'Palazzo della Ragione' } },   // 46 m, el que queda está ahí
  ],
  // Bergen
  bergen: [
    { queda: 'Q11983764', nombre: 'Lepramuseet', adentro: { Q7593126: 'Sankt Jørgen kirke' } },   // 20 m
    { queda: 'Q12715958', nombre: 'KODE Kunstmuseer og komponisthjem', adentro: { Q14915214: 'Permanenten' } },   // 18 m, es parte del que queda y el que queda lo tiene como parte
    { queda: 'Q583428', nombre: 'Fortaleza de Bergenhus', noEs: { Q1772990: 'Antigua catedral de Bergen' } },   // 78 m
  ],
  // La Valeta
  lavaleta: [
    { queda: 'Q2898298', nombre: 'Museo Arqueológico Nacional', adentro: { Q16863314: 'Albergue de Provenza' } },   // 0 m, el que queda está ahí
    { queda: 'Q6974470', nombre: 'MUŻA', adentro: { Q16863312: 'Albergue de Italia' } },   // 13 m, el que queda está ahí
    { queda: 'Q1438745', nombre: 'Fuerte San Elmo', adentro: { Q6979344: 'National War Museum' }, datosDe: 'Q6979344' },   // 0 m, está en el que queda
  ],
  // Lyon
  lyon: [
    { queda: 'Q511', nombre: 'Museo de Bellas Artes de Lyon', adentro: { Q2820699: 'Abbaye de Saint-Pierre-les-Nonnains de Lyon' } },   // 10 m, el que queda está ahí
    { queda: 'Q3124', nombre: 'Anfiteatro de las Tres Galias', adentro: { Q5278: 'Santuario federal de las tres Galias' } },   // 0 m
    { queda: 'Q1506', nombre: 'Place des Terreaux', adentro: { Q10144: 'Fuente Bartholdi' } },   // 18 m
    { queda: 'Q1535', nombre: 'Place Antonin-Poncet', adentro: { Q14922289: 'Mémorial du génocide arménien de Lyon' } },   // 67 m
  ],
  // Zúrich
  zurich: [
    { queda: 'Q691896', nombre: 'Museo Nacional de Zúrich', igual: { Q2256718: 'Schweizerisches Nationalmuseum' } },   // 98 m, tiene como parte al que queda y el que queda es parte de él
    { queda: 'Q39374', nombre: 'Lindenhof', adentro: { Q27229903: 'Hedwigbrunnen' }, noEs: { Q16785386: 'Turicum' } },   // Q27229903: 34 m; Q16785386: 11 m
    { queda: 'Q685038', nombre: 'Kunsthaus Zürich', adentro: { Q666331: 'Fundación de la colección E. G. Bührle' } },   // 2176 m
  ],
  // Burdeos
  burdeos: [
    { queda: 'Q1431600', nombre: 'Place des Quinconces', adentro: { Q1064990: 'Monument aux Girondins' } },   // 92 m, está en el que queda
  ],
  // Palermo
  palermo: [
    { queda: 'Q972315', nombre: 'Piazza Pretoria', adentro: { Q1435817: 'Fontana Pretoria' } },   // 0 m
    { queda: 'Q1000054', nombre: 'Palacio de Zisa', adentro: { Q1954317: 'Museo d\'arte islamica' } },   // 17 m, está en el que queda y es parte del que queda
    { queda: 'Q1473825', nombre: 'Palazzo dei Normanni', adentro: { Q1034853: 'Capilla palatina de Palermo' }, min: 100 },   // 53 m
  ],
  // Liubliana
  liubliana: [
    { queda: 'Q1889515', nombre: 'Plaza Preseren', adentro: { Q7242492: 'Monumento a Prešeren' } },   // 25 m
    { queda: 'Q7939337', nombre: 'Vodnikov trg', adentro: { Q7939330: 'Spomenik Valentinu Vodniku' } },   // 37 m, está en el que queda
    { queda: 'Q3701603', nombre: 'Fuente de Robba de Liubliana', adentro: { Q5016732: 'Mestni trg' } },   // 19 m
  ],
  // Varsovia
  varsovia: [
    { queda: 'Q47473', nombre: 'Palacio de Wilanów', igual: { Q277333: 'Muzeum Pałac w Wilanowie' } },   // 12 m, está en el que queda y el que queda es parte de él
    { queda: 'Q3692546', nombre: 'Muzeum Fryderyka Chopina w Warszawie', adentro: { Q1478810: 'Castillo de Ostrogski en Varsovia' }, datosDe: 'Q1478810' },   // 27 m
    { queda: 'Q637086', nombre: 'Państwowe Muzeum Archeologiczne w Warszawie', adentro: { Q704482: 'Arsenał Królewski w Warszawie' } },   // 75 m, lo ocupa el que queda y el que queda está ahí
    { queda: 'Q1092468', nombre: 'Plaza del Castillo', adentro: { Q958585: 'Columna de Segismundo' } },   // 32 m, está en el que queda
    { queda: 'Q387127', nombre: 'Most Śląsko-Dąbrowski', noEs: { Q317211: 'Most Kierbedzia' } },   // 1 m
    { queda: 'Q376169', nombre: 'Gran Teatro Wielki', adentro: { Q2691064: 'Teatro Nacional' } },   // 114 m
    { queda: 'Q450966', nombre: 'Monumento al Alzamiento de Varsovia', adentro: { Q6436190: 'Plaza Krasiński' } },   // 79 m
    { queda: 'Q608932', nombre: 'Palacio Presidencial de Varsovia', adentro: { Q1683191: 'Pomnik Księcia Józefa Poniatowskiego w Warszawie' } },   // 25 m
  ],
  // Hamburgo
  hamburgo: [
    { queda: 'Q3987', nombre: 'Ayuntamiento de Hamburgo', adentro: { Q6063200: 'Fuente de Higía' } },   // 56 m
    { queda: 'Q813228', nombre: 'Beatles-Platz', noEs: { Q813225: 'Beatlemania Hamburg' } },   // 42 m, cerró en 2012 (Wikipedia)
  ],
  // Oslo
  oslo: [
    { queda: 'Q1126911', nombre: 'Parque de Vigeland', igual: { Q7460945: 'Instalación de Vigeland' } },   // 148 m, es parte del que queda y el que queda lo tiene como parte
    { queda: 'Q1405469', nombre: 'Historisk museum', noEs: { Q3356148: 'Museo Cultural Histórico' } },   // 16 m, tiene como parte al que queda y el que queda es parte de él
    { queda: 'Q937521', nombre: 'Museo del Pueblo Noruego', adentro: { Q1513478: 'Iglesia de madera de Gol', Q2276082: 'Norsk Farmasihistorisk Museum' } },   // Q1513478: 190 m, es parte del que queda; Q2276082: 100 m, es parte del que queda y el que queda lo tiene como parte
    { queda: 'Q2578922', nombre: 'Bymuseet', noEs: { Q6877320: 'Oslo Museum' } },   // 31 m, tiene como parte al que queda y el que queda es parte de él
    { queda: 'Q1132918', nombre: 'Museo Nacional de Arte, Arquitectura y Diseño', noEs: { Q3330707: 'Galería Nacional de Noruega', Q7061181: 'Museo de Arte Contemporáneo de Noruega' } },   // Q3330707: 687 m, es parte del que queda y el que queda lo tiene como parte; Q7061181: 753 m, es parte del que queda y el que queda lo tiene como parte y cerró en 2017 y su colección está en el que queda (Wikipedia)
    { queda: 'Q844926', nombre: 'Museo Munch', noEs: { Q1801421: 'Museo Stenersen' } },   // 1680 m, cerró en 2015; su colección está en el que queda (Wikipedia)
  ],
  // Helsinki
  helsinki: [
    { queda: 'Q283140', nombre: 'Museo Militar de Finlandia', igual: { Q14950393: 'Sotamuseon Maneesi' } },   // 26 m, es parte del que queda y el que queda lo tiene como parte
    { queda: 'Q5710459', nombre: 'HAM Helsingin taidemuseo', adentro: { Q4117100: 'Tennispalatsi' } },   // 58 m, el que queda está ahí
    { queda: 'Q3330830', nombre: 'Museo de Historia Natural de Helsinki', igual: { Q3329689: 'Luonnontieteellinen keskusmuseo' } },   // 36 m, el que queda es parte de él
    { queda: 'Q1329554', nombre: 'Plaza del Senado', adentro: { Q11850682: 'Aleksanteri II:n muistomerkki' } },   // 3 m, está en el que queda
    { queda: 'Q541933', nombre: 'Plaza del Mercado de Helsinki', adentro: { Q14116244: 'Keisarinnankivi' } },   // 76 m, está en el que queda
    { queda: 'Q1635596', nombre: 'Linnanmäki', adentro: { Q1127867: 'Vuoristorata', Q826735: 'Kirnu' } },   // Q1127867: 83 m, está en el que queda; Q826735: 56 m, está en el que queda
    { queda: 'Q2584017', nombre: 'Monumento a Sibelius', adentro: { Q5406924: 'Sibeliuksenpuisto' }, min: 30 },   // 43 m, el que queda está ahí
    { queda: 'Q1292442', nombre: 'Suomenlinna', igual: { Q6436774: 'Krepost Sveaborg' }, adentro: { Q5495335: 'Kuninkaanportti' } },   // Q6436774: 471 m, tiene como parte al que queda y el que queda es parte de él; Q5495335: 506 m, es parte del que queda
    { queda: 'Q2031357', nombre: 'Helsingin kaupunginmuseo', adentro: { Q490622: 'Sederholmin talo' } },   // 125 m, es uno de los edificios del museo (Wikipedia)
  ],
  // Málaga
  malaga: [
    { queda: 'Q1368396', nombre: 'Museo Picasso Málaga', adentro: { Q969308: 'Palacio de los Condes de Buenavista' } },   // 23 m
    { queda: 'Q4276495', nombre: 'Museo de Málaga', adentro: { Q4155876: 'Palacio de la Aduana' } },   // 0 m
  ],
  // Siena
  siena: [
    { queda: 'Q1061229', nombre: 'Piazza del Campo', adentro: { Q536048: 'Fuente Gaia' } },   // 36 m
  ],
  // Riga
  riga: [
    { queda: 'Q6497376', nombre: 'Dekoratīvās mākslas un dizaina muzejs', adentro: { Q3409330: 'Iglesia de San Jorge' } },   // 3 m, lo ocupa el que queda
    { queda: 'Q2041385', nombre: 'Dzelzceļa tilts', noEs: { Q6072354: 'Zemgales tilts' } },   // 17 m, solo quedan los pilares (Wikipedia)
    { queda: 'Q4345252', nombre: 'Parque de la Victoria', noEs: { Q2577054: 'Monumento a la Victoria' } },   // 295 m, está sobre el que queda y demolido en 2022 (Wikipedia)
  ],
  // Gdansk
  gdansk: [
    { queda: 'Q2135657', nombre: 'Ayuntamiento de Gdansk', adentro: { Q11787008: 'Muzeum Historyczne Miasta Gdańska' } },   // 8 m
    { queda: 'Q517081', nombre: 'Westerplatte', adentro: { Q825098: 'Pomnik Obrońców Wybrzeża' }, min: 60 },   // 285 m, está en el que queda
    { queda: 'Q679506', nombre: 'Długi Targ', adentro: { Q783294: 'Fuente de Neptuno' } },   // 20 m
    { queda: 'Q2350832', nombre: 'Wieża Więzienna w Gdańsku', adentro: { Q2067591: 'Katownia w Gdańsku' } },   // 14 m, las dos forman la puerta antigua
    { queda: 'Q734863', nombre: 'Wielki Młyn w Gdańsku', adentro: { Q11786937: 'Muzeum Bursztynu w Gdańsku' }, datosDe: 'Q11786937' },   // 500 m, se mudó ahí en 2021; OpenStreetMap ya lo ubica ahí (Wikipedia)
  ],
  // Bucarest
  bucarest: [
    { queda: 'Q1319192', nombre: 'National Museum of Art of Romania', adentro: { Q3361220: 'Palacio Real de Bucarest' } },   // 51 m, lo ocupa el que queda y el que queda está ahí
    { queda: 'Q3390456', nombre: 'Piața Revoluției', adentro: { Q6815562: 'Memorial del Renacimiento' } },   // 19 m, está en el que queda
  ],
  // Innsbruck
  innsbruck: [
    { queda: 'Q700764', nombre: 'Castillo Ambras', adentro: { Q3392861: 'Cámara de Arte y Curiosidades' } },   // 112 m, el que queda lo tiene como parte
    { queda: 'Q814224', nombre: 'Befreiungsdenkmal', adentro: { Q35772372: 'Pogromdenkmal' } },   // 23 m
  ],
  // Marsella
  marsella: [
    { queda: 'Q251672', nombre: 'Castillo Borély', adentro: { Q16928705: 'Musée des Arts décoratifs, de la Faïence et de la Mode' } },   // 2 m, está en el que queda y ocupa el que queda
    { queda: 'Q3329666', nombre: 'Musée d\'Histoire de Marseille', adentro: { Q2172329: 'Jardin des Vestiges' } },   // 62 m, es parte del museo (Wikipedia)
  ],
  // Vilna
  vilna: [
    { queda: 'Q1790447', nombre: 'Museo Nacional de Lituania', adentro: { Q11793806: 'Naujasis arsenalas' } },   // 19 m, es parte del que queda y el que queda lo tiene como parte
    { queda: 'Q15408474', nombre: 'Vilniaus paveikslų galerija', adentro: { Q12651955: 'Chodkevičių rūmai' }, noEs: { Q1865041: 'Lietuvos nacionalinis dailės muziejus' } },   // Q12651955: 4 m, el que queda es parte de él; Q1865041: 77 m, la institución, que tiene nueve museos (Wikipedia)
    { queda: 'Q15504073', nombre: 'Lietuvos teatro, muzikos ir kino muziejus', adentro: { Q16673918: 'Mažieji Radvilų rūmai' } },   // 7 m
    { queda: 'Q1988837', nombre: 'Plaza de la Catedral', adentro: { Q18838264: 'Gediminas Monument in Vilnius' } },   // 68 m
    { queda: 'Q1497616', nombre: 'Torre de Gediminas', adentro: { Q6598101: 'Complejo de castillos de Vilna', Q9283406: 'Gedimino kalnas' } },   // Q6598101: 14 m; Q9283406: 47 m
  ],
  // Sarajevo
  sarajevo: [
    { queda: 'Q123518070', nombre: 'Muzej "Sarajevo 1878–1918."', igual: { Q700606: 'Muzej Sarajeva 1878–1918' } },   // 348 m, tiene como parte al que queda y el que queda es parte de él
    { queda: 'Q568938', nombre: 'Zemaljski muzej', adentro: { Q113729381: 'Zgošćanski stećak' } },   // 49 m, está en el que queda
  ],
  // Colonia
  colonia: [
    { queda: 'Q560033', nombre: 'El Centro de Documentación sobre el Nacionalsocialismo de la ciudad de Colonia', igual: { Q615547: 'EL-DE-Haus' } },   // 6 m, el que queda está ahí
    { queda: 'Q950', nombre: 'Museo Schnütgen', adentro: { Q1389: 'Iglesia de Santa Cecilia' } },   // 22 m, lo ocupa el que queda y el que queda está ahí
    { queda: 'Q4176', nombre: 'Catedral de Colonia', noEs: { Q80786: 'St. Maria ad Gradus' } },   // 118 m, demolida en 1817 (Wikipedia)
    { queda: 'Q696762', nombre: 'Puente Hohenzollern', noEs: { Q1236965: 'Dombrücke' } },   // 39 m, reemplazado por este en 1911 (Wikipedia)
  ],
  // Pisa
  pisa: [
    { queda: 'Q753046', nombre: 'Palacio del Reloj', adentro: { Q1088273: 'Torre de los Gualandi' } },   // 10 m
  ],
  // Sintra
  sintra: [
    { queda: 'Q1049008', nombre: 'Castelo dos Mouros', adentro: { osmw170825486: 'Igreja de São Pedro de Penaferrim' } },   // 123 m, es parte del que queda y el que queda lo tiene como parte
  ],
  // Palma de Mallorca
  palma: [
    { queda: 'Q261707', nombre: 'Castillo de Bellver', adentro: { Q111785497: 'Museu d\'Història de la Ciutat' } },   // 18 m, está en el que queda
    { queda: 'Q20876997', nombre: 'Museo Histórico Militar de San Carlos', adentro: { Q577830: 'Fuerte de San Carlos' } },   // 0 m, lo ocupa el que queda
    { queda: 'Q100411085', nombre: 'Parque de la Feixina', adentro: { Q131581098: 'Monumento a las víctimas del crucero Baleares' } },   // 4 m
    { queda: 'Q11942044', nombre: 'Plaza del Mercado', adentro: { Q98126695: 'Antonio Maura' } },   // 6 m
    { queda: 'Q100594135', nombre: 'Bosque Urbano de Palma', noEs: { Q55059338: 'Canódromo Balear' } },   // 70 m, el que queda lo tiene como parte
  ],
  // Toledo
  toledo: [
    { queda: 'Q1326589', nombre: 'Alcázar de Toledo', adentro: { Q6034428: 'Museo del Ejército' } },   // 24 m, ocupa el que queda
    { queda: 'Q1811506', nombre: 'Sinagoga del Tránsito', adentro: { Q6033742: 'Museo Sefardí' }, min: 60, datosDe: 'Q6033742' },   // 12 m, ocupa el que queda
  ],
  // Interlaken
  interlaken: [
    { queda: 'Q1483036', nombre: 'Kirche und Burgruine', igual: { osmw218293701: 'Burgkirche' } },   // 25 m
    { queda: 'Q1775392', nombre: 'Monasterio de Interlaken', adentro: { osmn2123811689: 'Schloss Interlaken' }, min: 45 },   // 37 m
  ],
  // Mónaco
  monaco: [
    { queda: 'Q16010845', nombre: 'Museo del Automóvil de Mónaco', igual: { osmn10672624925: 'La Collection de Voitures de SAS Le Prince de Monaco' }, datosDe: 'osmn10672624925' },   // 32 m
    { queda: 'Q1164788', nombre: 'Palacio del príncipe de Mónaco', adentro: { Q2956867: 'Chapelle Saint-Jean-Baptiste de Monaco' }, noEs: { Q2264191: 'Museo Napoleónico' } },   // Q2956867: 59 m, es parte del que queda; Q2264191: 21 m
  ],
  // Sorrento
  sorrento: [
    { queda: 'osmn3581704750', nombre: 'Museo archeologico territoriale della penisola sorrentina Georges Vallet', adentro: { Q16621409: 'Villa Fondi De Sangro' } },   // 9 m
  ],
  // Núremberg
  nuremberg: [
    { queda: 'Q458915', nombre: 'Verkehrsmuseum Nürnberg', adentro: { Q1954644: 'Museum für Kommunikation Nürnberg' } },   // 0 m, el que queda lo tiene como parte
    { queda: 'Q1605293', nombre: 'Henkersteg', adentro: { Q1605295: 'Henkerturm' }, min: 20 },   // 30 m, tiene como parte al que queda y el que queda es parte de él
    { queda: 'Q1589543', nombre: 'Hauptmarkt', adentro: { Q832700: 'Nürnberger Christkindlesmarkt' }, min: 20 },   // 27 m, está en el que queda
    { queda: 'Q478695', nombre: 'Museo Nacional Germano', adentro: { Q549878: 'Cartuja de Nuremberg' } },   // 66 m, es parte del museo (Wikipedia)
  ],
  // Turín
  turin: [
    { queda: 'Q19826', nombre: 'Palacio Madama', adentro: { Q3819018: 'Museo Cívico de Arte Antiguo' } },   // 30 m
    { queda: 'Q19824', nombre: 'Palacio Real de Turín', adentro: { Q2245152: 'Galleria Sabauda', Q3657503: 'Capilla de la Sábana Santa', Q3623078: 'Armeria Reale' }, min: 150 },   // Q2245152: 144 m; Q3657503: 88 m; Q3623078: 215 m
  ],
  // Sofía
  sofia: [
    { queda: 'Q1497827', nombre: 'Museo Arqueológico Nacional', adentro: { Q921380: 'Great Mosque of Sofia' } },   // 0 m
    { queda: 'Q2991178', nombre: 'Galería de Arte Nacional de Bulgaria', adentro: { Q6057793: 'Palacio Real de Sofía' } },   // 0 m, tiene como parte al que queda
    { queda: 'Q1953789', nombre: 'Parque de los Médicos', adentro: { Q19705297: 'Doctors monument, Sofia' } },   // 0 m, está en el que queda y el que queda lo tiene como parte
  ],
  // Bratislava
  bratislava: [
    { queda: 'Q439356', nombre: 'Ayuntamiento de la Ciudad Vieja', adentro: { Q1512466: 'Museo de la ciudad de Bratislava' } },   // 12 m, ocupa el que queda
    { queda: 'Q913415', nombre: 'Galéria mesta Bratislavy', adentro: { Q752582: 'Mirbachov palác' } },   // 10 m
    { queda: 'Q593311', nombre: 'Castillo de Bratislava', adentro: { Q16519697: 'Veľkomoravská bazilika na Bratislavskom hrade' } },   // 82 m, es parte del que queda y el que queda lo tiene como parte
    { queda: 'Q1639599', nombre: 'Plaza Hviezdoslav', adentro: { Q12165965: 'Ganymedova fontána' } },   // 119 m, está en el que queda
    { queda: 'Q949192', nombre: 'Hlavné námestie', adentro: { Q4178866: 'Fuente Maximiliano' } },   // 13 m
    { queda: 'Q1744024', nombre: 'Slovenská národná galéria', adentro: { Q991467: 'Palacio de Esterházy' } },   // 33 m
    { queda: 'Q12766073', nombre: 'Františkánske námestie', adentro: { Q12771076: 'Mariánsky stĺp na Františkánskom námestí' }, min: 20 },   // 40 m
  ],
  // Cannes
  cannes: [
    { queda: 'Q3329886', nombre: 'Musée des Explorations du monde', adentro: { Q14628493: 'Chapelle Sainte-Anne de Cannes' } },   // 0 m, lo ocupa el que queda
    { queda: 'osmn2824215844', nombre: 'Musée du Masque de fer et du Fort Royal', adentro: { Q15940390: 'Fort royal de l\'île Sainte-Marguerite' } },   // 141 m, lo ocupa el que queda y el que queda está ahí
  ],
  // Mánchester
  manchester: [
    { queda: 'Q2265733', nombre: 'National Football Museum', adentro: { Q1323117: 'Salón de la Fama del fútbol inglés' } },   // 63 m, es parte del que queda y el que queda lo tiene como parte
    { queda: 'Q2901355', nombre: 'Biblioteca de Chetham', noEs: { Q4280811: 'Manchester Castle' } },   // 128 m, ya no existe: ahí está la escuela de Chetham (Wikipedia)
  ],
  // Hallstatt
  hallstatt: [
    { queda: 'Q14546973', nombre: 'Katholische Pfarrkirche Hallstatt', adentro: { osmn4406947290: 'Hallstätter Marienaltar' } },   // 9 m, está en el que queda
  ],
  // Annecy
  annecy: [
    { queda: 'Q2259452', nombre: 'Castillo de Annecy', adentro: { osmn3640440188: 'Musée d\'art contemporain et d\'art régional', osmn4891589832: 'Observatoire régional des lacs alpins' }, datosDe: 'osmn3640440188' },   // osmn3640440188: 18 m, está en el que queda y ocupa el que queda; osmn4891589832: 58 m
    { queda: 'Q1406850', nombre: 'Palais de l\'Isle', adentro: { osmn12157595234: 'Centre d’Interprétation de l’Architecture et du Patrimoine' }, min: 45 },   // 12 m, está en el que queda y ocupa el que queda
    { queda: 'Q3162667', nombre: 'Jardins de l\'Europe d\'Annecy', adentro: { osmn3822475193: 'Claude Louis Berthollet' } },   // 132 m, está en el que queda
  ],
  // Dresde
  dresde: [
    { queda: 'Q4890', nombre: 'Gemäldegalerie Alte Meister', adentro: { Q878784: 'Sempergalerie' } },   // 21 m
    { queda: 'Q167314', nombre: 'Palacio de Dresde', adentro: { Q571773: 'Rüstkammer', Q574088: 'Türckische Cammer', Q324263: 'Münzkabinett', Q570620: 'Kupferstich-Kabinett' }, noEs: { Q653002: 'Staatliche Kunstsammlungen Dresden' }, min: 120, datosDe: 'Q571773' },   // Q571773: 43 m, está en el que queda; Q574088: 43 m; Q324263: 9 m, está en el que queda y ocupa el que queda; Q570620: 9 m, está en el que queda y ocupa el que queda; Q653002: 4 m, tiene como parte al que queda
    { queda: 'Q178619', nombre: 'Verkehrsmuseum Dresden', adentro: { Q1698886: 'Johanneum' } },   // 34 m
    { queda: 'Q558537', nombre: 'Goldener Reiter', adentro: { Q1981794: 'Neustädter Markt' } },   // 11 m, el que queda está ahí
    { queda: 'Q699780', nombre: 'Albertinum', adentro: { Q472706: 'Galerie Neue Meister', Q869690: 'Skulpturensammlung Dresden' } },   // Q472706: 5 m, está en el que queda; Q869690: 0 m
    { queda: 'Q468137', nombre: 'Palacio japonés', adentro: { Q278978: 'Museo de Etnología de Dresde' } },   // 24 m
    { queda: 'Q21161975', nombre: 'Altmarkt', adentro: { Q505688: 'Striezelmarkt' }, min: 20 },   // 12 m, está en el que queda
  ],
  // Colmar
  colmar: [
    { queda: 'Q1851283', nombre: 'Museo de Unterlinden', igual: { osmw236777574: 'Musée Unterlinden' } },   // 63 m
    { queda: 'osmw47577843', nombre: 'Musée d\'Histoire Naturelle et d\'Éthnographie', igual: { Q3330874: 'Muséum d\'histoire naturelle de Colmar' } },   // 29 m
  ],
  // Luxemburgo
  luxemburgo: [
    { queda: 'Q15107302', nombre: 'Musée Dräi Eechelen', adentro: { Q585990: 'Fort Thüngen' } },   // 25 m, el que queda está ahí
  ],
  // Belgrado
  belgrado: [
    { queda: 'Q2338290', nombre: 'Museum of Yugoslav History', adentro: { Q734539: 'Casa de las Flores' } },   // 0 m, el que queda lo tiene como parte
    { queda: 'Q2633804', nombre: 'Plaza de la República', adentro: { Q3323369: 'Monumento al Príncipe Miguel' }, noEs: { Q1274777: 'Stambol kapija' } },   // Q3323369: 3 m, está en el que queda; Q1274777: 24 m, está en el que queda y demolida en 1866 (Wikipedia)
    { queda: 'Q5522644', nombre: 'Torre Gardoš', adentro: { Q3078449: 'Fortaleza de Zemun' }, min: 45 },   // 5 m
    { queda: 'Q894648', nombre: 'Jevremovac', adentro: { Q139579360: 'Japanese Garden in the Jevremovac Botanical Garden' } },   // 67 m, es parte del que queda y el que queda lo tiene como parte
    { queda: 'Q1409017', nombre: 'Belgrade Fortress', adentro: { Q204309: 'Zindan Gate', Q25464598: 'Mehmed Paša Sokolović\'s Fountain', Q25464753: 'Damat Ali-Paša\'s Turbeh' } },   // Q204309: 193 m; Q25464598: 101 m; Q25464753: 55 m
    { queda: 'Q12757290', nombre: 'Pioneers Park, Belgrade', adentro: { Q16083008: 'Sitio arqueológico del Parque Pionirski' } },   // 106 m
  ],
  // Rodas
  rodas: [
    { queda: 'Q1418317', nombre: 'Museo Judío de Rodas', adentro: { Q2920386: 'Kahal Shalom Synagogue' } },   // 6 m
    { queda: 'Q3557443', nombre: 'Acrópolis de Rodas', adentro: { Q30503687: 'Templo de Apolo', Q30503698: 'Odeón de Rodas' }, min: 60 },   // Q30503687: 38 m; Q30503698: 93 m
    { queda: 'Q12885884', nombre: 'Fort of Saint Nicholas', noEs: { Q41553: 'Coloso de Rodas' } },   // 11 m, no queda nada; el fuerte es uno de los lugares donde se cree que estuvo (Wikipedia)
  ],
  // La Canea
  lacanea: [
    { queda: 'Q2598833', nombre: 'Nautical Museum of Crete', igual: { osmn250689751: 'Maritime Museum of Crete' } },   // 16 m
  ],
  // Salónica
  salonica: [
    { queda: 'Q20717313', nombre: 'Eleftherias Square', adentro: { Q111533968: 'Menorah in flames' } },   // 53 m, está sobre el que queda
  ],
  // Segovia
  segovia: [
    { queda: 'Q557337', nombre: 'Real Alcázar de Segovia', adentro: { Q97961678: 'Daoíz y Velarde' } },   // 8 m, es parte del que queda y el que queda lo tiene como parte
    { queda: 'Q28664145', nombre: 'Museo Zuloaga', adentro: { Q30001710: 'Iglesia de San Juan de los Caballeros' } },   // 20 m, lo ocupa el que queda
    { queda: 'Q244947', nombre: 'Acueducto de Segovia', adentro: { Q16620289: 'Plaza del Azoguejo' } },   // 27 m
  ],
  // Girona
  girona: [
    { queda: 'Q932383', nombre: 'Monasterio de Sant Pere de Galligants', adentro: { Q9046960: 'Museo de Arqueología de Cataluña' }, min: 60, datosDe: 'Q9046960' },   // 16 m, está en el que queda y ocupa el que queda
  ],
  // Santiago de Compostela
  santiago: [
    { queda: 'Q3089563', nombre: 'Museo do Pobo Galego', adentro: { Q2889253: 'Convento de Santo Domingo de Bonaval', Q20533213: 'Panteón de Gallegos Ilustres' } },   // Q2889253: 34 m; Q20533213: 43 m
  ],
  // Amalfi
  amalfi: [
    { queda: 'Q641244', nombre: 'Villa Rufolo', adentro: { osmr18776399: 'Sala dei Cavalieri' } },   // 30 m, está en el que queda y es parte del que queda
    { queda: 'osmn9917029879', nombre: 'Museo della Bussola e del Ducato Marinaro', adentro: { Q56258162: 'Arsenale della Repubblica' } },   // 6 m
    { queda: 'Q7930480', nombre: 'Villa romana di Minori', igual: { osmn3605960577: 'Villa Marittima Archeologica Romana' }, min: 60, datosDe: 'osmn3605960577' },   // 72 m
    { queda: 'Q686306', nombre: 'Catedral de San Andrés Apóstol', adentro: { Q18844157: 'Museo Diocesano de Amalfi' }, min: 60 },   // 23 m, está en la basílica del Crucifijo, que es parte de la catedral (Wikipedia)
  ],
  // Taormina
  taormina: [
    { queda: 'Q642924', nombre: 'Isla Bella', igual: { osmw435981108: 'Riserva naturale orientata Isola Bella' } },   // 82 m
  ],
  // Catania
  catania: [
    { queda: 'Q3382260', nombre: 'Piazza del Duomo', adentro: { Q1082066: 'Fontana dell\'Elefante', Q3747372: 'Fuente del Amenano' } },   // Q1082066: 11 m; Q3747372: 56 m, está en el que queda
  ],
  // Génova
  genova: [
    { queda: 'Q3621768', nombre: 'Arco della Vittoria', adentro: { Q3902458: 'Plaza de la Victoria' } },   // 3 m
  ],
  // Bari
  bari: [
    { queda: 'Q62566432', nombre: 'Palazzo della Provincia', adentro: { Q3388587: 'Pinacoteca metropolitana di Bari' }, datosDe: 'Q3388587' },   // 1238 m, está en el que queda
  ],
  // Berna
  berna: [
    { queda: 'Q665800', nombre: 'Kindlifresserbrunnen', adentro: { Q6432432: 'Kornhausplatz' } },   // 4 m, tiene como parte al que queda
    { queda: 'Q6950566', nombre: 'Münsterplatz', adentro: { Q686102: 'Fuente de Moisés' } },   // 27 m
  ],
  // La Haya
  lahaya: [
    { queda: 'Q863935', nombre: 'Binnenhof', adentro: { Q683348: 'Torentje' }, min: 30 },   // 80 m, está en el que queda
  ],
  // Utrecht
  utrecht: [
    { queda: 'Q1624224', nombre: 'Museum Speelklok', adentro: { Q2150534: 'Buurkerk' } },   // 35 m, lo ocupa el que queda y el que queda está ahí
  ],
  // Tirana
  tirana: [
    { queda: 'Q609528', nombre: 'Plaza Skanderbeg', adentro: { Q609021: 'Monumenti i Skënderbeut në Tiranë' } },   // 57 m, está en el que queda
    { queda: 'Q1639016', nombre: 'Madre Albania', adentro: { Q8508918: 'Cementerio nacional de los Mártires de Albania' }, min: 45 },   // 62 m, el que queda está ahí
  ],
  // Ronda
  ronda: [
    { queda: 'Q6058120', nombre: 'Palacio de Mondragón', adentro: { Q5652553: 'Museo de Ronda' } },   // 6 m
  ],
  // Mostar
  mostar: [
    { queda: 'Q2784739', nombre: 'Museo Herzegovina', igual: { osmn1462925327: 'Muzej Hercegovine Mostar' } },   // 10 m
  ],
  // Heraclión
  heraclion: [
    { queda: 'osmw305679023', nombre: 'Venetian Arsenals', igual: { osmw541862122: 'Venetian Shipyards' } },   // 160 m
    { queda: 'Q9054457', nombre: 'Palacio de Cnosos', igual: { osmw24258942: 'Knossos Palace' }, adentro: { Q7798352: 'Salón del trono de Cnosos' }, min: 90, datosDe: 'osmw24258942' },   // osmw24258942: 29 m, tiene como parte al que queda y el que queda es parte de él; Q7798352: 13 m
    { queda: 'Q4505145', nombre: 'Iglesia de Santa Catalina de los Sinaítas', adentro: { Q4306498: 'Collection of Agia Aikaterini of Sinai' }, min: 45 },   // 6 m
  ],
  // Aviñón
  avinon: [
    { queda: 'Q284444', nombre: 'Puente de Aviñón', adentro: { osmw83762702: 'Chapelle Saint-Bénézet' } },   // 57 m, es parte del que queda y el que queda lo tiene como parte
  ],
  // Toulouse
  toulouse: [
    { queda: 'Q2711480', nombre: 'Museo de los Agustinos', adentro: { Q3001664: 'Convento de los Agustinos' }, datosDe: 'Q3001664' },   // 34 m, lo ocupa el que queda
  ],
  // Carcasona
  carcasona: [
    { queda: 'osmw441955480', nombre: 'Cité de Carcassonne', igual: { osmw962330972: 'Ciudadela de Carcasona' }, min: 60 },   // 5 m
    { queda: 'osmw1416120409', nombre: 'Château Comtal', adentro: { osmw166444538: 'Musée du Château' } },   // 19 m
  ],
  // Aix-en-Provence
  aixenprovence: [
    { queda: 'osmw88613610', nombre: 'Hôtel de Caumont - Centre d\'Art', igual: { osmn3757688706: 'Hôtel de Réauville' } },   // 39 m
  ],
  // Amberes
  amberes: [
    { queda: 'Q947295', nombre: 'Grote Markt', adentro: { Q3911365: 'Fuente del Brabo' } },   // 49 m
  ],
  // Antibes
  antibes: [
    { queda: 'Q1368360', nombre: 'Museo Picasso de Antibes', adentro: { Q13398054: 'Château des Grimaldi' } },   // 30 m, lo ocupa el que queda y el que queda está ahí
    { queda: 'osmw110945673', nombre: 'Jardin botanique Villa Thuret', igual: { Q141776835: 'Jardín Botánico de la Villa Thuret' } },   // 27 m
  ],
  // Saint-Malo
  saintmalo: [
    { queda: 'Q3113539', nombre: 'Grand Bé', adentro: { Q3531152: 'Tumba de Chateaubriand' } },   // 95 m, está en el que queda y está sobre el que queda
  ],
  // Ruan
  ruan: [
    { queda: 'Q1589963', nombre: 'Iglesia abacial de Saint-Ouen', igual: { Q138318579: 'Abbaye Royale de Saint Ouen' } },   // 0 m
  ],
  // Nantes
  nantes: [
    { queda: 'Q1423005', nombre: 'Catedral de Nantes', adentro: { Q1026644: 'Tumba de Francisco II de Bretaña' } },   // 24 m, está en el que queda
    { queda: 'Q1289258', nombre: 'Castillo de los duques de Bretaña', adentro: { osmn2069132743: 'Musée d\'histoire de Nantes' } },   // 58 m, está en el que queda y lo ocupa (Wikipedia). Sin datosDe: el castillo tiene el horario y la entrada gratis confirmados
    { queda: 'osmw454524397', nombre: 'Le Chronographe', adentro: { osmn1571542382: 'Site Gallo Romain Saint-Lupien' } },   // 31 m
  ],
  // Lille
  lille: [
    { queda: 'Q3390627', nombre: 'Place du Général-de-Gaulle', adentro: { Q2984316: 'Colonne de la Déesse' } },   // 7 m, está en el que queda
  ],
  // Montpellier
  montpellier: [
    { queda: 'Q1065164', nombre: 'Plaza de la Comedia', adentro: { osmn4324886075: 'Fontaine des Trois Grâces' } },   // 39 m
  ],
  // Lucca
  lucca: [
    { queda: 'Q1282278', nombre: 'Catedral de San Martín', adentro: { Q3862681: 'Monumento funebre a Ilaria del Carretto' } },   // 43 m, está en el que queda
    { queda: 'Q3902314', nombre: 'Plaza de San Miguel', noEs: { Q3556485: 'Via Clodia Nova' } },   // 27 m, es una calzada entre ciudades, no un lugar
  ],
  // Padua
  padua: [
    { queda: 'Q3585946', nombre: 'Iglesia de los Eremitas', adentro: { Q3087562: 'Capilla Ovetari' } },   // 36 m, está en el que queda
  ],
  // Rávena
  ravena: [
    { queda: 'Q1294402', nombre: 'Museo arcivescovile di Ravenna', adentro: { Q600062: 'Capilla arzobispal' } },   // 193 m
  ],
  // Asís
  asis: [
    { queda: 'Q207486', nombre: 'Basílica de San Francisco de Asís', adentro: { osmn2622319811: 'Basilica inferiore di San Francesco d\'Assisi', osmn2622319814: 'Basilica superiore di San Francesco d\'Assisi', Q495217: 'Sacro Convento de San Francisco' }, min: 60 },   // osmn2622319811: 34 m, está en el que queda y es parte del que queda y el que queda lo tiene como parte; osmn2622319814: 27 m, es parte del que queda y el que queda lo tiene como parte; Q495217: 24 m, el que queda es parte de él y el que queda lo tiene como parte
  ],
  // San Gimignano
  sangimignano: [
    { queda: 'Q1097330', nombre: 'Basilica di Santa Maria Assunta', adentro: { Q3657674: 'Capilla de Santa Fina' } },   // 18 m, es parte del que queda y el que queda lo tiene como parte
    { queda: 'Q3889916', nombre: 'Palazzo Comunale', adentro: { Q3995190: 'Torre Grossa' }, min: 90 },   // 15 m
    { queda: 'Q737663', nombre: 'Piazza del Duomo', adentro: { Q3995257: 'Torre Roñosa', Q1117786: 'Torri dei Salvucci' }, min: 30 },   // Q3995257: 34 m, da a esa plaza (Wikipedia); Q1117786: 44 m
  ],
  // Lecce
  lecce: [
    { queda: 'Q51879706', nombre: 'Piazza Sant\'Oronzo', adentro: { Q1296666: 'Colonna di Sant\'Oronzo', Q638743: 'Sedile' }, min: 30 },   // Q1296666: 1 m; Q638743: 41 m
  ],
  // Siracusa
  siracusa: [
    { queda: 'Q1736222', nombre: 'Catedral de Siracusa', adentro: { Q3983226: 'Templo de Atenea' } },   // 43 m
    { queda: 'Q1058967', nombre: 'Teatro griego de Siracusa', adentro: { Q2052044: 'Parque Arqueológico de Neápolis', Q282839: 'Oreja de Dionisio', Q1091447: 'Anfiteatro de Siracusa', Q1817943: 'Altar de Hierón' }, min: 120 },   // Q2052044: 239 m; Q282839: 112 m; Q1091447: 413 m; Q1817943: 274 m
  ],
  // Portofino
  portofino: [
    { queda: 'Q306160', nombre: 'Abadía de la Cervara', adentro: { osmw583586989: 'Torre Sarracena' }, min: 75 },   // 46 m, es parte del que queda y el que queda lo tiene como parte
  ],
  // Coímbra
  coimbra: [
    { queda: 'Q66942136', nombre: 'Iglesia de Gracia', igual: { osmr3426586: 'Colégio e Igreja da Graça' } },   // 45 m
    { queda: 'Q66942037', nombre: 'Monasterio de Santa Clara-a-Velha', adentro: { osmw60809395: 'Centro Interpretativo do Mosteiro de Santa Clara-a-Velha' }, min: 75 },   // 195 m
    { queda: 'osmw246397825', nombre: 'Arco Pequeno de Almedina', adentro: { osmw1165517467: 'Porta da Barbacã' } },   // 14 m
    { queda: 'osmw51293313', nombre: 'Biblioteca Joanina', adentro: { Q2914061: 'Capilla de San Miguel' }, min: 60 },   // 32 m, las dos están en la universidad
  ],
  // Lagos
  lagos: [
    { queda: 'osmw432987903', nombre: 'Meia Praia', igual: { osmw1245391449: 'Meia Praia' } },   // 1904 m
    { queda: 'osmn4230513320', nombre: 'Museu de Lagos Doutor José Formosinho', adentro: { Q5994200: 'Igreja de Santo António' } },   // 15 m, el museo está unido a la iglesia (Wikipedia)
  ],
  // Faro
  faro: [
    { queda: 'osmn4867247754', nombre: 'Museu Municipal de Faro', adentro: { osmr6669648: 'Convento de Nossa Senhora da Assunção' } },   // 25 m
    { queda: 'osmw295463814', nombre: 'Igreja do Carmo', igual: { Q3585514: 'Iglesia del Carmen' }, adentro: { Q38857497: 'Capela dos Ossos' } },   // Q3585514: 15 m; Q38857497: 18 m
    { queda: 'osmr6669629', nombre: 'Arco do Repouso', adentro: { osmn13728674213: 'Ermida de Nossa Senhora do Repouso' } },   // 6 m, está en el que queda y es parte del que queda y el que queda lo tiene como parte
  ],
  // Évora
  evora: [
    { queda: 'osmn13138452367', nombre: 'Centro de Arte e Cultura', adentro: { osmw162589352: 'Palácio da Inquisição' } },   // 3 m, lo ocupa el que queda y el que queda está ahí
    { queda: 'Q7126267', nombre: 'Paço dos Duques de Cadaval', adentro: { osmw770898236: 'Torre das Cinco Quinas' } },   // 22 m, es parte del que queda y el que queda lo tiene como parte
  ],
  // Cascais
  cascais: [
    { queda: 'Q17390148', nombre: 'Ciudadela de Cascais', adentro: { osmw22947630: 'Fortaleza de Nossa Senhora da Luz' }, min: 60 },   // 29 m, es parte del que queda y el que queda lo tiene como parte
  ],
  // Cádiz
  cadiz: [
    { queda: 'Q9088848', nombre: 'Torre Tavira', adentro: { osmw142067916: 'Palacio de los Marqueses de Recaño' }, min: 40 },   // 12 m, tiene como parte al que queda y el que queda es parte de él
    { queda: 'Q5050414', nombre: 'Castillo de San Sebastián', adentro: { osmw631345198: 'Faro de San Sebastián' } },   // 11 m, es parte del que queda y el que queda lo tiene como parte
  ],
  // Alicante
  alicante: [
    { queda: 'Q3821731', nombre: 'Museo de Bellas Artes Gravina', adentro: { osmw22561001: 'Palacio Gravina' } },   // 10 m, el que queda está ahí
  ],
  // Marbella
  marbella: [
    { queda: 'Q5696382', nombre: 'Muralla urbana de Marbella', adentro: { Q43138233: 'Castillo de Marbella' }, min: 30 },   // 37 m, tiene como parte al que queda y el que queda es parte de él
  ],
  // Zaragoza
  zaragoza: [
    { queda: 'Q583459', nombre: 'Teatro romano de Zaragoza', adentro: { osmn1089829041: 'Museo del Teatro de Caesaraugusta' }, min: 75 },   // 47 m, tiene como parte al que queda y el que queda es parte de él
    { queda: 'osmn10680625358', nombre: 'Mobility City', adentro: { Q2367010: 'Pabellón Puente' } },   // 63 m, el que queda está ahí
    { queda: 'Q9061008', nombre: 'Plaza de Nuestra Señora del Pilar', adentro: { Q550600: 'Fuente de la Hispanidad' } },   // 183 m, está en el que queda
    { queda: 'Q2196869', nombre: 'Catedral del Salvador en su Epifanía de Zaragoza', adentro: { osmn1334337704: 'Museo de Tapices de La Seo' }, min: 60 },   // 53 m, mismo horario
  ],
  // Düsseldorf
  dusseldorf: [
    { queda: 'osmn307436292', nombre: 'Schifffahrtsmuseum', adentro: { Q1272393: 'Düsseldorfer Schloss' } },   // 17 m
  ],
  // Stuttgart
  stuttgart: [
    { queda: 'osmw9837954', nombre: 'StadtPalais', igual: { Q317394: 'Wilhelmspalais' } },   // 5 m, lo ocupa el que queda y el que queda está ahí
    { queda: 'Q384841', nombre: 'Castillo Antiguo de Stuttgart', adentro: { osmn281904515: 'Landesmuseum Württemberg' }, datosDe: 'osmn281904515' },   // 6 m
    { queda: 'osmn10651264650', nombre: 'Ehemalige Burg Hedelfingen', adentro: { osmn10651264649: 'Ehemalige Vorburg', osmn10651264651: 'Ehemaliger Burggraben' } },   // osmn10651264649: 177 m; osmn10651264651: 74 m
    { queda: 'Q317080', nombre: 'Schloss Rosenstein', adentro: { osmn279141714: 'Staatliches Museum für Naturkunde Stuttgart' }, datosDe: 'osmn279141714' },   // 19 m
  ],
  // Bremen
  bremen: [
    { queda: 'Q907750', nombre: 'Plaza del mercado de Bremen', adentro: { Q19665: 'Estatua de Rolando' } },   // 42 m, es parte del que queda
  ],
  // Leipzig
  leipzig: [
    { queda: 'Q1965588', nombre: 'Naschmarkt', adentro: { Q20899767: 'Goethedenkmal' } },   // 2 m
    { queda: 'Q531625', nombre: 'Markt', adentro: { Q1524612: 'Leipziger Weihnachtsmarkt' }, min: 20 },   // 3 m, está en el que queda
    { queda: 'Q1543522', nombre: 'Museo Grassi', adentro: { Q1543524: 'Museo de Artes Aplicadas de Leipzig' } },   // 57 m, es parte del que queda y el que queda lo tiene como parte
    { queda: 'Q170402', nombre: 'Iglesia de Santo Tomás', adentro: { Q1980313: 'Neues Bach-Denkmal' } },   // 20 m
  ],
  // Rothenburg ob der Tauber
  rothenburg: [
    { queda: 'osmn14172624364', nombre: 'RothenburgMuseum', adentro: { osmr1920310: 'Dominikanerinnenkloster' }, min: 60 },   // 26 m, lo ocupa el que queda y el que queda está ahí
  ],
  // Füssen
  fussen: [
    { queda: 'osmn523126186', nombre: 'Museum der Stadt Füssen', adentro: { Q1527304: 'Benediktinerkloster St. Mang' } },   // 3 m, lo ocupa el que queda y el que queda está ahí
  ],
  // Ohrid
  ohrid: [
    { queda: 'Q3406442', nombre: 'Robevi family house', adentro: { Q6039557: 'Instituto para la Protección de Monumentos Culturales y Museo Nacional - Ohrid' } },   // 168 m, el que queda es parte de él
    { queda: 'Q7201685', nombre: 'Plaošnik', adentro: { Q1283696: 'Monasterio de San Pantaleón de Ohrid' }, min: 75 },   // 67 m, está en el que queda
  ],
  // Malmö
  malmo: [
    { queda: 'Q1810918', nombre: 'Castillo de Malmö', adentro: { Q2791306: 'Malmö konstmuseum' }, min: 120 },   // 50 m
  ],
  // Uppsala
  uppsala: [
    { queda: 'Q1515798', nombre: 'Jardín botánico de Linneo en Uppsala', adentro: { Q16609933: 'Museo de Linneo' } },   // 0 m
  ],
  // Aarhus
  aarhus: [
    { queda: 'Q1186756', nombre: 'Den Gamle By', adentro: { Q12307521: 'Dansk Plakatmuseum' } },   // 148 m, está en el que queda
  ],
  // Rovaniemi
  rovaniemi: [
    { queda: 'Q673871', nombre: 'Arktikum', adentro: { Q18346675: 'Museo Regional de Laponia' } },   // 31 m, está en el que queda y es parte del que queda y el que queda lo tiene como parte
  ],
  // Tampere
  tampere: [
    { queda: 'Q18346706', nombre: 'Museokeskus Vapriikki', adentro: { Q21521631: 'Suomen pelimuseo', Q11167720: 'Suomen Jääkiekkomuseo', Q5492225: 'Museo Postal', Q6980527: 'Tampereen luonnontieteellinen museo', Q3453295: 'Mediamuseo Rupriikki' }, min: 120 },   // Q21521631: 10 m, es parte del que queda y el que queda lo tiene como parte; Q11167720: 5 m, está en el que queda y es parte del que queda y el que queda lo tiene como parte; Q5492225: 10 m, está en el que queda y es parte del que queda y el que queda lo tiene como parte; Q6980527: 1 m, es parte del que queda y el que queda lo tiene como parte; Q3453295: 104 m, el que queda lo tiene como parte
  ],
  // Galway
  galway: [
    { queda: 'Q32398', nombre: 'Plaza Eyre', adentro: { osmn7093343069: 'Padraic O\'Conaire Statue' } },   // 23 m, está en el que queda
  ],
  // Belfast
  belfast: [
    { queda: 'osmr13361890', nombre: 'Goliath', adentro: { osmr13361844: 'Samson' } },   // 707 m
    { queda: 'Q3351920', nombre: 'Ayuntamiento de Belfast', adentro: { Q7809806: 'Monumento conmemorativo del Titanic en Belfast' } },   // 72 m
  ],
  // York
  york: [
    { queda: 'Q1426965', nombre: 'Abadía de Santa María', adentro: { Q2883914: 'Jardines del Museo de York' }, min: 45 },   // 89 m, las ruinas están en el medio de ese parque, que es chico y gratis (Wikipedia). Figura como un museo de 90 min: el museo que hay ahí es el de Yorkshire, y se sigue ofreciendo
    { queda: 'osmr2755833', nombre: 'Clifford\'s Tower', igual: { Q80637: 'Castillo de York' } },   // 1 m
  ],
  // Windsor
  windsor: [
    { queda: 'Q42646', nombre: 'Castillo de Windsor', adentro: { Q2449634: 'Capilla de San Jorge' }, min: 120 },   // 176 m, está en el que queda y es parte del que queda
    { queda: 'Q8024616', nombre: 'Windsor Guildhall', adentro: { osmn12479391831: 'Windsor & Royal Borough Museum' }, min: 75 },   // 9 m
  ],
  // Stratford-upon-Avon
  stratford: [
    { queda: 'Q1770409', nombre: 'Lugar de nacimiento de William Shakespeare', adentro: { osmw158005347: 'The Shakespeare Centre' } },   // 45 m
    { queda: 'osmw158005204', nombre: 'New Place', adentro: { osmw158005203: 'Nash\'s House' } },   // 17 m
  ],
  // St Andrews
  standrews: [
    { queda: 'Q2361738', nombre: 'Catedral de St. Andrews', adentro: { osmw163569880: 'St Rule\'s Tower', osmw306904698: 'St Andrews Cathedral Museum' }, min: 90 },   // osmw163569880: 86 m, es parte del que queda y el que queda lo tiene como parte; osmw306904698: 66 m
  ],
  // Bamberg
  bamberg: [
    { queda: 'Q1539491', nombre: 'Historisches Museum Bamberg', adentro: { osmn1499749800: 'Alte Hofhaltung' } },   // 71 m
  ],
  // Wurzburgo
  wurzburgo: [
    { queda: 'Q2145680', nombre: 'Residenzplatz', adentro: { osmr20224931: 'Frankoniabrunnen' } },   // 21 m
  ],
  // Graz
  graz: [
    { queda: 'Q623017', nombre: 'Museo Universal Joanneum', adentro: { Q1979511: 'Neue Galerie Graz' }, datosDe: 'Q1979511' },   // 24 m
  ],
  // Tartu
  tartu: [
    { queda: 'Q12365937', nombre: 'Kaarsild', noEs: { Q12367079: 'Puente de Piedra' } },   // 8 m
    { queda: 'Q166667', nombre: 'Catedral de Tartu', adentro: { Q12376504: 'Museo de la Universidad de Tartu' } },   // 26 m, ocupa la parte restaurada (Wikipedia); las ruinas se ven igual cuando el museo cierra
  ],
  // Lausana
  lausana: [
    { queda: 'Q2982900', nombre: 'Collection de l\'Art Brut', adentro: { Q2968476: 'Château de Beaulieu' } },   // 40 m
    { queda: 'Q661033', nombre: 'Palacio de Rumine', adentro: { Q14630553: 'Musée cantonal de zoologie', Q3329513: 'Musée cantonal d\'archéologie et d\'histoire', Q14630546: 'Musée monétaire cantonal', Q3329516: 'Museo Cantonal de Geología de Lausana' }, min: 120 },   // Q14630553: 16 m, está en el que queda; Q3329513: 14 m, está en el que queda; Q14630546: 12 m, está en el que queda; Q3329516: 7 m, está en el que queda
  ],
  // Vaduz
  vaduz: [
    { queda: 'Q1792561', nombre: 'Kunstmuseum Liechtenstein', adentro: { osmn3685747206: 'Hilti Art Foundation' } },   // 6 m
  ],
  // San Marino
  sanmarino: [
    { queda: 'Q25053403', nombre: 'Piazza della Libertà', adentro: { Q3064968: 'Statua della Libertà' } },   // 22 m, está en el que queda
  ],
  // Bled
  bled: [
    { queda: 'Q2877401', nombre: 'Isla de Bled', adentro: { Q1993619: 'Cerkev Marijinega vnebovzetja, Bled' } },   // 19 m, está en el que queda
  ],
  // Piran
  piran: [
    { queda: 'Q3234894', nombre: 'Tartinijev trg', adentro: { Q60362421: 'Tartinijev spomenik' } },   // 10 m
  ],
  // Maribor
  maribor: [
    { queda: 'Q9386678', nombre: 'Mariborski grad', adentro: { Q12799079: 'Pokrajinski muzej Maribor' } },   // 29 m
    { queda: 'Q12789938', nombre: 'Glavni trg, Maribor', adentro: { Q7200561: 'Kužno znamenje, Maribor' } },   // 13 m
  ],
  // Zagreb
  zagreb: [
    { queda: 'Q2353812', nombre: 'Hrvatski povijesni muzej', adentro: { Q17149814: 'Palača Vojković' } },   // 15 m, lo ocupa el que queda
  ],
  // Pula
  pula: [
    { queda: 'Q12640247', nombre: 'Povijesni i pomorski muzej Istre', adentro: { Q12637178: 'Mletačka utvrda u Puli' } },   // 0 m, el que queda está ahí
  ],
  // Berat
  berat: [
    { queda: 'Q16349422', nombre: 'Museo iconográfico Onufri', adentro: { osmw234491944: 'Katedralja Fjetja e Shën Mërisë' } },   // 31 m
  ],
  // Veliko Tarnovo
  velikotarnovo: [
    { queda: 'Q512147', nombre: 'Tsarevets', adentro: { Q15265687: 'Catedral de la Ascensión' } },   // 70 m
  ],
  // Sibiu
  sibiu: [
    { queda: 'Q850207', nombre: 'Muzeul Brukenthal', adentro: { Q18545112: 'Palatul Brukenthal' } },   // 7 m
    { queda: 'Q1760429', nombre: 'Catedral Luterana de Sibiu', adentro: { Q18544222: 'Monumentul lui Georg Daniel Teutsch din Sibiu' } },   // 6 m
  ],
  // Cluj-Napoca
  clujnapoca: [
    { queda: 'Q21706028', nombre: 'Muzeul de Artă din Cluj-Napoca', adentro: { Q716390: 'Palatul Bánffy din Cluj' } },   // 33 m, el que queda está ahí
    { queda: 'Q3330569', nombre: 'Muzeul Etnografic al Transilvaniei', adentro: { Q1415004: 'Palatul Reduta din Cluj' } },   // 21 m
  ],
  // Timișoara
  timisoara: [
    { queda: 'Q422722', nombre: 'Plaza de la Unión', adentro: { Q2073128: 'Columna de la Peste' } },   // 0 m
    { queda: 'Q175320', nombre: 'Plaza de la Libertad', adentro: { Q2334105: 'Monumento a Santa María y San Juan Nepomuceno' } },   // 21 m
    { queda: 'Q2067482', nombre: 'Castillo de Hunyadi', adentro: { Q806121: 'Muzeul Banatului' }, datosDe: 'Q806121' },   // 17 m
    { queda: 'Q1402782', nombre: 'Piața Victoriei', adentro: { osmw194447780: 'Fântâna cu pești' } },   // 53 m
  ],
  // Breslavia
  breslavia: [
    { queda: 'Q1548947', nombre: 'Mercado de Wrocław', adentro: { Q106096055: 'Fuente del Osezno', Q11823220: 'Pomnik Hrabiego Aleksandra Fredry' } },   // Q106096055: 36 m, está en el que queda y es parte del que queda; Q11823220: 51 m
    { queda: 'Q220237', nombre: 'Ogród Zoologiczny we Wrocławiu', adentro: { Q18420920: 'Afrykarium' } },   // 254 m, está en el que queda
    { queda: 'Q11741013', nombre: 'Kolegiata Świętego Krzyża i św. Bartłomieja we Wrocławiu', adentro: { Q30076871: 'Figura św. Jana Nepomucena we Wrocławiu' } },   // 28 m
  ],
  // Poznań
  poznan: [
    { queda: 'Q4345278', nombre: 'Park Fryderyka Chopina w Poznaniu', adentro: { Q4343413: 'Pomnik Fryderyka Chopina w Poznaniu' } },   // 24 m
    { queda: 'osmw262848267', nombre: 'Odwach/ Muzeum Powstania Wielkopolskiego 1918-1919', noEs: { Q56328222: 'Wielkopolskie Muzeum Niepodległości' } },   // 308 m
    { queda: 'Q52961', nombre: 'Castillo Real', adentro: { Q11787219: 'Muzeum Sztuk Użytkowych' } },   // 41 m
    { queda: 'Q179523', nombre: 'Plaza Mayor de Poznań', adentro: { Q18434954: 'Studzienka Bamberki w Poznaniu' } },   // 29 m
    { queda: 'Q11823368', nombre: 'Pomnik Ofiar Czerwca 1956', adentro: { Q11823093: 'Pomnik Adama Mickiewicza w Poznaniu' } },   // 41 m, están en la misma plaza
  ],
  // Český Krumlov
  ceskykrumlov: [
    { queda: 'Q2164919', nombre: 'Castillo de Český Krumlov', adentro: { Q732091: 'Plášťový most' } },   // 164 m, es parte del que queda y el que queda lo tiene como parte
  ],
  // Kutná Hora
  kutnahora: [
    { queda: 'Q2191998', nombre: 'Iglesia de la Asunción de Nuestra Señora y San Juan el Bautista', adentro: { Q1776027: 'Sedlecký klášter' } },   // 34 m, tiene como parte al que queda y el que queda es parte de él
  ],
  // Eger
  eger: [
    { queda: 'Q721728', nombre: 'Castillo de Eger', adentro: { osmw211460685: 'Várszékesegyház - Romkert' } },   // 71 m, es parte del que queda
  ],
  // Skopie
  skopie: [
    { queda: 'Q3070972', nombre: 'Plaza Macedonia', adentro: { Q3497603: 'Warrior on Horseback' } },   // 41 m
  ],
  // Plovdiv
  plovdiv: [
    { queda: 'Q26898191', nombre: 'Domus Eirene', igual: { osmn9036247844: 'Late Antiquity Building Irene' }, min: 45 },   // 26 m
    { queda: 'Q26046109', nombre: 'Odeón romano de Filipópolis', adentro: { Q26260744: 'Library of Philippopolis', Q26180562: 'Foro romano de Filipópolis' }, min: 45 },   // Q26260744: 25 m; Q26180562: 173 m, el odeón y la biblioteca son parte del foro (Wikipedia)
  ],
  // Perugia
  perugia: [
    { queda: 'Q3437424', nombre: 'Rocca Paolina', adentro: { Q3398702: 'Porta Marzia' } },   // 63 m
    { queda: 'Q2004573', nombre: 'Palazzo dei Priori', adentro: { Q2739127: 'Galería Nacional de Umbría' }, datosDe: 'Q2739127' },   // 29 m, ocupa el tercer piso (Wikipedia)
    { queda: 'Q16591840', nombre: 'Pozzo etrusco', noEs: { Q1130478: 'Perusia' } },   // 115 m, es el nombre antiguo de la ciudad
  ],
  // Aquisgrán
  aquisgran: [
    { queda: 'Q5908', nombre: 'Catedral de Aquisgrán', noEs: { Q300739: 'Palacio de Aquisgrán' } },   // 90 m, lo que queda es la capilla, hoy parte de la catedral (Wikipedia)
  ],
  // Brașov
  brasov: [
    { queda: 'Q910124', nombre: 'Iglesia Negra', adentro: { Q12741353: 'Statuia lui Johannes Honterus' } },   // 33 m
  ],
  // Inverness
  inverness: [
    { queda: 'Q6060213', nombre: 'Inverness Castle', adentro: { osmn423295491: 'Flora Macdonald statue' } },   // 48 m
  ],
  // Stirling
  stirling: [
    { queda: 'Q756268', nombre: 'Castillo de Stirling', adentro: { osmn1776333200: 'Robert the Bruce Monument' } },   // 133 m
  ],
  // Oxford
  oxford: [
    { queda: 'Q1736208', nombre: 'Catedral de Oxford', adentro: { Q7817860: 'Tom Tower' } },   // 134 m, es la entrada de Christ Church, y la catedral está adentro (Wikipedia)
  ],
  // Canterbury
  canterbury: [
    { queda: 'Q29265', nombre: 'Catedral de Canterbury', adentro: { osmw151291016: 'Christchurch Gate' }, min: 60 },   // 141 m, es la entrada al recinto (Wikipedia)
  ],
  // Montreux
  montreux: [
    { queda: 'Q28927290', nombre: 'Queen: The Studio Experience', adentro: { Q6906416: 'Casino de Montreux' } },   // 25 m, la muestra está en el casino (Wikipedia)
  ],
  // Kaunas
  kaunas: [
    { queda: 'Q3267398', nombre: 'Vytauto Didžiojo karo muziejus', adentro: { Q20744042: 'Laisvės paminklas', osmn2763540400: 'Knygnešių sienelė' } },   // Q20744042: 56 m, está en la plaza del museo (Wikipedia); osmn2763540400: 63 m, ídem
  ],
  // Zadar
  zadar: [
    { queda: 'osmn3839987919', nombre: 'Zlato i srebro Zadra', adentro: { Q12627806: 'Benediktinski samostan sv. Marije u Zadru' } },   // 21 m, la muestra está en el monasterio. Queda el museo para no sacar al Órgano de mar de los 3 primeros monumentos
  ],
  // Gjirokastër
  gjirokaster: [
    { queda: 'Q636638', nombre: 'Castillo de Gjirokastra', adentro: { osmw227703638: 'Lockheed T-33 Shooting Star' } },   // 83 m, el avión está en el castillo (Wikipedia)
  ],
  // Tarragona
  tarragona: [
    { queda: 'osmn1512085710', nombre: 'Balcó del Mediterrani', adentro: { osmw85488041: 'Monument a Roger de Llúria' } },   // 18 m
    { queda: 'Q974716', nombre: 'Catedral Basílica Metropolitana y Primada de Santa Tecla', adentro: { osmw87046515: 'Museu Diocesà de Tarragona' }, min: 60 },   // 54 m
  ],
  // Liverpool
  liverpool: [
    { queda: 'Q1720584', nombre: 'Wellington\'s Column', adentro: { Q7605557: 'Steble Fountain' } },   // 25 m
  ],
  // Ibiza (ciudad)
  ibiza: [
    { queda: 'osmw322722725', nombre: 'Molí d\'en Toni Joan', adentro: { osmw322721851: 'Molí d\'en Fèlix', osmw322722769: 'Molí d\'en Pep Joan' } },   // osmw322721851: 37 m; osmw322722769: 52 m
  ],
  // Mont Saint-Michel
  montsaintmichel: [
    { queda: 'osmn6553664942', nombre: 'Musée historique', adentro: { osmw41675490: 'Jardins du Musée Saint-Michel' } },   // 30 m
  ],
};

// Los números de los archivos de ciudad llevan «wd-» en la app; lo escrito a mano va con su id
export const idCompleto = x => (/^(Q\d+|osm[nwr]\d+)$/.test(x) ? 'wd-' + x : x);
const CAMPOS = [['=', 'igual'], ['+', 'adentro'], ['-', 'noEs']];
// Lo que viaja en el archivo de la ciudad: [[queda, { '=': [ids], '+': [ids], '-': [ids] }, minutos?, datosDe?], …]. Lo lee leerRepetidos (src/lib/repetidos.js).
export const repetidosDe = (ciudad, lista = REPETIDOS) => (lista[ciudad] || []).map(g => [
  idCompleto(g.queda),
  Object.fromEntries(CAMPOS.filter(([, campo]) => g[campo]).map(([tipo, campo]) => [tipo, Object.keys(g[campo]).map(idCompleto)])),
  ...(g.min || g.datosDe ? [g.min || 0] : []),
  ...(g.datosDe ? [idCompleto(g.datosDe)] : []),
]);
