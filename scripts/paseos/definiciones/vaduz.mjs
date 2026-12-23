// Paseos a pie de Vaduz (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-vaduz-catedral-staedtle-castillo',
    nombre: 'De la catedral de Vaduz al castillo por Städtle',
    wiki: 'Vaduz Castle',
    anclas: ['osm:w1211620147@0.343', 'osm:w297699632@0.557', 'osm:w571067342@1', 'osm:w28712186@0', 'osm:w80183981@0.5', 'osm:w6062311@0.5', 'osm:w1348462812@0'],
    desde: 'Catedral de San Florián', hasta: 'Castillo de Vaduz',
    desc: 'Entre la catedral y el castillo de Vaduz: la peatonal Städtle, con el Landtag, el museo nacional y el Kunstmuseum, y el sendero por la ladera del castillo.',
    tip: 'El castillo es la residencia oficial del príncipe de Liechtenstein; desde arriba hay buenas vistas de los alrededores.',
    nombra: ['b:wd-Q156427', 'b:wd-osmn935278222', 'b:wd-Q1557760', 'b:wd-Q1792561', 'b:wd-Q694782'],
    hechos: [
      { dato: 'El castillo de Vaduz es la residencia oficial del príncipe de Liechtenstein, y desde la corta subida hasta él se ven los alrededores', fuente: 'wikivoyage:en:Vaduz' },
    ],
    refs: ['Wikivoyage'],
  },
];
