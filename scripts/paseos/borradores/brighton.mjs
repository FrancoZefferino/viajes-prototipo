// Paseos a pie de Brighton (v58.40). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-brighton-costanera-i360-brighton-pier',
    nombre: 'La costanera: de la torre i360 al Brighton Pier',
    wiki: 'Brighton Palace Pier',
    anclas: ['osm:w102269344@0.443', 'osm:w102269342@0.876', 'osm:w955272241@0.18'],
    desde: 'Brighton i360', hasta: 'Brighton Pier',
    desc: 'Entre la torre i360 y el Brighton Pier, por la costanera: la playa de guijarros, el Museo de la Pesca y, al final, el famoso muelle con sus juegos sobre el mar.',
    tip: 'La cápsula cerrada del i360 ofrece una vista de 360 grados sobre Brighton, los South Downs y el canal de la Mancha.',
    nombra: ['b:wd-Q5968218', 'b:wd-osmn90615739', 'b:wd-Q2745160'],
    hechos: [
      { dato: 'Desde la cápsula cerrada del Brighton i360 hay una vista de 360 grados de Brighton, los South Downs y el canal de la Mancha', fuente: 'wikivoyage:en:Brighton' },
      { dato: 'La playa de Brighton es de guijarros y el muelle Brighton Pier tiene vistas al mar y juegos', fuente: 'wikivoyage:en:Brighton' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-brighton-old-steine-lanes-north-laine',
    nombre: 'De Old Steine a North Laine, pasando por The Lanes',
    wiki: 'Royal Pavilion',
    anclas: ['osm:w1443588287@0.819', 'osm:w96343931@0.102', 'osm:w3989859@0', 'osm:w3995404@0'],
    desde: 'Old Steine', hasta: 'North Laine',
    desc: 'Entre Old Steine y North Laine: las callecitas de The Lanes, el Royal Pavilion, el museo de la ciudad y Jubilee Square, hasta las tiendas alternativas de Kensington Gardens.',
    tip: 'John Nash transformó el Royal Pavilion entre 1815 y 1823 para el futuro Jorge IV; The Lanes conserva el trazado de la vieja aldea de pescadores.',
    nombra: ['osm:w96343931@0.102', 'b:wd-Q62364', 'b:wd-Q2790574', 'osm:w3991841@0.272', 'osm:w3995404@0'],
    hechos: [
      { dato: 'El Royal Pavilion fue transformado entre 1815 y 1823 por John Nash para el príncipe regente, luego Jorge IV, en un palacio de placer', fuente: 'wikivoyage:en:Brighton' },
      { dato: 'El trazado enredado de The Lanes refleja el de la aldea de pescadores original de Brighton', fuente: 'wikivoyage:en:Brighton' },
      { dato: 'North Laine es un barrio de compras alternativas al norte de North Street', fuente: 'wikivoyage:en:Brighton' },
    ],
    refs: ['Wikivoyage'],
  },
];
