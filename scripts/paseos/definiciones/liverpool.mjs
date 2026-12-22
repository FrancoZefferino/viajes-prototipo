// Paseos a pie de Liverpool (v58.40). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-liverpool-pier-head-albert-dock',
    nombre: 'La costanera: de Pier Head al Albert Dock',
    wiki: 'Royal Albert Dock, Liverpool',
    anclas: ['osm:w4186633@0.302', 'osm:w24794725@0.17', 'osm:w25691560@0.461', 'osm:w85401205@0.207', 'osm:w85401205@0.754'],
    desde: 'Iglesia de St Nicholas', hasta: 'The Beatles Story',
    desc: 'Entre la iglesia de Our Lady y St Nicholas y The Beatles Story, por la orilla del Mersey: el Royal Liver Building, el Museo de Liverpool y los antiguos almacenes del Albert Dock.',
    tip: 'El Royal Liver Building, de 1911, es el ícono de la costanera; arriba se posan los Liver Birds, las aves mitológicas que son símbolo de la ciudad.',
    nombra: ['b:wd-Q5116963', 'osm:w24794725@0.17', 'b:wd-Q6940928', 'b:wd-Q2831123', 'b:wd-Q4306068'],
    hechos: [
      { dato: 'El Royal Liver Building es un rascacielos de 1911 que domina la costanera y es la casa de los legendarios Liver Birds', fuente: 'wikivoyage:en:Liverpool' },
      { dato: 'Los antiguos almacenes del Albert Dock hoy tienen tiendas, restaurantes, hoteles y galerías', fuente: 'wikivoyage:en:Liverpool' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-liverpool-hope-street-chinatown',
    nombre: 'Hope Street: de la Catedral Metropolitana a Chinatown',
    wiki: 'Liverpool Cathedral',
    anclas: ['osm:w11933676@1', 'osm:w32671688@0.919', 'osm:w4086265@0.556', 'osm:w190708544@0.652', 'osm:w906629001'],
    desde: 'Catedral Metropolitana', hasta: 'Arco de Chinatown',
    desc: 'Entre la Catedral Metropolitana y Chinatown, por Hope Street: la sala de conciertos de la Filarmónica, la enorme Catedral de Liverpool y el arco chino del barrio.',
    tip: 'A la Catedral Metropolitana le dicen Paddy\'s Wigwam; el Chinatown de Liverpool se presenta como el más antiguo de Europa.',
    nombra: ['b:wd-Q1470975', 'osm:w4086265@0.556', 'b:wd-Q1866506', 'osm:w906629001'],
    hechos: [
      { dato: 'A la Catedral Metropolitana (católica) la apodan Paddy\'s Wigwam', fuente: 'wikivoyage:en:Liverpool' },
      { dato: 'Liverpool tiene el Chinatown más antiguo de Europa', fuente: 'wikivoyage:en:Liverpool' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-liverpool-walker-ayuntamiento',
    nombre: 'St George\'s: de la Walker Art Gallery al ayuntamiento',
    wiki: 'Walker Art Gallery',
    anclas: ['osm:w5098632@0.826', 'osm:w218386504@1', 'osm:w1530498110@0'],
    desde: 'Walker Art Gallery', hasta: 'Ayuntamiento de Liverpool',
    desc: 'Entre la Walker Art Gallery y el ayuntamiento, por los edificios neoclásicos del barrio de St George: el World Museum, St George\'s Hall y las calles del centro financiero.',
    tip: 'St George\'s Hall, de estilo grecorromano, lo levantaron comerciantes adinerados para la gente de la ciudad; la Walker Art Gallery abrió en 1871.',
    nombra: ['b:wd-Q1536471', 'b:wd-Q980795', 'wd:Q1073341', 'b:wd-Q1855296'],
    hechos: [
      { dato: 'St George\'s Hall es un enorme edificio de estilo grecorromano construido por comerciantes adinerados para la gente de la ciudad', fuente: 'wikivoyage:en:Liverpool' },
      { dato: 'La Walker Art Gallery es un edificio neoclásico abierto en 1871', fuente: 'wikivoyage:en:Liverpool' },
    ],
    refs: ['Wikivoyage'],
  },
];
