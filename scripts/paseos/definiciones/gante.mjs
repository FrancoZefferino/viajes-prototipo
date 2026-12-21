// Paseos a pie de Gante. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: MSK, SMAK y el Citadelpark (con anclas dentro del parque la traza da vueltas por senderos sin nombre y el rodeo alcanza 1,7-2,1
// veces la línea recta, por encima del máximo de 1,5; el paseo del Kouter cierra en la abadía, en el borde del parque); Gravensteen, Kraanlei y Sint-Jacobs
// solos: 0,71 km, menos del mínimo de 0,8 km (se alargó hasta el Groot Begijnhof y se cerró en la Vrijdagmarkt).
// Límite conocido del paseo 1: recorre el Graslei y vuelve por el Korenlei (orillas opuestas del Leie, unos 200 m por cada una); el control de retroceso no lo detecta (da 0 %). Ver LEEME 10.5.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-gante-san-bavon-graslei-gravensteen',
    nombre: 'Gante: de la catedral de San Bavón al Graslei y al Gravensteen',
    wiki: 'Graslei',
    anclas: ['osm:w936921582@0.5', 'osm:w781142751@0.5', 'osm:w105192347@0.5', 'osm:w169258549@0.5', 'osm:w357753252@0.5', 'osm:w179879865@0.5', 'osm:w143666230@0.85', 'osm:w143666230@0.1', 'osm:w727132727@0.5', 'osm:w47444152@0.5', 'osm:w121290169@0.5', 'osm:w25594262@0.5', 'osm:w234211222@0.5'],
    desde: 'Catedral de San Bavón', hasta: 'Gravensteen',
    desc: 'Entre la catedral de San Bavón, que guarda el retablo del Cordero Místico, y el Gravensteen, el castillo de los condes, el paseo pasa por el campanario, que fue símbolo de la autonomía de la ciudad, por el ayuntamiento, por el Graslei, el antiguo puerto medieval frente al río Leie, y por el Korenlei.',
    tip: 'El ayuntamiento combina dos estilos: su fachada sobre la Hoogpoort es gótica y la que da a la Botermarkt, renacentista.',
    nombra: ['b:wd-Q938154', 'b:wd-Q815443', 'b:wd-Q2084563', 'b:wd-Q2088410', 'b:wd-Q3481648', 'b:wd-Q1543972'],
    hechos: [
      { dato: 'La catedral de San Bavón guarda el retablo La adoración del Cordero Místico ("The Adoration of the Mystic Lamb")', fuente: 'wikivoyage:en:Ghent' },
      { dato: 'El campanario (Belfry) fue un símbolo de la autonomía de la ciudad ("The Belfry was a symbol of the city\'s autonomy")', fuente: 'wikivoyage:en:Ghent' },
      { dato: 'El ayuntamiento tiene una fachada gótica sobre la calle Hoogpoort y otra renacentista sobre la Botermarkt', fuente: 'wikivoyage:en:Ghent' },
      { dato: 'El Graslei es el antiguo puerto medieval, frente al río Leie ("The medieval harbour is a beautiful setting with many historic buildings", "fronting onto the river Leie"; la ficha se llama «Graslei»)', fuente: 'wikivoyage:en:Ghent' },
      { dato: 'El Gravensteen es también el castillo de los condes ("Het Gravensteen | alt=Castle of the Counts")', fuente: 'wikivoyage:en:Ghent' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-gante-veldstraat-kouter-san-pedro',
    nombre: 'Gante: de la Veldstraat a la abadía de San Pedro por el Kouter',
    wiki: 'Saint Peter\'s Abbey, Ghent',
    anclas: ['osm:w134425392@0.5', 'osm:w10757588@0.5', 'osm:w10757588@1', 'osm:w22930316@0.5', 'osm:w26433936@0.5', 'osm:w25594267@0.5', 'osm:w106609275@0.5', 'osm:w106609276@0.5', 'osm:w106609272@0.5', 'osm:w106609273@0.5', 'osm:w1165393382@0.5', 'osm:w374675996@0.25'],
    desde: 'Veldstraat', hasta: 'Sint-Pietersabdij',
    desc: 'Entre la Veldstraat y la Sint-Pietersabdij, un antiguo monasterio, el paseo pasa por la iglesia de San Nicolás, cuya torre es una de las tres de Gante, por la plaza del Kouter y por el Vooruit, centro de arte y sala de conciertos de la Sint-Pietersnieuwstraat.',
    tip: 'El Vooruit es un edificio art nouveau obra del arquitecto Ferdinand Dierkens.',
    nombra: ['b:wd-Q1841314', 'wd:Q2155746', 'wd:Q907677', 'b:wd-Q1170767'],
    hechos: [
      { dato: 'La torre de la iglesia de San Nicolás (Sint-Niklaaskerk) es una de las tres torres de Gante ("three towers of Ghent")', fuente: 'wikivoyage:en:Ghent' },
      { dato: 'El Vooruit, en la Sint-Pietersnieuwstraat, funciona hoy como centro de arte y sala de conciertos', fuente: 'wikivoyage:en:Ghent' },
      { dato: 'El Vooruit es una sala de conciertos art nouveau del arquitecto Ferdinand Dierkens', fuente: 'wikidata:Q907677' },
      { dato: 'El Kouter es una plaza de Gante', fuente: 'wikidata:Q2155746' },
      { dato: 'La Sint-Pietersabdij es un antiguo monasterio de Gante', fuente: 'wikidata:Q1170767' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
  {
    id: 'w-gante-begijnhof-gravensteen-vrijdagmarkt',
    nombre: 'Gante: del Groot Begijnhof al Gravensteen y la Vrijdagmarkt',
    wiki: 'Gravensteen',
    anclas: ['osm:w1359001535@0.088', 'osm:w25594263@0.5', 'osm:w25594262@0.5', 'osm:w234211222@0.5', 'osm:w148589579@0.15', 'osm:w148589579@0.6', 'osm:w148589579@1', 'osm:w141026991@0.5', 'osm:w141875689@0.5'],
    desde: 'Groot Begijnhof', hasta: 'Vrijdagmarkt',
    desc: 'Entre el Groot Begijnhof Sint-Elisabeth, un beguinaje, y la Vrijdagmarkt, una plaza de mercados callejeros desde el siglo XIII, el paseo pasa por el Gravensteen, el castillo de los condes, y por la Kraanlei, con la Huis van Alijn, un museo de objetos del pasado flamenco.',
    tip: 'Desde las murallas del torreón del Gravensteen se ven los tejados y las torres de Gante.',
    nombra: ['wd:Q2016251', 'b:wd-Q2762897', 'b:wd-Q1543972', 'b:wd-Q2358158'],
    hechos: [
      { dato: 'El Groot Begijnhof Sint-Elisabeth es un beguinaje (begijnhof)', fuente: 'wikidata:Q2016251' },
      { dato: 'La Vrijdagmarkt es el escenario de mercados callejeros y está en la ciudad desde el siglo XIII ("Vrijdagmarkt has been a fixture since the 13th century. It is the scene of a lively street markets on Friday")', fuente: 'wikivoyage:en:Ghent' },
      { dato: 'El Gravensteen es también el castillo de los condes ("Het Gravensteen | alt=Castle of the Counts")', fuente: 'wikivoyage:en:Ghent' },
      { dato: 'La Huis van Alijn (The House of Alijn) muestra objetos culturales del pasado flamenco ("displays cultural artifacts of Flemish recent and not so recent past")', fuente: 'wikivoyage:en:Ghent' },
      { dato: 'La Huis van Alijn es un museo de Gante', fuente: 'wikidata:Q2358158' },
      { dato: 'La Huis van Alijn tiene su dirección en la Kraanlei ("address=Kraanlei 65")', fuente: 'wikivoyage:en:Ghent' },
      { dato: 'Desde las murallas del torreón del Gravensteen ("ramparts of the high central building, the donjon") hay vistas de los tejados y las torres de Gante ("great views of Ghent\'s rooftops and towers")', fuente: 'wikivoyage:en:Ghent' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
