// Paseos a pie de Delft. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: ninguno. Variantes probadas y dejadas de lado: ver las notas. No se exploró un tercer paseo (hofjes, molino De Roos y Bagijnetoren).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-delft-nieuwe-kerk-oude-kerk-armamentarium',
    nombre: 'Delft: de la Nieuwe Kerk a la Oude Kerk y el Armamentarium',
    wiki: 'Oude Kerk (Delft)',
    anclas: ['osm:w125227116@0.5', 'osm:w125227153@0.5', 'osm:w7538804@0.5', 'osm:w4310412@0.81', 'osm:w452470065@0.284', 'osm:w143470403@0.515', 'osm:w459826100@0.5', 'osm:w668071191@0.377', 'osm:w668071191@0.665'],
    desde: 'Nieuwe Kerk', hasta: 'Armamentarium',
    desc: 'Entre la Nieuwe Kerk y el Armamentarium, el antiguo arsenal en una bifurcación de canales, el paseo pasa por el Vermeer Centrum, la Oude Kerk, donde está enterrado Vermeer, la capilla de San Hipólito y el Gemeenlandshuis, a lo largo del Oude Delft, el canal más antiguo de Delft.',
    tip: 'En la Oude Kerk, la torre está inclinada sobre el canal Oude Delft y su parte alta se curva hacia el lado opuesto para equilibrar la inclinación.',
    nombra: ['b:wd-Q678611', 'b:wd-Q7921517', 'b:wd-Q612065', 'b:wd-Q2933133', 'wd:Q1814625', 'osm:r3404943', 'osm:w452470065'],
    hechos: [
      { dato: 'El Oude Delft es el canal más antiguo de Delft', fuente: 'wikivoyage:en:Delft' },
      { dato: 'En la Oude Kerk está enterrado Johannes Vermeer, entre otros holandeses famosos', fuente: 'wikivoyage:en:Delft' },
      { dato: 'La Oude Kerk se inclina sobre el canal Oude Delft; la parte alta de su torre se construyó con una contracurva para compensar la inclinación', fuente: 'wikivoyage:en:Delft' },
      { dato: 'El Armamentarium es el antiguo arsenal, situado en una bifurcación de canales', fuente: 'wikivoyage:en:Delft' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-delft-nieuwe-kerk-beestenmarkt-oostpoort',
    nombre: 'Delft: de la Nieuwe Kerk al Beestenmarkt y la Oostpoort',
    wiki: 'Eastern Gate (Delft)',
    anclas: ['osm:w7538806@0.95', 'osm:w1482108406@0.5', 'osm:w364538198@0.5', 'osm:w455100702@0.5', 'osm:w7538774@0.5', 'osm:w7538854@0.5', 'osm:w7538364@0.5', 'osm:w143448586@0.5', 'osm:w364539778@0.2'],
    desde: 'Nieuwe Kerk', hasta: 'Oostpoort',
    desc: 'Entre la Nieuwe Kerk y la Oostpoort, la única puerta original que se conserva de la ciudad, el paseo pasa por el Vrouwenregt, una callejuela detrás de la iglesia, por la Burgwal, donde está la Maria van Jessekerk, y por el Beestenmarkt, una plaza arbolada con terrazas.',
    tip: 'Muchos visitantes creen que la Oostpoort sale en el famoso cuadro de Vermeer, pero ese cuadro muestra otra puerta de la ciudad.',
    nombra: ['b:wd-Q678611', 'osm:w1482108406', 'osm:w455100702', 'osm:w227924235', 'osm:w177029702', 'b:wd-Q1675862'],
    hechos: [
      { dato: 'La Oostpoort es la única que se conserva de las cuatro puertas originales de la ciudad ("of the four original gates the only surviving one")', fuente: 'wikivoyage:en:Delft' },
      { dato: 'El Vrouwenregt es una calle pequeña detrás de la Nieuwe Kerk', fuente: 'wikivoyage:en:Delft' },
      { dato: 'La Maria van Jessekerk está en la Burgwal', fuente: 'wikivoyage:en:Delft' },
      { dato: 'El Beestenmarkt es una plaza arbolada con restaurantes, cafés y bares con terraza', fuente: 'wikivoyage:en:Delft' },
      { dato: 'La Oostpoort no aparece en el famoso cuadro de Vermeer, que muestra la Puerta Sur, aunque muchos turistas piensan que sí', fuente: 'wikivoyage:en:Delft' },
    ],
    refs: ['Wikivoyage'],
  },
];
