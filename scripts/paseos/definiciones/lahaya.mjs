// Paseos a pie de La Haya. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: Lange Voorhout con Escher in het Paleis y la Nieuwe Kerk (el ancla del Museum Bredius deja un ramal de ida y vuelta);
// Panorama Mesdag y Vredespaleis hasta el Kunstmuseum (el museo queda muy lejos del palacio y el servicio da vueltas por senderos del parque, con rodeo y senderos sin nombre);
// el muelle de Scheveningen y Beelden aan Zee como anclas (son ramales de ida y vuelta: Beelden aan Zee se nombra sin anclarlo y el muelle no se nombra).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-lahaya-plein-noordeinde-zeestraat',
    nombre: 'La Haya: del Plein al Vredespaleis por Noordeinde y Zeestraat',
    wiki: 'Binnenhof',
    anclas: ['osm:w37746636@0.57', 'osm:w37746636@0.423', 'osm:w85866170@0.5', 'b:wd-Q1520230', 'osm:w1256660189@0.5', 'osm:w7477054@0.436', 'osm:w837553901@0.435'],
    desde: 'Plein', hasta: 'Vredespaleis',
    desc: 'Entre el Plein, donde está el Mauritshuis, un palacio del siglo XVII con una pinacoteca, y el Vredespaleis, sede de la Corte Internacional de Justicia, el paseo pasa por el Binnenhof, un castillo del siglo XIII, la Gevangenpoort, una puerta medieval convertida en prisión, el Paleis Noordeinde y el Panorama Mesdag, una pintura cilíndrica del siglo XIX.',
    tip: 'Desde la calle Noordeinde se ve la fachada del siglo XVII del Paleis Noordeinde, y la calle reúne además muchas galerías de arte.',
    nombra: ['b:wd-Q221092', 'wd:Q2491557', 'osm:r13094316', 'b:wd-Q1520230', 'b:wd-Q1889721', 'osm:w1256660189', 'b:wd-Q1738414', 'wd:Q834448'],
    hechos: [
      { dato: 'El Mauritshuis, en el Plein, ocupa un palacio del siglo XVII junto al Hofvijver y es la pinacoteca real, con obras de Vermeer y Rembrandt', fuente: 'wikivoyage:en:The Hague' },
      { dato: 'El Binnenhof es un castillo levantado en el siglo XIII, residencia del conde de Holanda', fuente: 'wikivoyage:en:The Hague' },
      { dato: 'La Gevangenpoort se construyó en 1370 como puerta de entrada al Binnenhof y se convirtió en prisión en 1420', fuente: 'wikivoyage:en:The Hague' },
      { dato: 'La fachada del siglo XVII del Paleis Noordeinde se ve desde la calle Noordeinde, que tiene muchas galerías de arte', fuente: 'wikivoyage:en:The Hague' },
      { dato: 'El Panorama Mesdag es una pintura cilíndrica de 1881 que muestra el mar, las dunas y el pueblo de Scheveningen', fuente: 'wikivoyage:en:The Hague' },
      { dato: 'El Vredespaleis se construyó en 1913 para la Corte Permanente de Arbitraje y hoy alberga también la Corte Internacional de Justicia', fuente: 'wikivoyage:en:The Hague' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-lahaya-scheveningen-boulevard',
    nombre: 'La Haya: del Pierplein al faro de Scheveningen por el Strandweg',
    wiki: 'Kurhaus of Scheveningen',
    anclas: ['osm:w766506595', 'osm:w130177375@0.5', 'osm:n8247126993', 'b:wd-Q2743993'],
    desde: 'Pierplein', hasta: 'Vuurtoren van Scheveningen',
    desc: 'Entre el Pierplein y la Vuurtoren van Scheveningen, el paseo pasa por el hotel Kurhaus, el Middenboulevard, la escultura De kikkerprins, el museo Beelden aan Zee, la estatua de la mujer del pescador de Scheveningen y el obelisco Gedenknaald.',
    tip: 'En los días de calor mucha gente va en coche a la playa de Scheveningen y se forman grandes atascos: conviene ir en transporte público.',
    nombra: ['osm:w766506595', 'wd:Q1535365', 'osm:w130177375', 'osm:n8247496307', 'b:wd-Q477275', 'osm:n8247126993', 'osm:w886911640', 'b:wd-Q2743993'],
    hechos: [
      { dato: 'El Kurhaus es un hotel de Scheveningen', fuente: 'wikidata:Q1535365' },
      { dato: 'Beelden aan Zee es un museo de arte', fuente: 'wikidata:Q477275' },
      { dato: 'De kikkerprins es una escultura', fuente: 'osm:n8247496307' },
      { dato: 'La mujer del pescador de Scheveningen es una estatua conmemorativa', fuente: 'osm:n8247126993' },
      { dato: 'La Gedenknaald es un obelisco conmemorativo', fuente: 'osm:w886911640' },
      { dato: 'En los días calurosos de verano cientos de miles de personas intentan llegar en coche a la playa de Scheveningen y se forman grandes atascos; la fuente aconseja usar el transporte público ("consider taking public transportation")', fuente: 'wikivoyage:en:The Hague' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
