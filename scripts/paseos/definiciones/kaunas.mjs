// Paseos a pie de Kaunas (v58.43). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-kaunas-castillo-rotuse-vytautas',
    nombre: 'El casco viejo: del castillo a Vytautas el Grande',
    wiki: 'Kaunas Castle',
    anclas: ['osm:w32316402@1', 'osm:w898482851@0.584', 'osm:w16498901@0.562', 'b:wd-Q3444101'],
    desde: 'Castillo de Kaunas', hasta: 'Iglesia de Vytautas el Grande',
    desc: 'Entre el castillo y la iglesia de Vytautas el Grande: la catedral, la plaza de la Rotušė con el ayuntamiento, llamado el «Cisne Blanco», y la casa de Perkūnas.',
    tip: 'El castillo es el edificio más antiguo de Kaunas; hoy la torre redonda aloja una galería de arte.',
    nombra: ['b:wd-Q2468497', 'b:wd-Q1686988', 'b:wd-Q1851654', 'b:wd-osmw134996152', 'b:wd-Q3444101'],
    hechos: [
      { dato: 'El castillo de Kaunas es el edificio más antiguo de la ciudad y en su torre redonda funciona una galería de arte', fuente: 'wikivoyage:en:Kaunas' },
      { dato: 'El ayuntamiento, de estilo renacentista y de mediados del siglo XVI, hoy se conoce como el «Cisne Blanco»', fuente: 'wikivoyage:en:Kaunas' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-kaunas-laisves-aleja-san-miguel',
    nombre: 'Por Laisvės alėja hasta la cúpula de San Miguel',
    wiki: 'Church of St. Michael the Archangel, Kaunas',
    anclas: ['osm:w898482851@0.711', 'osm:w898482853@1', 'osm:w1023067139@0.865', 'osm:w954503419@0.579'],
    desde: 'Calle Vilniaus', hasta: 'San Miguel Arcángel',
    desc: 'Entre la calle Vilniaus y la iglesia de San Miguel Arcángel: toda la Laisvės alėja, la gran peatonal de Kaunas, con la cúpula de la iglesia en uno de sus extremos.',
    tip: 'La iglesia de San Miguel, de estilo neobizantino, se inauguró en 1895 y remata la perspectiva de la Laisvės alėja.',
    nombra: ['osm:w898482851@0.711', 'osm:w898482853@1', 'b:wd-Q3325'],
    hechos: [
      { dato: 'La iglesia de San Miguel Arcángel, con cúpula y de estilo neobizantino, se inauguró en 1895 y remata la perspectiva de la Laisvės alėja', fuente: 'wikivoyage:en:Kaunas' },
    ],
    refs: ['Wikivoyage'],
  },
];
