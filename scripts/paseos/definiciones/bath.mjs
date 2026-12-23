// Paseos a pie de Bath (v58.40). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-bath-termas-puente-pulteney-holburne',
    nombre: 'De las Termas Romanas al Museo Holburne',
    wiki: 'Pulteney Bridge',
    anclas: ['osm:w39675782@0.892', 'osm:w1205716898@0.264', 'osm:w4279571@0.387', 'osm:w115353253@1', 'osm:w373843895@1'],
    desde: 'Termas Romanas', hasta: 'Museo Holburne',
    desc: 'Entre las Termas Romanas y el Museo Holburne, por la abadía, el puente Pulteney, con tiendas a los dos lados, y la elegante calle georgiana Great Pulteney Street.',
    tip: 'El puente Pulteney, obra de Robert Adam del siglo XVIII, es uno de los cuatro del mundo con tiendas a todo lo largo de los dos lados.',
    nombra: ['b:wd-Q2540426', 'b:wd-Q334399', 'b:wd-Q2450190', 'osm:w115353253@1', 'b:wd-Q5878811'],
    hechos: [
      { dato: 'El puente Pulteney fue diseñado por Robert Adam, se terminó en 1773 y es uno de los cuatro puentes del mundo con tiendas en todo su largo a ambos lados', fuente: 'wikivoyage:en:Bath' },
      { dato: 'Great Pulteney Street es una calle georgiana que llega hasta el Museo Holburne', fuente: 'wikivoyage:en:Bath' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-bath-theatre-royal-circus-royal-crescent',
    nombre: 'La Bath georgiana: del Theatre Royal al Royal Crescent',
    wiki: 'Royal Crescent',
    anclas: ['osm:w167357@0.804', 'osm:w30992002@0.906', 'osm:w210@0.162', 'osm:w49549786@0.569', 'osm:w3098993@0.435', 'osm:w3098992@0.163'],
    desde: 'Theatre Royal', hasta: 'Royal Crescent',
    desc: 'Entre el Theatre Royal y el Royal Crescent, por la arquitectura georgiana: Queen Square, el Centro Jane Austen, el círculo de casas de The Circus y la gran medialuna.',
    tip: 'El Royal Crescent se terminó en 1774 y fue la primera de las ocho medialunas de Bath; The Circus lo diseñó John Wood padre y lo acabó su hijo.',
    nombra: ['b:wd-Q12407055', 'b:wd-Q7270509', 'b:wd-Q6151132', 'wd:Q893229', 'osm:w3098992@0.163'],
    hechos: [
      { dato: 'El Royal Crescent, diseñado por John Wood y terminado en 1774, fue la primera de las ocho medialunas de Bath', fuente: 'wikivoyage:en:Bath' },
      { dato: 'The Circus, un conjunto circular de casas georgianas, fue diseñado por John Wood padre y terminado por su hijo en 1768', fuente: 'wikivoyage:en:Bath' },
    ],
    refs: ['Wikivoyage'],
  },
];
