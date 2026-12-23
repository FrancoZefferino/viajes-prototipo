// Paseos a pie de Cardiff (v58.41). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-cardiff-mercado-castillo-cathays-park',
    nombre: 'Del mercado al Museo Nacional de Cardiff',
    wiki: 'Cardiff Castle',
    anclas: ['osm:w29550283@0.62', 'osm:w778981940@0.218', 'osm:w262090102@0.992'],
    desde: 'Mercado de Cardiff', hasta: 'Museo Nacional de Cardiff',
    desc: 'Entre el mercado y el Museo Nacional de Cardiff: la calle del castillo, el ayuntamiento con su cúpula y los jardines de Cathays Park, con la iglesia de San Juan a un paso del mercado.',
    tip: 'La cúpula del City Hall, coronada por un dragón, es uno de los símbolos del centro; el edificio es de piedra blanca de Portland.',
    nombra: ['b:wd-Q5038445', 'b:wd-Q7593750', 'b:wd-Q1035742', 'b:wd-Q2974562', 'b:wd-Q1321874'],
    hechos: [
      { dato: 'La cúpula del City Hall, coronada por un dragón, es uno de los hitos del centro de Cardiff y el edificio es de piedra blanca de Portland', fuente: 'wikivoyage:en:Cardiff' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-cardiff-bahia-techniquest-norwegian-church',
    nombre: 'La bahía de Cardiff: de Techniquest a la iglesia noruega',
    wiki: 'Wales Millennium Centre',
    anclas: ['osm:w43357611@0.423', 'osm:w26435353@0', 'osm:w302778244@0.598', 'osm:w792339093@0.158'],
    desde: 'Techniquest', hasta: 'Iglesia Noruega',
    desc: 'Entre Techniquest y la iglesia noruega, por la bahía de Cardiff: el Millennium Centre, el Senedd, donde sesiona el parlamento de Gales, y el edificio Pierhead.',
    tip: 'El escritor Roald Dahl fue bautizado en la iglesia noruega cuando estaba en su ubicación original, al servicio de los marineros del puerto.',
    nombra: ['b:wd-Q7692405', 'b:wd-Q2631977', 'b:wd-Q3309562', 'b:wd-Q2092795', 'b:wd-Q1800343'],
    hechos: [
      { dato: 'El Senedd es la sede del parlamento de Gales y se inauguró el 1 de marzo de 2006', fuente: 'wikivoyage:en:Cardiff' },
      { dato: 'La iglesia noruega se creó para los marineros noruegos del puerto y en su ubicación original fue bautizado Roald Dahl', fuente: 'wikivoyage:en:Cardiff' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-cardiff-castillo-bute-park',
    nombre: 'Del castillo de Cardiff al corazón de Bute Park',
    wiki: 'Bute Park',
    anclas: ['osm:w778981940@0.218', 'osm:w108367438@1', 'osm:w216870743@0.886'],
    desde: 'Castillo de Cardiff', hasta: 'Bute Park',
    desc: 'Entre el castillo de Cardiff y el interior de Bute Park: el río Taff, el puente Lady Bute y el arboreto del antiguo parque privado de la familia Bute.',
    tip: 'Bute Park, que se extiende desde el fondo del castillo hasta el borde de la ciudad, fue el parque privado de la familia Bute.',
    nombra: ['b:wd-Q1035742', 'b:wd-Q3399164'],
    hechos: [
      { dato: 'Bute Park es un arboreto y antiguo terreno privado de la familia Bute que se extiende desde la parte de atrás del castillo hasta el borde de la ciudad', fuente: 'wikivoyage:en:Cardiff' },
    ],
    refs: ['Wikivoyage'],
  },
];
