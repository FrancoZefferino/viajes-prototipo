// Paseos a pie de Monterosso (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-monterosso-gigante-san-giovanni',
    nombre: 'De la estatua del Gigante a la iglesia de San Giovanni',
    wiki: 'Monterosso al Mare',
    anclas: ['osm:n330291074', 'wd:Q3970216', 'osm:w348750896@0.406', 'b:wd-Q3670430'],
    desde: 'Estatua del Gigante', hasta: 'Iglesia de San Juan Bautista',
    desc: 'Un paseo corto por Monterosso, el pueblo más playero de Cinque Terre: de la estatua del Gigante, al final de la playa de Fegina, a la estación de tren y a la iglesia de San Giovanni Battista.',
    tip: 'Wikivoyage recomienda no perderse la gran estatua que sostiene una terraza, al final de la playa: es la del Gigante.',
    nombra: ['osm:n330291074', 'wd:Q3970216', 'b:wd-Q3670430'],
    hechos: [
      { dato: 'Monterosso es el pueblo de Cinque Terre más recorrido por turistas: tiene una playa propia y varios hoteles grandes', fuente: 'wikivoyage:en:Monterosso' },
      { dato: 'Tiene una playa de arena bastante grande, con sombrillas de colores, y restaurantes y cafés pegados al mar', fuente: 'wikivoyage:en:Cinque Terre' },
      { dato: 'Al final de la playa hay una gran estatua que sostiene una terraza, que Wikivoyage marca como parada obligada', fuente: 'wikivoyage:en:Cinque Terre' },
    ],
    refs: ['Wikivoyage'],
  },
];
