// Paseos a pie de Viena (v58.39): los 5 de siempre, revisados con el método de la v58.21. Conservan su id (deSiempre) y su orden.
// Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-vi-ring', deSiempre: true,
    nombre: 'Ringstrasse: de la Ópera al Ayuntamiento',
    wiki: 'Ringstrasse',
    anclas: ['osm:w127061651@0.436', 'osm:w133999725@0.189', 'osm:w537176980@0.554', 'osm:w149641244@0.124'],
    desde: 'Ópera Estatal', hasta: 'Ayuntamiento',
    desc: 'Entre la Ópera Estatal y el Ayuntamiento, por la Ringstrasse, el bulevar que rodea el centro: los museos de arte y de historia natural, el Parlamento y el parque del Rathaus.',
    tip: 'Las líneas de tranvía 1 y 2 van por la Ringstrasse, así que podés hacer en tranvía los tramos que quieras saltearte.',
    nombra: ['b:vi-opera', 'b:vi-khm', 'b:vi-nhm', 'b:vi-parlamento', 'b:vi-rathauspark'],
    hechos: [
      { dato: 'La Ringstrasse rodea el centro y se construyó donde estaban las antiguas murallas', fuente: 'wikivoyage:en:Vienna/Innere Stadt' },
      { dato: 'El Museo de Historia Natural es el gemelo del Museo de Historia del Arte', fuente: 'wikivoyage:en:Vienna/Innere Stadt' },
      { dato: 'Las líneas de tranvía 1 y 2 recorren la Ringstrasse', fuente: 'wikivoyage:en:Vienna' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-vi-centro', deSiempre: true,
    nombre: 'Centro: de San Esteban al Hofburg',
    wiki: 'Graben, Vienna',
    anclas: ['osm:w311792000@0.233', 'osm:w30322134@0.057', 'osm:w4583750@0.41', 'osm:w73313456@0.94', 'osm:w260383373@0.691'],
    desde: 'Catedral de San Esteban', hasta: 'Heldenplatz',
    desc: 'Entre la Catedral de San Esteban y el Hofburg, por el Graben, la calle comercial con la columna de la peste, y el elegante Kohlmarkt, con el café Demel.',
    tip: 'Parate en Demel, en el Kohlmarkt: es una de las confiterías vienesas que vienen de la época imperial.',
    nombra: ['b:vi-esteban', 'b:wd-Q688614', 'b:vi-demel', 'b:vi-hofburg'],
    hechos: [
      { dato: 'El Graben es una concurrida calle comercial peatonal, con la columna de la peste', fuente: 'wikivoyage:en:Vienna/Innere Stadt' },
      { dato: 'Demel es uno de los cafés históricos de la época imperial, en el Kohlmarkt', fuente: 'wikivoyage:en:Vienna/Innere Stadt' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-vi-naschmarkt', deSiempre: true,
    nombre: 'Karlsplatz y el Naschmarkt',
    wiki: 'Naschmarkt',
    anclas: ['osm:w127061651@0.436', 'osm:w28150699@0', 'b:wd-Q265129', 'b:vi-naschmarkt'],
    desde: 'Ópera Estatal', hasta: 'Naschmarkt',
    desc: 'Entre la Ópera y el Naschmarkt: la plaza Karlsplatz con la iglesia de San Carlos, los pabellones que diseñó Otto Wagner, la Secesión con su bola dorada y el mercado.',
    tip: 'La iglesia de San Carlos es una obra barroca de Fischer von Erlach: asomate a ver sus frescos, de Michael Rottmayr.',
    nombra: ['b:vi-opera', 'wd:Q15233845', 'b:vi-karlskirche', 'b:wd-Q265129', 'b:vi-naschmarkt'],
    hechos: [
      { dato: 'La iglesia de San Carlos, barroca, es obra de Fischer von Erlach y tiene frescos de Michael Rottmayr', fuente: 'wikivoyage:en:Vienna/Wieden' },
      { dato: 'Los pabellones de la estación de Karlsplatz los diseñó Otto Wagner', fuente: 'wikivoyage:en:Vienna/Wieden' },
      { dato: 'La Secesión es un edificio Jugendstil de 1897-98 coronado por una bola dorada', fuente: 'wikivoyage:en:Vienna/Innere Stadt' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-vi-schonbrunn', deSiempre: true,
    nombre: 'Jardines de Schönbrunn hasta la Glorieta',
    wiki: 'Schönbrunn Palace',
    anclas: ['osm:w8756754', 'osm:w1053208551', 'osm:w663053885@0.857', 'osm:w22893165'],
    desde: 'Palacio de Schönbrunn', hasta: 'Glorieta',
    desc: 'Entre el Palacio de Schönbrunn y la Glorieta, por los jardines barrocos: el gran parterre, la Fuente de Neptuno y la colina con la mejor vista sobre el palacio.',
    tip: 'Desde la Glorieta hay una gran vista de los jardines y del palacio: vale la pena llegar hasta arriba.',
    nombra: ['b:vi-schonbrunn', 'osm:w1053208551', 'b:vi-glorieta'],
    hechos: [
      { dato: 'El palacio de Schönbrunn, residencia de verano de los Habsburgo, es Patrimonio Mundial de la UNESCO', fuente: 'wikivoyage:en:Vienna/Hietzing' },
      { dato: 'Los jardines barrocos abrieron al público en 1779 y la Glorieta ofrece grandes vistas', fuente: 'wikivoyage:en:Vienna/Hietzing' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-vi-belvedere', deSiempre: true,
    nombre: 'De San Carlos al Belvedere',
    wiki: 'Belvedere, Vienna',
    anclas: ['osm:w28150699@0', 'osm:w31313338', 'osm:w5887599'],
    desde: 'Iglesia de San Carlos', hasta: 'Belvedere Superior',
    desc: 'Entre la iglesia de San Carlos y el Belvedere Superior, pasando por el Belvedere Inferior y los jardines del palacio que fue residencia de verano del príncipe Eugenio de Saboya.',
    tip: 'La galería del Belvedere guarda obras de Klimt, Schiele y Kokoschka, de la Viena de alrededor de 1900.',
    nombra: ['b:vi-karlskirche', 'osm:w31313338', 'b:vi-belvedere'],
    hechos: [
      { dato: 'El Belvedere fue la residencia de verano del príncipe Eugenio de Saboya, con un palacio superior y uno inferior', fuente: 'wikivoyage:en:Vienna/Landstraße' },
      { dato: 'La colección del Belvedere incluye obras de Klimt, Kokoschka y Schiele, de la Viena de 1900', fuente: 'wikivoyage:en:Vienna/Landstraße' },
    ],
    refs: ['Wikivoyage'],
  },
];
