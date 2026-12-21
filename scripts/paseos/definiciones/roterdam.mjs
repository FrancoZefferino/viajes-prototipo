// Paseos a pie de Róterdam. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: Delfshaven por sí solo (el tramo del puerto histórico no alcanza el largo mínimo: por eso es el comienzo del paseo hasta el Euromast).
// Sin ensayar por falta de tiempo: Van Nelle, Kralingse Plas y De Hef (quedan fuera del centro y piden un trazado propio).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-roterdam-markthal-erasmusbrug',
    nombre: 'Róterdam: de la Markthal al Hotel New York por el Erasmusbrug',
    wiki: 'Erasmusbrug',
    anclas: ['wd:Q3327230', 'osm:n34051054', 'osm:w292763627@0.896', 'osm:w292763623@0.002', 'wd:Q2510082', 'osm:w7523191@0.5', 'osm:w663028847@0.5', 'b:wd-Q1219934', 'osm:w45662545@0.104', 'osm:w45662545@0.5', 'osm:w45662545@0.95', 'osm:w495611405@0.998', 'osm:w754611722@0.5', 'osm:w495611394@0.5', 'wd:Q1630988'],
    desde: 'Markthal', hasta: 'Hotel New York',
    desc: 'Entre la Markthal, un edificio de viviendas con un mercado cubierto debajo, y el Hotel New York, el paseo pasa por las Kubuswoningen, el Witte Huis, la escultura De Verwoeste Stad, el Maritiem Museum y el Erasmusbrug, que cruza el Nieuwe Maas.',
    tip: 'Una de las Kubuswoningen, cubos inclinados 45 grados, funciona como museo y permite ver cómo es vivir dentro de un cubo.',
    nombra: ['wd:Q3327230', 'osm:n34051054', 'wd:Q2510082', 'b:wd-Q1219934', 'b:wd-Q2755458', 'b:wd-Q1348188', 'wd:Q1630988'],
    hechos: [
      { dato: 'La Markthal es un edificio de viviendas con una sala de mercado debajo', fuente: 'wikidata:Q3327230' },
      { dato: 'Las Kubuswoningen del barrio de Blaak son cubos inclinados 45 grados; una de ellas se destinó a museo y deja ver cómo es vivir en una de esas casas', fuente: 'wikivoyage:en:Rotterdam' },
      { dato: 'De Verwoeste Stad es una estatua cubista de un hombre que acaba de perder el corazón, símbolo del centro bombardeado', fuente: 'wikivoyage:en:Rotterdam' },
      { dato: 'El Erasmusbrug cruza el Nieuwe Maas entre el centro y Feijenoord', fuente: 'wikivoyage:en:Rotterdam' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
  {
    id: 'w-roterdam-laurenskerk-museumpark',
    nombre: 'Róterdam: de la Laurenskerk a la Kunsthal por la Westersingel',
    wiki: 'Rotterdam City Hall',
    anclas: ['osm:w7523100@0.5', 'osm:w130303139@0.082', 'osm:w7525702@0.8', 'osm:w7525853@0.5', 'osm:w1273355348@0.282', 'osm:w7525932@0.5', 'b:wd-Q1668856'],
    desde: 'Grote of Sint-Laurenskerk', hasta: 'Kunsthal',
    desc: 'Entre la Grote of Sint-Laurenskerk, que sobrevivió al bombardeo de 1940, y la Kunsthal, el paseo pasa por la estatua de Erasmo, el Stadhuis, la Korte Lijnbaan, las esculturas Het Afscheid y Moeder en Kind y el Chabot Museum.',
    tip: 'El Museumpark reúne varios museos de la ciudad; el Chabot Museum ocupa una villa modernista de los años treinta, con obras del pintor expresionista Hendrik Chabot.',
    nombra: ['b:wd-Q922407', 'osm:n3456200469', 'b:wd-Q1481214', 'osm:w7525853', 'osm:n3932977375', 'osm:n3932977378', 'osm:w7525932', 'b:wd-Q62088324', 'osm:w20216009', 'b:wd-Q1668856'],
    hechos: [
      { dato: 'La Grote of Sint-Laurenskerk y el ayuntamiento sobrevivieron al bombardeo de 1940', fuente: 'wikivoyage:en:Rotterdam' },
      { dato: 'La estatua de Erasmo se encuentra frente a la Grote of Sint-Laurenskerk', fuente: 'wikivoyage:es:Róterdam' },
      { dato: 'Het Afscheid es una escultura (tourism=artwork, artwork_type=sculpture)', fuente: 'osm:n3932977375' },
      { dato: 'Moeder en Kind (Mother and Child) es una escultura (tourism=artwork, artwork_type=sculpture)', fuente: 'osm:n3932977378' },
      { dato: 'El Museumpark reúne muchos de los museos de la ciudad', fuente: 'wikivoyage:en:Rotterdam' },
      { dato: 'El Chabot Museum ocupa una villa modernista de los años treinta y guarda obras del pintor expresionista Hendrik Chabot', fuente: 'wikivoyage:en:Rotterdam' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-roterdam-delfshaven-euromast',
    nombre: 'Róterdam: de Delfshaven al Euromast por el Coolhaven',
    wiki: 'Delfshaven',
    anclas: ['wd:Q1907964', 'osm:w7517892@0.5', 'osm:w7517760@0.5', 'osm:w691292786@0.014', 'osm:w1498434278@0.5', 'osm:w1275283236@0.45', 'osm:w888841054@0.5', 'b:wd-Q969215'],
    desde: 'Delfshaven', hasta: 'Euromast',
    desc: 'Entre el molino De Distilleerketel, en el barrio histórico de Delfshaven, y el Euromast, una torre mirador, el paseo pasa por la Pelgrimvaderskerk, ligada a los Padres Peregrinos que zarparon desde allí, y por el Coolhaven.',
    tip: 'Delfshaven es uno de los pocos rincones de la ciudad que sobrevivieron a los bombardeos de la Segunda Guerra Mundial y conserva un barrio del siglo XVII alrededor de dos canales.',
    nombra: ['wd:Q1907964', 'wd:Q1184149', 'b:wd-Q2008389', 'osm:w1498434278', 'b:wd-Q969215'],
    hechos: [
      { dato: 'El Distilleerketel es un molino de viento de Delfshaven', fuente: 'wikidata:Q1907964' },
      { dato: 'La Pelgrimvaderskerk, la Oude Kerk de Delfshaven, es la iglesia desde la que zarparon los Padres Peregrinos hacia el nuevo mundo', fuente: 'wikivoyage:es:Róterdam' },
      { dato: 'El Euromast es una torre mirador', fuente: 'wikidata:Q969215' },
      { dato: 'Delfshaven es uno de los pocos lugares de la ciudad que sobrevivieron a los bombardeos de la Segunda Guerra Mundial: un área del siglo XVII alrededor de dos canales', fuente: 'wikivoyage:en:Rotterdam' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
