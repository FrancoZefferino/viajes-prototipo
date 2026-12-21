// Paseos a pie de Bolonia (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-bolonia-archiginnasio-santo-stefano',
    nombre: 'Del Archiginnasio a Santo Stefano por la Piazza Maggiore',
    wiki: 'Piazza Maggiore',
    anclas: ['b:wd-Q1476981', 'b:wd-Q634917', 'b:wd-Q994471', 'b:wd-Q604770', 'osm:w619534527@0.408', 'b:wd-Q5875446', 'b:wd-Q810107'],
    desde: 'Archiginnasio', hasta: 'Basilica di Santo Stefano',
    desc: 'Del corazón universitario de Bolonia a sus siete iglesias: sale del Archiginnasio, cruza la Piazza Maggiore, pasa por la fuente de Neptuno y el Palazzo Re Enzo, sigue por la Via Rizzoli hasta las Due Torri y llega a la Piazza Santo Stefano, con la basílica.',
    tip: 'En la Piazza Maggiore mirá la fachada inconclusa de San Petronio: la basílica iba a ser la iglesia más grande del mundo.',
    nombra: ['b:wd-Q1476981', 'b:wd-Q634917', 'b:wd-Q810103', 'b:wd-Q994471', 'b:wd-Q604770', 'osm:w619534527', 'b:wd-Q16902146', 'b:wd-Q2091949', 'b:wd-Q810107'],
    hechos: [
      { dato: 'El Archiginnasio fue la sede principal de la Universidad de Bolonia; hoy guarda la biblioteca municipal, con el Teatro Anatómico y la Sala dello Stabat Mater', fuente: 'wikivoyage:en:Bologna' },
      { dato: 'La Basilica di San Petronio, en la Piazza Maggiore, iba a ser la iglesia más grande del mundo, pero solo se terminó el brazo largo y la fachada quedó sin acabar; es uno de los mejores ejemplos del gótico italiano', fuente: 'wikivoyage:en:Bologna' },
      { dato: 'La fuente de Neptuno se levantó en 1563 y la embelleció más tarde Giambologna; es uno de los símbolos de la ciudad', fuente: 'wikivoyage:en:Bologna' },
      { dato: 'El Palazzo Re Enzo se construyó entre 1244 y 1246 como ampliación del Palazzo del Podestà y lleva el nombre de Enzo de Cerdeña, hijo de Federico II, que estuvo preso ahí desde 1249 hasta su muerte', fuente: 'wikivoyage:en:Bologna' },
      { dato: 'La Via Rizzoli es una de las calles principales y de paseo de Bolonia; desemboca en la Piazza di Porta Ravegnana, donde se levantan las dos torres', fuente: 'wikivoyage:en:Bologna' },
      { dato: 'La Garisenda es una torre del siglo XII con una inclinación marcada; junto con la Asinelli son los símbolos de la ciudad', fuente: 'wikivoyage:en:Bologna' },
      { dato: 'El conjunto de Santo Stefano, o de las siete iglesias, reúne cuatro iglesias de los siglos X al XIII que reproducen de manera simbólica los lugares de la Pasión de Cristo', fuente: 'wikivoyage:es:Bolonia' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-bolonia-portico-san-luca',
    nombre: 'El Portico di San Luca: de la Porta Saragozza al santuario',
    wiki: 'Madonna di San Luca, Bologna',
    anclas: ['b:wd-Q3908836', 'osm:w475874629@0.652', 'osm:w475874629@0.187', 'osm:w304115591@0.621', 'osm:w456639483@0.854', 'b:wd-Q2004104'],
    desde: 'Porta Saragozza', hasta: 'Santuario de San Luca',
    desc: 'Del borde de la ciudad al santuario de la Madonna di San Luca por el pórtico más largo del mundo: sale de la Porta Saragozza, pasa por el Arco del Meloncello y sigue bajo los arcos hasta el santuario.',
    tip: 'Un buen entretenimiento del camino es contar los arcos del pórtico: son 666.',
    nombra: ['b:wd-Q3908836', 'b:wd-Q16251602', 'b:wd-Q2004104'],
    hechos: [
      { dato: 'El pórtico que parte de la Porta Saragozza, al final de la Via Saragozza, tiene 666 arcos y es el más largo del mundo', fuente: 'wikivoyage:en:Bologna' },
      { dato: 'El santuario de la Madonna di San Luca se construyó a mediados del siglo XVIII, tiene planta redonda y guarda una imagen muy venerada de la Madonna; desde ahí hay una vista panorámica de la ciudad', fuente: 'wikivoyage:en:Bologna' },
      { dato: 'El Arco del Meloncello es un arco de Bolonia', fuente: 'wikidata:Q16251602' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
