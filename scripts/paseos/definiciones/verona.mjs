// Paseos a pie de Verona (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-verona-arena-scaligere',
    nombre: 'De la Arena a las Arche Scaligere por la Piazza delle Erbe',
    wiki: 'Verona Arena',
    anclas: ['b:wd-Q641556', 'osm:w24162679@0.13', 'osm:w24162679@0.746', 'osm:n7120188585', 'b:wd-Q2717102', 'b:wd-Q1066627', 'b:wd-Q2253540'],
    desde: 'Arena', hasta: 'Arche Scaligere',
    desc: 'Del anfiteatro romano al corazón medieval de Verona: sale de la Arena, sigue por la Via Mazzini, pasa por la Casa di Giulietta, cruza la Piazza delle Erbe, con la torre dei Lamberti, y la Piazza dei Signori, y termina en las Arche Scaligere.',
    tip: 'En la Piazza delle Erbe mirá la torre Gardello, del siglo XIV, y la fuente: en tiempos romanos ahí estaba el foro.',
    nombra: ['b:wd-Q641556', 'osm:w24162679', 'osm:n7120188585', 'b:wd-Q2717102', 'b:wd-Q1819804', 'b:wd-Q3995415', 'b:wd-Q1066627', 'b:wd-Q2253540'],
    hechos: [
      { dato: 'La Arena es un anfiteatro romano del siglo I, el tercero más grande de la Antigüedad que se conserva; su muro exterior cayó en el terremoto de 1117, salvo un pequeño tramo llamado «el Ala»', fuente: 'wikivoyage:en:Verona' },
      { dato: 'La Via Mazzini, la calle de las grandes marcas, une la Piazza Bra con la Piazza delle Erbe', fuente: 'wikivoyage:en:Verona' },
      { dato: 'La Casa di Giulietta se presenta como el escenario del balcón de «Romeo y Julieta»; el balcón se agregó en 1936', fuente: 'wikivoyage:en:Verona' },
      { dato: 'La Piazza delle Erbe fue el foro en tiempos romanos; hoy tiene una fuente, la torre Gardello del siglo XIV y un mercado', fuente: 'wikivoyage:en:Verona' },
      { dato: 'La torre dei Lamberti, terminada en 1463, es la más alta de las torres de Verona', fuente: 'wikivoyage:en:Verona' },
      { dato: 'Las Arche Scaligere guardan las tumbas de Cangrande I della Scala y de Cansignorio, de la familia Scaliger, que dominó Verona en la Edad Media', fuente: 'wikivoyage:en:Verona' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-verona-ponte-pietra-giusti',
    nombre: 'Del Duomo al Giardino Giusti por el Ponte Pietra',
    wiki: 'Ponte Pietra (Verona)',
    anclas: ['b:wd-Q2713844', 'b:wd-Q18649465', 'b:wd-Q540546', 'b:wd-Q1477572', 'b:wd-Q3891638'],
    desde: 'Duomo', hasta: 'Giardino Giusti',
    desc: 'Del Duomo a la otra orilla del Adigio: sale de la catedral, cruza el Ponte Pietra, pasa por el Teatro Romano, al pie de la colina, y llega al palacio y al jardín Giusti.',
    tip: 'En el Giardino Giusti fijate en las máscaras que parecen escupir fuego, talladas en la ladera.',
    nombra: ['b:wd-Q2713844', 'b:wd-Q540546', 'b:wd-Q1477572', 'b:wd-Q3891638'],
    hechos: [
      { dato: 'La catedral se levantó para reemplazar una iglesia del siglo VIII que destruyó el terremoto de 1117 y se consagró en 1187; su fachada románica de mármol es obra del arquitecto veronés Nicolò', fuente: 'wikivoyage:en:Verona' },
      { dato: 'Al otro lado del río, pasado el Ponte Pietra, se encuentran el Castel San Pietro, los jardines Giusti y el Teatro Romano', fuente: 'wikivoyage:en:Verona' },
      { dato: 'El museo arqueológico funciona junto al Teatro Romano, sobre la colina de la otra orilla', fuente: 'wikivoyage:en:Verona' },
      { dato: 'El Giardino Giusti es uno de los jardines renacentistas y manieristas más importantes de Italia, con grutas y máscaras que escupen fuego talladas en la ladera', fuente: 'wikivoyage:en:Verona' },
    ],
    refs: ['Wikivoyage'],
  },
];
