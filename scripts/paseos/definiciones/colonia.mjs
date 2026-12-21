// Paseos a pie de Colonia (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-colonia-catedral-gross-st-martin-lyskirchen',
    nombre: 'Colonia: de la catedral al casco antiguo y a St. Maria Lyskirchen',
    wiki: 'Cologne Cathedral',
    anclas: ['b:wd-Q4176', 'b:wd-Q564520', 'b:wd-Q323845'],
    desde: 'Catedral de Colonia', hasta: 'St. Maria Lyskirchen',
    desc: 'Entre la catedral de Colonia y St. Maria Lyskirchen, cerca del Rin, el paseo pasa por el casco antiguo y por Groß St. Martin, una basílica románica.',
    tip: 'Dentro de St. Maria Lyskirchen se conservan frescos del siglo XIII en el techo, algo único en la ciudad.',
    nombra: ['b:wd-Q4176', 'b:wd-Q564520', 'b:wd-Q323845'],
    hechos: [
      { dato: 'La catedral, Patrimonio Mundial de la UNESCO, tardó 632 años en completarse; se terminó en 1880', fuente: 'wikivoyage:en:Cologne' },
      { dato: 'Groß St. Martin es una basílica románica de la ciudad vieja, fundada hacia el año 960; el edificio actual es de los siglos XII y XIII', fuente: 'wikivoyage:en:Cologne' },
      { dato: 'St. Maria in Lyskirchen es la más pequeña de las doce iglesias románicas de Colonia y conserva frescos del techo del siglo XIII, los únicos de su tipo que se conservan casi intactos en Colonia', fuente: 'wikivoyage:en:Cologne' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-colonia-gereon-cecilia-georg-iglesias',
    nombre: 'Colonia: iglesias románicas, de St. Gereon a St. Georg',
    wiki: 'St. Gereon\'s Basilica, Cologne',
    anclas: ['b:wd-Q682188', 'b:wd-Q1389', 'b:wd-Q316362'],
    desde: 'St. Gereon', hasta: 'St. Georg',
    desc: 'Entre la basílica de St. Gereon y St. Georg, llamada la «Rávena del Rin», el paseo pasa por Santa Cecilia, que hoy alberga un museo; las tres son iglesias románicas de Colonia.',
    tip: 'La iglesia de Santa Cecilia alberga desde 1956 el Museo Schnütgen, con una gran colección de arte religioso medieval.',
    nombra: ['b:wd-Q682188', 'b:wd-Q1389', 'b:wd-Q316362'],
    hechos: [
      { dato: 'St. Gereon es una de las iglesias más antiguas de Alemania, levantada sobre los cimientos de una estructura ovalada de la Antigüedad tardía, y es famosa por su cúpula decagonal', fuente: 'wikivoyage:en:Cologne' },
      { dato: 'St. Georg, fundada en 1059, tiene columnas de época romana y bóvedas que le valieron el apodo de «Rávena del Rin»', fuente: 'wikivoyage:en:Cologne' },
      { dato: 'Desde 1956, el edificio de la iglesia de Santa Cecilia alberga el Museo Schnütgen, con una gran colección de arte religioso medieval', fuente: 'wikivoyage:en:Cologne' },
    ],
    refs: ['Wikivoyage'],
  },
];
