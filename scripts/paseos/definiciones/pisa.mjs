// Paseos a pie de Pisa (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-pisa-miracoli-spina',
    nombre: 'De la Piazza dei Miracoli a Santa Maria della Spina',
    wiki: 'Piazza dei Miracoli',
    anclas: ['b:wd-Q1031614', 'osm:w542718366@0.946', 'osm:w323469908@0.09', 'osm:w308722473@0.491', 'osm:w363180002@0.128', 'osm:w672948652', 'b:wd-Q1426967'],
    desde: 'Camposanto', hasta: 'Santa Maria della Spina',
    desc: 'Del conjunto de la Piazza dei Miracoli, con el Camposanto, el Duomo, el baptisterio y la Torre inclinada, por la Via Santa Maria hasta la orilla del Arno y la pequeña iglesia gótica de Santa Maria della Spina.',
    tip: 'Santa Maria della Spina es tan chica que en 1800 la movieron piedra por piedra, de la orilla del Arno a un sitio más alto, para protegerla de las crecidas.',
    nombra: ['b:wd-Q1031614', 'b:wd-Q1754247', 'b:wd-Q1278477', 'b:wd-Q39054', 'osm:w323469908', 'b:wd-Q1426967'],
    hechos: [
      { dato: 'La Torre se pensó como campanario de la catedral: empezó a construirse en 1173 y se inclinó poco después porque el suelo cedió bajo su base', fuente: 'wikivoyage:en:Pisa' },
      { dato: 'El Duomo es románico, con dos naves a cada lado, un gran mosaico en el ábside en parte de Cimabue y un púlpito de Giovanni Pisano', fuente: 'wikivoyage:en:Pisa' },
      { dato: 'El baptisterio es una gran cúpula románica redonda; tiene un púlpito de Nicola Pisano, el padre de Giovanni, y una pila octogonal', fuente: 'wikivoyage:en:Pisa' },
      { dato: 'El Camposanto Monumentale guarda sarcófagos romanos antiguos, frescos medievales del Maestro del Triunfo de la Muerte y una estatua del siglo XIX de Leonardo Fibonacci, nacido en la ciudad', fuente: 'wikivoyage:en:Pisa' },
      { dato: 'Santa Maria della Spina es una iglesia gótica muy pequeña, de 1230, hecha para guardar una espina de la corona de Jesús; en 1800 la trasladaron piedra por piedra desde la orilla del Arno a un lugar más alto para protegerla de las inundaciones', fuente: 'wikivoyage:en:Pisa' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-pisa-lungarno-cavalieri',
    nombre: 'Del Arno a la Piazza dei Cavalieri por Borgo Stretto',
    wiki: 'Piazza dei Cavalieri, Pisa',
    anclas: ['b:wd-Q1426967', 'osm:w152406770', 'osm:w777657434', 'osm:w23294290', 'b:wd-Q1784719'],
    desde: 'Santa Maria della Spina', hasta: 'Piazza dei Cavalieri',
    desc: 'Del Lungarno Gambacorti al corazón de la ciudad: cruza el Ponte di Mezzo, sigue por la calle peatonal de Borgo Stretto y termina en la Piazza dei Cavalieri, la plaza donde estuvo el poder medieval de Pisa.',
    tip: 'En la Piazza dei Cavalieri, la iglesia de Santo Stefano la diseñó Vasari en el siglo XVI para la orden de caballería fundada en 1561 para combatir la piratería.',
    nombra: ['b:wd-Q1426967', 'osm:w152406770', 'b:wd-Q3890175', 'osm:w777657434', 'osm:w23294290', 'b:wd-Q1784719', 'b:wd-Q2265910', 'b:wd-Q3674338', 'b:wd-Q753046'],
    hechos: [
      { dato: 'El Ponte di Mezzo une la Piazza Garibaldi y la Piazza XX Settembre, que se consideran el centro de la ciudad', fuente: 'wikivoyage:en:Pisa' },
      { dato: 'Borgo Stretto es una calle antigua llena de comercios que, junto con el Corso Italia, forma la zona peatonal que se considera el centro de Pisa; solo la interrumpe el puente', fuente: 'wikivoyage:en:Pisa' },
      { dato: 'En la Piazza XX Settembre están las Logge dei Banchi, hechas en 1600 para el mercado textil, y el ayuntamiento', fuente: 'wikivoyage:en:Pisa' },
      { dato: 'La Piazza dei Cavalieri tiene edificios que albergaron el poder político de la ciudad en la Edad Media y el Renacimiento; hoy casi todos son de la Universidad de Pisa o de la Scuola Normale Superiore', fuente: 'wikivoyage:en:Pisa' },
      { dato: 'El Palazzo della Carovana es el edificio principal de la Scuola Normale Superiore y tiene una fachada muy trabajada de Giorgio Vasari', fuente: 'wikivoyage:en:Pisa' },
      { dato: 'Santo Stefano la diseñó Vasari en el siglo XVI para la Orden de los Caballeros de Santo Stefano, fundada en 1561 para combatir la piratería', fuente: 'wikivoyage:en:Pisa' },
      { dato: 'El Palazzo dell\'Orologio, del siglo XIV, reemplazó a la Torre della Fame, donde dejaron morir de hambre al conde Ugolino y a sus hijos, como cuenta Dante en la Divina Comedia', fuente: 'wikivoyage:en:Pisa' },
    ],
    refs: ['Wikivoyage'],
  },
];
