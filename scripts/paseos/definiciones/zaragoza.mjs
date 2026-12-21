// Paseos a pie de Zaragoza (v58.26). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-zaragoza-pilar-seo-foro-magdalena',
    nombre: 'Zaragoza: del Pilar a La Seo, el Foro romano y la Magdalena',
    wiki: 'Cathedral-Basilica of Our Lady of the Pillar',
    anclas: ['b:wd-Q810684', 'b:wd-Q2196869', 'b:wd-osmn1089829041', 'b:wd-Q5656751'],
    desde: 'Basílica del Pilar', hasta: 'Iglesia de la Magdalena',
    desc: 'De la basílica del Pilar, junto al Ebro, a La Seo, la otra catedral de la ciudad, con el museo del Foro romano a pocos pasos; después el teatro romano y la iglesia mudéjar de la Magdalena, ya en el casco antiguo.',
    tip: 'Esta zona concentra los museos de la ruta romana de Caesaraugusta, que se pueden visitar con un billete conjunto.',
    nombra: ['b:wd-Q810684', 'b:wd-Q2196869', 'b:wd-Q3330437', 'b:wd-osmn1089829041', 'b:wd-Q5656751'],
    hechos: [
      { dato: 'La basílica del Pilar venera a la Virgen María, que según la tradición se le apareció al apóstol Santiago a orillas del Ebro sobre un pilar; el edificio actual se construyó por orden de Carlos II entre 1681 y 1872 y sus cúpulas fueron pintadas por Francisco Goya', fuente: 'wikivoyage:en:Zaragoza' },
      { dato: 'La Seo se levantó donde hubo una de las primeras mezquitas del dominio musulmán de Aragón, quizá del siglo VIII; la iglesia románica del siglo XII se reformó después en estilos gótico y mudéjar, y en el siglo XVII el papa declaró catedrales compartidas a la Seo y al Pilar', fuente: 'wikivoyage:en:Zaragoza' },
      { dato: 'El museo del Foro conserva restos de la época del emperador Tiberio: el foro original se derrumbó tras una crecida del río y sus materiales se usaron de relleno para subir el nivel de la calle; hay maquetas de las dos versiones y se puede caminar por una cloaca romana', fuente: 'wikivoyage:en:Zaragoza' },
      { dato: 'El teatro romano se descubrió al hacer obras urbanas en los años setenta y deja ver buena parte del edificio; el museo explica también su ocupación por los musulmanes y el barrio judío que hubo allí hasta fines del siglo XV, además de cómo funcionaba el teatro', fuente: 'wikivoyage:en:Zaragoza' },
      { dato: 'La iglesia de la Magdalena, con su torre cuadrada y su ábside poligonal, es uno de los pocos ejemplos relativamente intactos de arquitectura mudéjar del siglo XIV en el casco antiguo; el interior se renovó en la época barroca', fuente: 'wikivoyage:en:Zaragoza' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-zaragoza-aljaferia-san-pablo-pilar',
    nombre: 'Zaragoza: de la Aljafería a San Pablo y la plaza del Pilar',
    wiki: 'Aljafería',
    anclas: ['osm:w470019882', 'b:wd-Q2470882', 'b:wd-Q3392160', 'b:wd-Q9061008'],
    desde: 'Palacio de la Aljafería', hasta: 'Plaza del Pilar',
    desc: 'Se parte del palacio de la Aljafería, de origen musulmán, y se cruza la ciudad hacia el este por la iglesia mudéjar de San Pablo y la plaza de San Felipe hasta llegar a la plaza del Pilar, junto a la basílica y al Ebro.',
    tip: 'La Aljafería queda algo apartada del centro: conviene verla con calma antes de seguir, porque el resto del paseo pasa por calles del casco antiguo.',
    nombra: ['b:wd-Q1354033', 'b:wd-Q2470882', 'b:wd-Q3392160', 'b:wd-Q9061008'],
    hechos: [
      { dato: 'La Aljafería fue primero un castillo musulmán con decoraciones muy elaboradas, luego palacio de los reyes cristianos de Aragón y cuartel militar, y hoy alberga el parlamento regional; la parte musulmana, aunque pequeña, es uno de los grandes restos de esa época', fuente: 'wikivoyage:en:Zaragoza' },
      { dato: 'La iglesia de San Pablo, la tercera de las iglesias mudéjares, tiene un portal gótico, un retablo de Damián Forment y una torre octogonal de remate piramidal', fuente: 'wikivoyage:en:Zaragoza' },
      { dato: 'El mudéjar es un estilo que mezcla tradición cristiana y musulmana; entre los buenos ejemplos de la ciudad están parte de La Seo y las iglesias de la Magdalena, San Miguel y San Pablo', fuente: 'wikivoyage:en:Zaragoza' },
    ],
    refs: ['Wikivoyage'],
  },
];
