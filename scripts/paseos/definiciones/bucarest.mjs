// Paseos a pie de Bucarest (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-bucarest-curtea-veche-ateneo',
    nombre: 'Casco antiguo: de Curtea Veche al Ateneo Rumano',
    wiki: 'Romanian Athenaeum',
    anclas: ['osm:w23486373@0.668', 'osm:w23489644@0.093', 'osm:w50584793@0.682', 'osm:w1561134312@0.625'],
    desde: 'Curtea Veche', hasta: 'Ateneo Rumano',
    desc: 'Entre Curtea Veche y el Ateneo Rumano, la gran sala de conciertos: las calles de Lipscani, la iglesia Stavropoleos y la Calea Victoriei.',
    tip: 'El museo de Curtea Veche puede estar cerrado por obras. El barrio viejo es parte del corazón histórico que Ceaușescu no llegó a demoler.',
    nombra: ['b:wd-Q1855757', 'osm:w23489644@0.093', 'b:wd-Q755457'],
    hechos: [
      { dato: 'El museo de Curtea Veche figura cerrado por renovación desde septiembre de 2018', fuente: 'wikivoyage:en:Bucharest' },
      { dato: 'El casco antiguo de Bucarest es una parte del centro histórico que Nicolae Ceaușescu no demolió', fuente: 'wikivoyage:en:Bucharest' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-bucarest-catedral-patriarcal-parlamento',
    nombre: 'De la plaza Unirii al pie del Palacio del Parlamento',
    wiki: 'Romanian Patriarchal Cathedral',
    anclas: ['osm:w1520124749@0.635', 'osm:w665340809@0.458', 'osm:w906676182@0.5'],
    desde: 'Plaza Unirii', hasta: 'Plaza de la Constitución',
    desc: 'Entre la plaza Unirii y la plaza de la Constitución: el pie de la colina de la catedral patriarcal y, a la vista, el enorme Palacio del Parlamento.',
    tip: 'El Palacio del Parlamento, empezado en los años 80 por orden de Ceaușescu, es uno de los edificios más grandes del mundo.',
    nombra: ['b:wd-Q1514860', 'osm:w219710325'],
    hechos: [
      { dato: 'El Palacio del Parlamento empezó a construirse en los años 80 por orden de Nicolae Ceaușescu y es el segundo edificio más grande del mundo', fuente: 'wikivoyage:en:Bucharest' },
      { dato: 'La catedral patriarcal es de 1658 y al lado está el palacio de la Metrópoli, residencia del patriarca', fuente: 'wikivoyage:en:Bucharest' },
    ],
    refs: ['Wikivoyage'],
  },
];
