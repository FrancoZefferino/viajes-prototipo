// Paseos a pie de Sofía (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-sofia-banya-bashi-rotonda-alexander-nevsky',
    nombre: 'Sofía de capa en capa: de la mezquita Banya Bashi a Alexander Nevsky',
    wiki: 'Saint Alexander Nevsky Cathedral, Sofia',
    anclas: ['b:wd-Q790052', 'b:wd-Q2598073', 'b:wd-Q6057793', 'b:wd-Q602853', 'osm:w1223496143@0.5', 'b:wd-Q43282'],
    desde: 'Mezquita Banya Bashi', hasta: 'Catedral Alexander Nevsky',
    desc: 'Siglos de historia en pocas cuadras: la mezquita Banya Bashi, la rotonda de San Jorge, el antiguo palacio real, la iglesia de Santa Sofía que le da nombre a la ciudad y la catedral Alexander Nevsky.',
    tip: 'En el barrio administrativo las calles tienen adoquines amarillos, colocados a principios del siglo XX: fijate en el piso.',
    nombra: ['b:wd-Q790052', 'b:wd-Q2598073', 'b:wd-Q6057793', 'b:wd-Q602853', 'b:wd-Q43282'],
    hechos: [
      { dato: 'La iglesia de Santa Sofía le dio su nombre a la ciudad en 1329', fuente: 'wikivoyage:en:Sofia' },
      { dato: 'En el centro administrativo las calles están pavimentadas con adoquines amarillos colocados a principios del siglo XX', fuente: 'wikivoyage:en:Sofia' },
      { dato: 'La rotonda de San Jorge queda detrás del hotel Sheraton, entre las ruinas antiguas del centro', fuente: 'wikivoyage:en:Sofia' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-sofia-bulevar-vitosha',
    nombre: 'El bulevar Vitosha, de Sveta Nedelya al Palacio de Cultura',
    wiki: 'Saint Nedelya Cathedral, Sofia',
    anclas: ['osm:w1239220394@0', 'osm:w247666169@0.5', 'osm:w755589517@1', 'osm:w255117119@0'],
    desde: 'Plaza Sveta Nedelya', hasta: 'Cerca del Palacio de Cultura',
    desc: 'Entre la plaza Sveta Nedelya y las cercanías del Palacio Nacional de Cultura, por el bulevar Vitosha, la principal calle comercial del centro, con un tramo peatonal muy elegido para caminar.',
    tip: 'El monte Vitosha, que comparte nombre con el bulevar, se levanta justo al sur de la ciudad.',
    nombra: ['b:wd-Q520753'],
    hechos: [
      { dato: 'El monte Vitosha, muy popular entre los habitantes, se levanta justo al sur de la capital', fuente: 'wikivoyage:en:Sofia' },
      { dato: 'El bulevar Vitosha es la principal calle comercial del centro y su parte peatonal es un lugar muy elegido para caminar', fuente: 'wikivoyage:en:Sofia' },
    ],
    refs: ['Wikivoyage'],
  },
];
