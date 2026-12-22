// Paseos a pie de Bratislava (v58.44). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-bratislava-puerta-segismundo-san-miguel',
    nombre: 'Del pie del castillo a la puerta de San Miguel',
    wiki: 'St Martin\'s Cathedral, Bratislava',
    anclas: ['osm:w1128340193@0', 'osm:w802949778@0.727', 'osm:w1225226111@0.25', 'osm:w17058059@0.785'],
    desde: 'Puerta de Segismundo', hasta: 'Puerta de San Miguel',
    desc: 'Entre la puerta de Segismundo, en la subida al castillo, y la puerta de San Miguel: la catedral de San Martín, la calle Panská, la plaza mayor y la calle Michalská.',
    tip: 'La torre de la puerta de San Miguel, del siglo XIV y con techo de cobre verde, es una de las construcciones más antiguas y conocidas.',
    nombra: ['osm:w37409838', 'b:wd-Q239560', 'osm:w802949778@0.727', 'b:wd-Q949192', 'osm:n537665124'],
    hechos: [
      { dato: 'La torre de la puerta de San Miguel, con techo de cobre verde, se construyó en el siglo XIV y es de los edificios más antiguos y conocidos de Bratislava', fuente: 'wikivoyage:en:Bratislava' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-bratislava-san-miguel-primado-iglesia-azul',
    nombre: 'De la plaza mayor a la Iglesia Azul',
    wiki: 'Hlavné námestie (Bratislava)',
    anclas: ['osm:w1225226111@0.25', 'osm:w4061687@0.206', 'osm:w77029453@0.872', 'osm:w4418680@0.224'],
    desde: 'Plaza mayor', hasta: 'Iglesia Azul',
    desc: 'Entre la plaza mayor y la Iglesia Azul: el Palacio del Primado, sede del alcalde, y la calle Laurinská, hasta llegar a la iglesia modernista de Santa Isabel.',
    tip: 'La Iglesia Azul, de Santa Isabel, es una bella iglesia de estilo modernista terminada en 1913.',
    nombra: ['b:wd-Q949192', 'osm:w4061687@0.206', 'osm:w77029453@0.872', 'b:wd-Q579043'],
    hechos: [
      { dato: 'La Iglesia Azul (Santa Isabel) es una iglesia de estilo Jugendstil terminada en 1913', fuente: 'wikivoyage:en:Bratislava' },
      { dato: 'El Palacio del Primado es hoy la sede del alcalde de Bratislava', fuente: 'wikivoyage:en:Bratislava' },
    ],
    refs: ['Wikivoyage'],
  },
];
