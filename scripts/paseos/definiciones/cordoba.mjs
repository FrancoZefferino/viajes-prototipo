// Paseos a pie de Córdoba (v58.26). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-cordoba-calahorra-mezquita-juderia',
    nombre: 'Córdoba: del Puente Romano a la Mezquita y la judería',
    wiki: 'Mosque–Cathedral of Córdoba',
    anclas: ['b:wd-Q97625199', 'b:wd-Q2643179', 'b:wd-Q9064500'],
    desde: 'Torre de la Calahorra', hasta: 'Puerta de Almodóvar',
    desc: 'Del río a la Mezquita-Catedral y de ahí hacia el oeste por la judería: la Torre de la Calahorra, el Puente Romano, la Puerta del Puente, la Mezquita, la capilla de San Bartolomé, la sinagoga y la Puerta de Almodóvar.',
    tip: 'El Patio de los Naranjos de la Mezquita se puede recorrer como un parque público, sin pasar por la entrada al interior.',
    nombra: ['b:wd-Q97625199', 'b:wd-Q97625652', 'b:wd-Q1105932', 'b:wd-Q33200', 'b:wd-Q97623655', 'b:wd-Q2643179', 'b:wd-Q9064500'],
    hechos: [
      { dato: 'La Torre de la Calahorra fue la antigua puerta fortificada de la ciudad y hoy alberga el Museo Vivo de Al-Andalus', fuente: 'wikivoyage:en:Córdoba (city, Spain)' },
      { dato: 'El Puente Romano es un puente de estilo romano sobre el Guadalquivir que fue durante mucho tiempo el paso principal del río; su entrada está marcada por un arco triunfal y un monumento de una sola columna', fuente: 'wikivoyage:en:Córdoba (city, Spain)' },
      { dato: 'La Mezquita se construyó en el año 786 y se amplió varias veces bajo el dominio musulmán; tras la Reconquista de 1236 se la convirtió en iglesia y, cuatro siglos después, se levantó la catedral en el centro, pero casi toda la estructura de la mezquita original sigue muy bien conservada', fuente: 'wikivoyage:en:Córdoba (city, Spain)' },
      { dato: 'El Patio de los Naranjos de la Mezquita tiene naranjos plantados en hileras simétricas que repiten el bosque de columnas del interior', fuente: 'wikivoyage:en:Córdoba (city, Spain)' },
      { dato: 'La capilla de San Bartolomé es una capilla gótico-mudéjar del siglo XV, con azulejos y bóvedas, que mantiene la Universidad de Córdoba', fuente: 'wikivoyage:en:Córdoba (city, Spain)' },
      { dato: 'La sinagoga es una de las tres que quedan en España; se construyó en 1315 y es una sala pequeña y cuadrada, de techos altos, con yeserías mudéjares en las paredes', fuente: 'wikivoyage:en:Córdoba (city, Spain)' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-cordoba-tendillas-templo-romano-corredera',
    nombre: 'Córdoba: de la Calleja de las Flores a la Corredera',
    wiki: 'Roman temple of Córdoba',
    anclas: ['wd:Q950331', 'osm:w22938369', 'b:wd-Q97625649', 'osm:w90528566@0.603', 'b:wd-Q97624914'],
    desde: 'Calleja de las Flores', hasta: 'Plaza del Potro',
    desc: 'De la Calleja de las Flores, con vistas de la torre de la Mezquita, a la plaza de las Tendillas, el Templo Romano, la Plaza de la Corredera y la Plaza del Potro, donde están los museos de Julio Romero de Torres y de Bellas Artes.',
    tip: 'La Plaza de la Corredera tiene muchos bares, así que es un buen lugar para parar.',
    nombra: ['wd:Q950331', 'osm:w22938369', 'b:wd-Q97625649', 'b:wd-Q3906566', 'b:wd-Q97624914'],
    hechos: [
      { dato: 'La Calleja de las Flores es una calle estrecha llena de flores, con una plazuela pequeña al final y vistas de la torre de la Mezquita enmarcada por los edificios', fuente: 'wikivoyage:en:Córdoba (city, Spain)' },
      { dato: 'El Templo Romano son las ruinas de un templo del siglo I, de la época del emperador Domiciano; están muy deterioradas y sus columnas fueron reconstruidas', fuente: 'wikivoyage:en:Córdoba (city, Spain)' },
      { dato: 'El Templo Romano, el Puente Romano y unos fragmentos del Museo Arqueológico son lo único que queda del pasado romano de Córdoba', fuente: 'wikivoyage:en:Córdoba (city, Spain)' },
      { dato: 'La Plaza de la Corredera es la única plaza mayor cerrada de Andalucía', fuente: 'wikivoyage:en:Córdoba (city, Spain)' },
      { dato: 'La Plaza del Potro es una pequeña plaza antigua donde se alojó Don Quijote en una de sus aventuras; tiene una fuente con un pequeño caballo y un Triunfo de San Rafael', fuente: 'wikivoyage:en:Córdoba (city, Spain)' },
    ],
    refs: ['Wikivoyage'],
  },
];
