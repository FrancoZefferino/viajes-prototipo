// Paseos a pie de Catania (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-catania-duomo-via-etnea',
    nombre: 'De la Piazza del Duomo a la Villa Bellini por la Via Etnea',
    wiki: 'Piazza del Duomo, Catania',
    anclas: ['osm:w904591632', 'osm:w409581319@0.045', 'osm:w176635048@0.41', 'osm:w31671219@0.291', 'osm:w1588844374'],
    desde: 'Piazza del Duomo', hasta: 'Villa Bellini',
    desc: 'La avenida principal de Catania: sale de la Piazza del Duomo, con la Fontana dell\'Elefante, y sigue por la Via Etnea, la calle de los comercios, pasando por los Quattro Canti hasta el parque Villa Bellini.',
    tip: 'La Via Etnea es la avenida de los paseos: los vecinos salen a caminar despacio, como en Las Ramblas de Barcelona.',
    nombra: ['osm:w904591632', 'b:wd-Q1082066', 'b:wd-Q1499188', 'osm:w176635048', 'b:wd-Q610983', 'b:wd-Q3763848'],
    hechos: [
      { dato: 'La Piazza del Duomo es una plaza barroca y animada; en ella está la Fontana dell\'Elefante, "U Liotru", símbolo de la ciudad, y tres edificios que son Patrimonio de la Humanidad', fuente: 'wikivoyage:en:Catania' },
      { dato: 'La Via Etnea arranca de la plaza y es la avenida principal de compras; la comparan con Las Ramblas de Barcelona porque los vecinos salen a pasear sin apuro', fuente: 'wikivoyage:en:Catania' },
      { dato: 'Los Quattro Canti son una plaza en el cruce de la Via Etnea con la Via di Sangiuliano; recuerda a otras plazas octogonales de Italia, como los Quattro Canti de Palermo', fuente: 'wikivoyage:en:Catania' },
      { dato: 'La Villa Bellini es un parque del siglo XIX; su parte más antigua, el Laberinto Biscari, es del siglo XVIII', fuente: 'wikivoyage:en:Catania' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-catania-crociferi-castello-ursino',
    nombre: 'De los Benedictinos al Castello Ursino por Via Crociferi',
    wiki: 'Castello Ursino',
    anclas: ['b:wd-Q488863', 'osm:w112785993', 'osm:w23591171', 'b:wd-Q600690', 'b:wd-Q1048850'],
    desde: 'Monasterio de los Benedictinos', hasta: 'Castello Ursino',
    desc: 'Del enorme monasterio benedictino a la Via Crociferi, la calle de las iglesias, y de ahí al Teatro Romano y al Castello Ursino, el castillo medieval de la ciudad.',
    tip: 'En la Via Crociferi se juntan cuatro iglesias, tres monasterios y un colegio en un tramo muy corto: conviene caminarla despacio y mirando hacia arriba.',
    nombra: ['b:wd-Q488863', 'osm:w112785993', 'b:wd-Q600690', 'b:wd-Q1048850'],
    hechos: [
      { dato: 'El monasterio benedictino de San Nicolò l\'Arena es el más antiguo de Sicilia y uno de los más grandes de Europa; hoy aloja la Facultad de Letras de la universidad', fuente: 'wikivoyage:en:Catania' },
      { dato: 'La iglesia de San Nicolò l\'Arena quedó sin terminar; la pensaron como la más grande de Sicilia', fuente: 'wikivoyage:en:Catania' },
      { dato: 'La Via Crociferi es un centro de arquitectura religiosa: en un tramo muy corto hay cuatro iglesias, tres monasterios y un colegio', fuente: 'wikivoyage:en:Catania' },
      { dato: 'El Teatro Romano es del siglo I, levantado sobre las ruinas del teatro griego, y tenía lugar para unos 7000 espectadores; el Odeón, más chico, se hizo al lado en el siglo II', fuente: 'wikivoyage:en:Catania' },
      { dato: 'El Castello Ursino se construyó en el siglo XIII como castillo real del Reino de Sicilia y después fue sede del Parlamento siciliano; hoy aloja el Museo Civico', fuente: 'wikivoyage:en:Catania' },
    ],
    refs: ['Wikivoyage'],
  },
];
