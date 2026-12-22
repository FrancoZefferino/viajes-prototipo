// Paseos a pie de Praga (v58.39): los 5 de siempre, revisados con el método de la v58.21. Conservan su id (deSiempre) y su orden.
// Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-p-real', deSiempre: true,
    nombre: 'Camino Real: de la Torre de la Pólvora al Castillo',
    wiki: 'Charles Bridge',
    anclas: ['osm:w225234148@0.285', 'osm:w126333841@0.88', 'osm:w128851986@0.057', 'osm:w27589421@0.336', 'osm:w4053134@0.505', 'osm:w4086150@0.511', 'osm:w7649443@0.927', 'osm:w1568419063@0.662'],
    desde: 'Torre de la Pólvora', hasta: 'Castillo de Praga',
    desc: 'Entre la Torre de la Pólvora y el Castillo de Praga por el Camino Real: la Plaza de la Ciudad Vieja y su reloj astronómico, el Puente de Carlos, la plaza de Malá Strana y la calle Nerudova.',
    tip: 'El Puente de Carlos, encargado por Carlos IV en el siglo XIV, está flanqueado por estatuas barrocas: vale la pena mirarlas una por una.',
    nombra: ['osm:w27124370', 'wd:Q729370', 'osm:w4053134@0.505', 'osm:w4086150@0.511', 'osm:w7649443@0.5', 'wd:Q193369'],
    hechos: [
      { dato: 'La Torre de la Pólvora es una de las puertas originales de la ciudad vieja', fuente: 'wikivoyage:en:Prague/Old Town and Josefov' },
      { dato: 'El Puente de Carlos fue encargado por Carlos IV, se construyó entre 1357 y 1402 y tiene estatuas barrocas', fuente: 'wikivoyage:en:Prague/Castle and Lesser Town' },
      { dato: 'El Camino Real (Royal Way) es un paseo clásico de Praga', fuente: 'wikivoyage:en:Prague' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-p-josefov', deSiempre: true,
    nombre: 'El Barrio Judío (Josefov)',
    wiki: 'Josefov',
    anclas: ['osm:w126333841@0.88', 'osm:w30066081@0', 'osm:w306390483@0.531', 'osm:w566826590@0.149', 'osm:w28239137@0.542'],
    desde: 'Plaza de la Ciudad Vieja', hasta: 'Plaza Jan Palach',
    desc: 'Entre la Plaza de la Ciudad Vieja y la plaza Jan Palach, junto al río: la calle Pařížská, la sinagoga Vieja-Nueva, del siglo XIII, la sinagoga Maisel y la sinagoga Pinkas, al lado del antiguo cementerio judío.',
    tip: 'En las paredes de la sinagoga Pinkas están escritos, en letras diminutas, los nombres de 77.297 judíos muertos en la guerra: vale la pena detenerse a verlos.',
    nombra: ['osm:w4353653@0.5', 'osm:w27376006', 'osm:w306390483@0.531', 'wd:Q517766', 'b:wd-Q438026', 'b:wd-Q599211'],
    hechos: [
      { dato: 'Las paredes de la sinagoga Pinkas llevan escritos los nombres de 77.297 judíos muertos en la guerra', fuente: 'wikivoyage:en:Prague/Old Town and Josefov' },
      { dato: 'La sinagoga Vieja-Nueva es un edificio del siglo XIII', fuente: 'wikivoyage:en:Prague/Old Town and Josefov' },
      { dato: 'La calle Pařížská, arbolada, va de la Plaza de la Ciudad Vieja hacia el río', fuente: 'wikivoyage:en:Prague/Old Town and Josefov' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-p-petrin', deSiempre: true,
    nombre: 'Malá Strana y la colina de Petřín',
    wiki: 'Malá Strana',
    anclas: ['osm:w4704638@1', 'osm:w200063787@0.977', 'osm:w164469250@0.316', 'osm:w64781693@0.626', 'osm:w108855008@0.659'],
    desde: 'Isla Kampa', hasta: 'Monasterio de Strahov',
    desc: 'Entre la isla Kampa y el monasterio de Strahov, por el monumento a las víctimas del comunismo, los senderos de la colina de Petřín y su torre mirador, rodeada de un jardín de rosas.',
    tip: 'La torre mirador de Petřín parece una Torre Eiffel en chico; el monasterio de Strahov guarda una galería de pintura y una biblioteca que vale la visita.',
    nombra: ['b:p-kampa', 'osm:n332431322', 'b:p-petrin', 'b:wd-Q12256', 'osm:w108855008@0.659'],
    hechos: [
      { dato: 'La torre mirador de Petřín es una versión más chica de la torre Eiffel y en sus alrededores hay un jardín de rosas', fuente: 'wikivoyage:en:Prague/Castle and Lesser Town' },
      { dato: 'El monasterio de Strahov vale la visita por su galería de pintura y por su biblioteca', fuente: 'wikivoyage:en:Prague/Castle and Lesser Town' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-p-nove', deSiempre: true,
    nombre: 'Ciudad Nueva: de Wenceslao a la Casa Danzante',
    wiki: 'New Town, Prague',
    anclas: ['osm:w1424070555@0.791', 'osm:w245162684@0.308', 'osm:w128352022@0.172', 'osm:w299273175@0.762', 'osm:w345621883@0.235', 'osm:w109248220@0.717', 'osm:w172911471@0.695'],
    desde: 'Museo Nacional', hasta: 'Casa Danzante',
    desc: 'Entre el Museo Nacional y la Casa Danzante, por la plaza de Wenceslao, el pasaje Lucerna, la calle Národní y la iglesia de los Santos Cirilo y Metodio, en la calle Resslova.',
    tip: 'El Museo Nacional, de estilo neorrenacentista, corona la plaza de Wenceslao; la Casa Danzante, en cuyo diseño participó Frank Gehry, parece una pareja bailando.',
    nombra: ['b:p-nacional', 'wd:Q3272106', 'osm:w299273175@0.762', 'b:wd-Q956163', 'b:p-danzante'],
    hechos: [
      { dato: 'El Museo Nacional, neorrenacentista, está en la parte alta de la plaza de Wenceslao', fuente: 'wikivoyage:en:Prague/New Town and Vysehrad' },
      { dato: 'La Casa Danzante es obra de Frank Gehry y parece un hombre y una mujer bailando', fuente: 'wikivoyage:en:Prague/New Town and Vysehrad' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-p-rio', deSiempre: true,
    nombre: 'La orilla del Moldava: de la Casa Danzante al Puente de Carlos',
    wiki: 'Dancing House',
    anclas: ['osm:w172911471@0.695', 'osm:w425860932@0.86', 'osm:w151364030@0.277', 'osm:w27589421@0.336'],
    desde: 'Casa Danzante', hasta: 'Puente de Carlos',
    desc: 'Entre la Casa Danzante y el Puente de Carlos, por las avenidas que bordean el río Moldava, pasando por el Teatro Nacional y el Café Slavia, dos clásicos de la orilla.',
    tip: 'El Teatro Nacional está muy decorado por dentro: si podés ir a una función, vale la pena. Al lado, el Café Slavia sirve para hacer una pausa.',
    nombra: ['b:p-danzante', 'osm:w425860932@0.86', 'wd:Q732697', 'wd:Q521045', 'osm:w839278890'],
    hechos: [
      { dato: 'El interior del Teatro Nacional está muy decorado y es una atracción en sí misma', fuente: 'wikivoyage:en:Prague/New Town and Vysehrad' },
      { dato: 'El Café Slavia es un café junto al Teatro Nacional', fuente: 'wikidata:Q521045' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
