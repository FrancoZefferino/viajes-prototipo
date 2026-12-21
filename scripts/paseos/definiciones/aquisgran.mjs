// Paseos a pie de Aquisgrán (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-aquisgran-elisenbrunnen-dom-ponttor',
    nombre: 'Aquisgrán: de la Elisenbrunnen a la catedral y a la Ponttor',
    wiki: 'Aachen Cathedral',
    anclas: ['b:wd-Q1330672', 'b:wd-Q5908', 'b:wd-Q153103'],
    desde: 'Elisenbrunnen', hasta: 'Ponttor',
    desc: 'El paseo sale de la Elisenbrunnen, la fuente de aguas termales de la ciudad balneario, pasa por el Katschhof, entre la catedral y el Rathaus, y sigue por el casco antiguo hasta la Ponttor, una de las puertas medievales de la ciudad.',
    tip: 'En el Katschhof, la plaza entre la catedral y el Rathaus, se ven a la vez los dos edificios más antiguos del centro.',
    nombra: ['b:wd-Q1330672', 'b:wd-Q5908', 'b:wd-Q153103'],
    hechos: [
      { dato: 'La Elisenbrunnen se construyó en 1827 y da aguas termales, como corresponde a una ciudad balneario', fuente: 'wikivoyage:en:Aachen' },
      { dato: 'El Rathaus es el ayuntamiento medieval y todavía hoy el alcalde de Aquisgrán tiene allí su oficina', fuente: 'wikivoyage:en:Aachen' },
      { dato: 'La Ponttor es una de las puertas de la ciudad, del siglo XIV', fuente: 'wikivoyage:en:Aachen' },
    ],
    refs: ['Wikivoyage'],
  },
];
