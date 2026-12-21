// Paseos a pie de Amberes. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: Museo Plantin-Moretus con Sint-Andries (Hoogstraat, Vrijdagmarkt, Steenhouwersvest, Nationalestraat): 0,77 km, menos
// del mínimo de 0,8 km, y no hay otro tramo con nombre que lo alargue sin repetir la Grote Markt (se reemplazó por el paseo de los museos del sur);
// Zuiderpershuis: figura en Wikivoyage pero no hay ningún dato bajado (Wikidata ni OpenStreetMap) para anclarlo ni nombrarlo.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-amberes-steen-catedral-meir-rubenshuis',
    nombre: 'Amberes: del Steen a la catedral y al Rubenshuis por la Meir',
    wiki: 'Cathedral of Our Lady (Antwerp)',
    anclas: ['osm:w1149389915@0.5', 'osm:w18954370@0.5', 'osm:w19078058@0.5', 'osm:w535539374@0.5', 'osm:w76441130@0.5', 'osm:w4354150@0.5', 'osm:w4354150@1', 'osm:w59547302@0.7'],
    desde: 'Steen', hasta: 'Rubenshuis',
    desc: 'Entre el Steen, un pequeño castillo medieval a orillas del Escalda, y el Rubenshuis, la casa del pintor Rubens, el paseo pasa por la Grote Markt, el ayuntamiento y la fuente del Brabo, por la catedral gótica y por la Meir, la principal zona comercial.',
    tip: 'En la catedral está El descendimiento de la cruz, un tríptico de Rubens.',
    nombra: ['b:wd-Q1014126', 'b:wd-Q947295', 'b:wd-Q2005868', 'b:wd-Q3911365', 'b:wd-Q5901', 'wd:Q2667782', 'wd:Q12852', 'b:wd-Q775644'],
    hechos: [
      { dato: 'El Steen es un castillo medieval pequeño a orillas del río Schelde', fuente: 'wikivoyage:en:Antwerp' },
      { dato: 'La Rubenshuis es la casa del pintor Peter Paul Rubens', fuente: 'wikivoyage:en:Antwerp' },
      { dato: 'La catedral de Nuestra Señora (Cathedral of Our Lady) es una de las catedrales góticas más grandes del norte de Europa ("largest Gothic cathedrals in Northern Europe")', fuente: 'wikivoyage:en:Antwerp' },
      { dato: 'La Meir es la principal zona comercial de Amberes ("The main shopping area is the Meir")', fuente: 'wikivoyage:en:Antwerp' },
      { dato: 'El descendimiento de la cruz es un tríptico de Peter Paul Rubens que está en la catedral de Nuestra Señora de Amberes', fuente: 'wikidata:Q2667782' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
  {
    id: 'w-amberes-san-pablo-mas-red-star-line',
    nombre: 'Amberes: de San Pablo al MAS y al Red Star Line',
    wiki: 'Museum aan de Stroom',
    anclas: ['osm:w20566960@0.5', 'osm:w217848956@0.1', 'osm:w20564849@0.5', 'osm:w20564787@0.5', 'osm:w810813164@0.5', 'osm:w23076055@0.5', 'osm:w20563343@0.5', 'osm:w32568208@0.5', 'osm:w266418892@0.5', 'osm:w596948909@0.5', 'osm:w25787935@0.9', 'osm:w25787927@0.85'],
    desde: 'Iglesia de San Pablo', hasta: 'Red Star Line',
    desc: 'Entre la iglesia de San Pablo, que formó parte de un convento de monjas, y el Red Star Line Museum, dedicado a la naviera que unía Amberes con Nueva York, el paseo pasa por la Falconplein, por el MAS, un gran museo sobre Amberes y el mundo, y por el puente Nassaubrug.',
    tip: 'La azotea del MAS es un mirador con una vista muy amplia sobre Amberes.',
    nombra: ['b:wd-Q2272511', 'osm:w20593024', 'b:wd-Q1646305', 'osm:w1023691224', 'b:wd-osmw1093070549'],
    hechos: [
      { dato: 'La iglesia de San Pablo (Saint Paul\'s Church) formó parte de un convento de monjas ("formerly part of a nunnery")', fuente: 'wikivoyage:en:Antwerp' },
      { dato: 'El MAS es un gran museo sobre Amberes y el mundo ("Large museum that tells about Antwerp in the world")', fuente: 'wikivoyage:en:Antwerp' },
      { dato: 'El Red Star Line Museum muestra la historia de la Red Star Line, una naviera belga que conectaba Amberes con Nueva York', fuente: 'wikivoyage:en:Antwerp' },
      { dato: 'La Nassaubrug es un puente', fuente: 'osm:w1023691224' },
      { dato: 'La azotea del MAS tiene una plataforma panorámica con una vista muy amplia de Amberes ("a very wide view across Antwerp on the rooftop")', fuente: 'wikivoyage:en:Antwerp' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-amberes-mhka-fotomuseum-bellas-artes',
    nombre: 'Amberes: del M HKA al Fotomuseum y al Museo de Bellas Artes',
    wiki: 'Royal Museum of Fine Arts Antwerp',
    anclas: ['osm:w23040460@0.1', 'osm:w23220971@0.95', 'osm:w23040468@1', 'osm:w23221435@0.95'],
    desde: 'M HKA', hasta: 'Museo de Bellas Artes',
    desc: 'Entre el M HKA, el museo de arte contemporáneo, y el Museo Real de Bellas Artes, con la mayor colección de James Ensor del mundo, el paseo pasa por el Fotomuseum, un museo de fotografía, y por la Waterpoort, una puerta de Amberes.',
    tip: 'El Museo Real de Bellas Artes reúne pintura del siglo XV al XX, con maestros como Rubens, Brueghel, Van Eyck, Van Dyck y Jordaens.',
    nombra: ['b:wd-Q1573755', 'b:wd-Q2635059', 'b:wd-Q2521470', 'b:wd-Q1471477'],
    hechos: [
      { dato: 'El M HKA es un museo de arte contemporáneo ("Museum of contemporary art")', fuente: 'wikivoyage:en:Antwerp' },
      { dato: 'El Museo Real de Bellas Artes tiene la mayor colección de James Ensor del mundo', fuente: 'wikivoyage:en:Antwerp' },
      { dato: 'El Fotomuseum de Amberes es un museo de fotografía', fuente: 'wikidata:Q2635059' },
      { dato: 'La Waterpoort es una puerta de Amberes', fuente: 'wikidata:Q2521470' },
      { dato: 'El Museo Real de Bellas Artes tiene una colección de pintura del siglo XV al XX, con maestros como Rubens, Brueghel, Van Eyck, Van Dyck y Jordaens', fuente: 'wikivoyage:en:Antwerp' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
