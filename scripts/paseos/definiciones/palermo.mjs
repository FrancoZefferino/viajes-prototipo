// Paseos a pie de Palermo (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-palermo-via-vittorio-emanuele',
    nombre: 'De la Porta Nuova a la Porta Felice por la Via Vittorio Emanuele',
    wiki: 'Palermo Cathedral',
    anclas: ['b:wd-Q657847', 'b:wd-Q1478407', 'b:wd-Q1665695', 'b:wd-Q1574291'],
    desde: 'Porta Nuova', hasta: 'Porta Felice',
    desc: 'Por la gran calle que cruza el casco antiguo de Palermo de punta a punta: sale de la Porta Nuova, a un paso del Palazzo dei Normanni, sigue por la Via Vittorio Emanuele junto a la catedral, cruza los Quattro Canti y termina en la Porta Felice.',
    tip: 'Dentro de la catedral buscá el sarcófago de Federico II: es de pórfido teñido de púrpura imperial.',
    nombra: ['b:wd-Q1473825', 'b:wd-Q657847', 'osm:w82605003@0.897', 'b:wd-Q1478407', 'b:wd-Q1665695', 'b:wd-Q1574291'],
    hechos: [
      { dato: 'El Palazzo dei Normanni es la residencia real más antigua de Europa: fue casa de los gobernantes del Reino de Sicilia y sede imperial de Federico II, y hoy es la sede del Parlamento siciliano', fuente: 'wikivoyage:en:Palermo' },
      { dato: 'La catedral, de color miel y con influencia catalana, guarda la tumba de Federico II, muerto en 1250, en un sarcófago de pórfido teñido de púrpura imperial', fuente: 'wikivoyage:en:Palermo' },
      { dato: 'Los Quattro Canti son el cruce simbólico del centro antiguo, cerca de La Martorana, una iglesia pequeña con mosaicos bizantinos', fuente: 'wikivoyage:en:Palermo' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-palermo-maqueda-martorana',
    nombre: 'De la Via Maqueda a La Martorana por los Quattro Canti',
    wiki: 'Quattro Canti',
    anclas: ['osm:w86624211@0.044', 'osm:w1112272544@0.948', 'b:wd-Q1665695', 'b:wd-Q972315', 'b:wd-Q1705215'],
    desde: 'Teatro Massimo', hasta: 'Piazza Bellini',
    desc: 'Por el eje peatonal del centro histórico: sale del Teatro Massimo, sigue por la Via Maqueda hasta los Quattro Canti, pasa por la Piazza Pretoria y su fuente y termina en la Piazza Bellini, junto a La Martorana y San Cataldo.',
    tip: 'La Fontana Pretoria tiene dieciséis estatuas desnudas que escandalizaron tanto en su momento que la plaza se ganó un apodo.',
    nombra: ['b:wd-Q261439', 'osm:w1112272544@0.948', 'b:wd-Q1665695', 'b:wd-Q972315', 'b:wd-Q1435817', 'b:wd-Q1705215', 'b:wd-Q1644597', 'b:wd-Q2066497'],
    hechos: [
      { dato: 'Los Quattro Canti son el cruce simbólico del centro antiguo, cerca de La Martorana, una iglesia pequeña con mosaicos bizantinos', fuente: 'wikivoyage:en:Palermo' },
      { dato: 'En 1573 el Senado de Palermo compró la fuente de la Piazza Pretoria, que estaba pensada para un palacio de Florencia; tiene dieciséis estatuas desnudas y en 1860 la tomaron como símbolo de municipios corruptos, así que la plaza recibió el apodo de «plaza de la vergüenza»', fuente: 'wikivoyage:en:Palermo' },
      { dato: 'El Palazzo Pretorio, o Palazzo delle Aquile, es la sede del alcalde y de la municipalidad; su construcción empezó en 1463', fuente: 'wikivoyage:en:Palermo' },
    ],
    refs: ['Wikivoyage'],
  },
];
