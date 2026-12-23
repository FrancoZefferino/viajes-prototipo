// Paseos a pie de Zadar (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-zadar-puerta-tierra-foro-organo-de-mar',
    nombre: 'De la Puerta de Tierra al órgano de mar',
    wiki: 'Sea organ',
    anclas: ['osm:w440018254@0.086', 'osm:w27893332@0.557', 'osm:w363152890@0.486', 'osm:w363155208@0.738', 'osm:w524639695@0.943'],
    desde: 'Puerta de Tierra', hasta: 'Saludo al Sol',
    desc: 'Entre la Puerta de Tierra y el Saludo al Sol: la plaza Narodni, la iglesia de San Crisógono, el foro romano, San Donato, la catedral y el órgano de mar.',
    tip: 'En las ruinas del foro romano, la gente del lugar pasea y se sienta a disfrutar los días de verano.',
    nombra: ['b:wd-Q3908930', 'b:wd-Q12638120', 'b:wd-Q5117211', 'b:wd-Q23889314', 'b:wd-Q426935', 'b:wd-Q659810', 'b:wd-Q2268940', 'b:wd-Q12640281'],
    hechos: [
      { dato: 'El foro romano de Zadar es un lugar habitual de paseo y de descanso entre las ruinas en verano', fuente: 'wikivoyage:en:Zadar' },
    ],
    refs: ['Wikivoyage'],
  },
];
