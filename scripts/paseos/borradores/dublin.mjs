// Paseos a pie de Dublín (v58.44). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-dublin-trinity-castillo-san-patricio',
    nombre: 'De Trinity College a la catedral de San Patricio',
    wiki: 'Christ Church Cathedral, Dublin',
    anclas: ['osm:w1314753870@0.073', 'osm:w43979761@0.247', 'osm:w4396059@0', 'osm:w128570043@0.544', 'osm:w20848455@0.299'],
    desde: 'Trinity College', hasta: 'Catedral de San Patricio',
    desc: 'Entre Trinity College y San Patricio: College Green, la calle Dame junto al castillo de Dublín y la catedral de Christ Church, una de las construcciones más antiguas de la ciudad.',
    tip: 'Christ Church empezó como una iglesia de madera levantada por los vikingos hacia 1030; la de piedra es de la década de 1180.',
    nombra: ['b:wd-Q856559', 'b:wd-Q2748428', 'osm:w4396059@0', 'b:wd-Q742767', 'b:wd-Q1067803', 'b:wd-Q846365'],
    hechos: [
      { dato: 'Christ Church: una iglesia de madera de los vikingos hacia 1030 y la de piedra de la década de 1180; es uno de los edificios más antiguos de Dublín', fuente: 'wikivoyage:en:Dublin' },
      { dato: 'El castillo de Dublín fue la sede del poder británico en Irlanda', fuente: 'wikivoyage:en:Dublin' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-dublin-aguja-puente-hapenny-temple-bar',
    nombre: 'De la Aguja de Dublín a Temple Bar',
    wiki: 'Ha\'penny Bridge',
    anclas: ['osm:w1297446342@0.997', 'osm:w524135471@0', 'osm:w808122953@0.562', 'osm:w43984173@0.079'],
    desde: 'Spire de Dublín', hasta: 'Temple Bar',
    desc: 'Entre la Aguja de Dublín y Temple Bar: la calle O\'Connell, con el correo del levantamiento de 1916, el río Liffey y el puente Ha\'penny, hasta la orilla sur.',
    tip: 'El puente Ha\'penny, un arco de hierro fundido, es el que aparece en las postales y las películas de Dublín.',
    nombra: ['b:wd-Q1134365', 'osm:w1297446342@0.997', 'b:wd-Q1034624', 'osm:w43984173@0.079'],
    hechos: [
      { dato: 'El Ha\'penny Bridge es un arco de hierro fundido sobre el Liffey, el que aparece en las postales y en locaciones de películas', fuente: 'wikivoyage:en:Dublin' },
      { dato: 'En el levantamiento de Pascua de 1916 los rebeldes tomaron el correo central de la calle O\'Connell', fuente: 'wikivoyage:en:Dublin' },
    ],
    refs: ['Wikivoyage'],
  },
];
