// Paseos a pie de Nápoles (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-napoles-spaccanapoli',
    nombre: 'Spaccanapoli: de la Piazza del Gesù Nuovo a San Lorenzo Maggiore',
    wiki: 'Gesù Nuovo',
    anclas: ['b:wd-Q1611116', 'b:wd-Q384957', 'osm:w267313157', 'osm:w270656262@0.93', 'osm:w270656264@0.929', 'osm:w270104574@0.914'],
    desde: 'Piazza del Gesù Nuovo', hasta: 'San Lorenzo Maggiore',
    desc: 'Por Spaccanapoli, la calle del casco antiguo llena de vendedores y tiendas curiosas: sale de la plaza del Gesù Nuovo, sigue por la Via Benedetto Croce cerca de Santa Chiara y de la plaza de Santo Domingo Mayor, continúa por la Via San Biagio dei Librai y sube por la Via San Gregorio Armeno hasta San Lorenzo Maggiore.',
    tip: 'La Cappella Sansevero, junto a la plaza de Santo Domingo Mayor, es chica y suele haber cola: conviene tenerla en cuenta al pasar.',
    nombra: ['b:wd-Q1611116', 'b:wd-Q810104', 'b:wd-Q384957', 'b:wd-Q897603', 'b:wd-Q897839', 'osm:w27179695', 'osm:w269652163', 'osm:w270656264', 'b:wd-Q1255785', 'b:wd-Q1084608'],
    hechos: [
      { dato: 'Spaccanapoli, en el centro histórico, está llena de vendedores ambulantes y de tiendas curiosas', fuente: 'wikivoyage:en:Naples' },
      { dato: 'Santa Chiara es un conjunto religioso con iglesia, monasterio, tumbas y un museo arqueológico; lo hicieron levantar entre 1313 y 1340 la reina Sancha de Mallorca y su marido, el rey Roberto de Nápoles', fuente: 'wikivoyage:en:Naples' },
      { dato: 'Santo Domingo Mayor es una iglesia gótica de 1283; su convento fue la primera sede de la Universidad de Nápoles, donde volvió a enseñar teología Tomás de Aquino y vivió el filósofo Giordano Bruno', fuente: 'wikivoyage:en:Naples' },
      { dato: 'La Cappella Sansevero guarda el Cristo velado de Giuseppe Sanmartino y es tan pequeña que la cola puede ser más larga que en otras atracciones de la ciudad', fuente: 'wikivoyage:en:Naples' },
      { dato: 'San Gregorio Armeno se terminó en 1640, es uno de los conjuntos barrocos más importantes de Nápoles y tiene 52 frescos de Luca Giordano', fuente: 'wikivoyage:en:Naples' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-napoles-tribunali-duomo',
    nombre: 'De la Piazza Dante a la catedral por la Via dei Tribunali',
    wiki: 'Naples Cathedral',
    anclas: ['b:wd-Q926401', 'osm:w269921139@0.887', 'b:wd-Q1235318', 'osm:w270104574@0.588', 'osm:w270146349@0.011', 'osm:w280025427@0.398'],
    desde: 'Piazza Dante', hasta: 'Catedral de Nápoles',
    desc: 'Por el trazado más antiguo del centro histórico: sale de la Piazza Dante, cruza la Port’Alba y la Piazza Bellini y sigue por la Via dei Tribunali, junto a San Paolo Maggiore y los Girolamini, hasta la Via Duomo y la catedral.',
    tip: 'La Via Port’Alba, a la salida de la Piazza Dante, es la calle de las librerías: buen lugar para mirar vidrieras antes de meterse en la Via dei Tribunali.',
    nombra: ['b:wd-Q926401', 'b:wd-Q1239540', 'osm:w269921139', 'b:wd-Q1235318', 'osm:w270146349', 'b:wd-Q693174', 'b:wd-Q289414', 'osm:w280025427', 'b:wd-Q256486'],
    hechos: [
      { dato: 'La Via Port’Alba, cerca de la Piazza Dante, es una calle chica con muchas librerías', fuente: 'wikivoyage:en:Naples' },
      { dato: 'Los bares y cafés de la Piazza Bellini forman una de las zonas de salida nocturna más modernas de la ciudad', fuente: 'wikivoyage:en:Naples' },
      { dato: 'El conjunto de los Girolamini reúne una galería de pinturas, un claustro, una biblioteca con miles de manuscritos antiguos y una iglesia barroca', fuente: 'wikivoyage:en:Naples' },
      { dato: 'La catedral está levantada sobre los cimientos de dos basílicas paleocristianas, cuyas huellas se ven todavía, y es famosa por el Milagro de la Sangre de San Genaro, que se repite dos veces por año', fuente: 'wikivoyage:en:Naples' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-napoles-toledo-castel-ovo',
    nombre: 'De la Via Toledo al Castel dell’Ovo por la Piazza del Plebiscito',
    wiki: 'Castel dell\'Ovo',
    anclas: ['b:wd-Q926401', 'osm:w554073056@0.739', 'b:wd-Q1007726', 'b:wd-Q628491', 'b:wd-Q426339', 'osm:w108228223@0.373', 'osm:w338157981@0.75'],
    desde: 'Piazza Dante', hasta: 'Castel dell’Ovo',
    desc: 'De la ciudad antigua al mar por la gran calle comercial: sale de la Piazza Dante, baja por la Via Toledo hasta la Galleria Umberto I, pasa por el Teatro San Carlo y la Piazza del Plebiscito y baja por la Via Cesario Console hasta el Castel dell’Ovo, sobre el mar.',
    tip: 'La Via Cesario Console es un balcón sobre el puerto y el golfo: desde ahí se ven el Palacio Real, el Vesubio y la península de Sorrento.',
    nombra: ['b:wd-Q926401', 'osm:w183292041', 'b:wd-Q1007726', 'b:wd-Q628491', 'b:wd-Q1047594', 'b:wd-Q426339', 'osm:w108228223', 'b:wd-Q645041'],
    hechos: [
      { dato: 'La Via Toledo y la Via Chiaia son las dos grandes calles de compras cerca del centro de Nápoles', fuente: 'wikivoyage:en:Naples' },
      { dato: 'La Galleria Umberto I es una galería comercial pública frente a la ópera de San Carlo; la diseñó Emanuele Rocco con elementos modernos que recuerdan a la Galleria Vittorio Emanuele II de Milán', fuente: 'wikivoyage:en:Naples' },
      { dato: 'El Teatro San Carlo, fundado en 1737, es el teatro de ópera en actividad más antiguo de Europa', fuente: 'wikivoyage:en:Naples' },
      { dato: 'El Palacio Real fue una de las cuatro residencias de los reyes borbones de Nápoles durante el Reino de las Dos Sicilias', fuente: 'wikivoyage:es:Nápoles' },
      { dato: 'Entre la Piazza del Plebiscito y el Castel dell’Ovo, la Via Cesario Console es un balcón con vista al Palacio Real, los cruceros, el Vesubio y la península de Sorrento', fuente: 'wikivoyage:en:Naples' },
      { dato: 'El Castel dell’Ovo es el castillo más antiguo de la ciudad, en la antigua isla de Megaride; su nombre viene de la leyenda de que Virgilio puso un huevo mágico en los cimientos', fuente: 'wikivoyage:en:Naples' },
    ],
    refs: ['Wikivoyage'],
  },
];
