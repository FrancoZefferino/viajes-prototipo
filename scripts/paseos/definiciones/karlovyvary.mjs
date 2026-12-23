// Paseos a pie de Karlovy Vary (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-karlovyvary-columnatas-rio-tepla',
    nombre: 'Las columnatas de Karlovy Vary junto al río Teplá',
    wiki: 'Mill Colonnade',
    anclas: ['osm:w378934923@0.2', 'osm:w59224573@0.413', 'osm:w1592340976@0.334', 'osm:w378948707@0.631', 'osm:w254452362@0.686', 'osm:w1059654557@0.393'],
    desde: 'Columnata del parque', hasta: 'Baños Imperiales',
    desc: 'Entre la columnata del parque Dvořákovy sady y los baños imperiales: las columnatas del Molino, del Mercado y del Vřídlo, la iglesia de Santa María Magdalena y el Grandhotel Pupp.',
    tip: 'La columnata del Molino, un punto de reunión de toda la vida, resguarda varias de las fuentes termales de la ciudad.',
    nombra: ['b:wd-Q37340238', 'b:wd-Q1054203', 'b:wd-Q37340788', 'b:wd-Q12005524', 'b:wd-Q3501799', 'osm:w254452362@0.686', 'b:wd-Q14565147'],
    hechos: [
      { dato: 'La columnata del Molino (Mlýnská kolonáda) es un lugar de reunión popular y tiene varias fuentes termales', fuente: 'wikivoyage:en:Karlovy Vary' },
    ],
    refs: ['Wikivoyage'],
  },
];
