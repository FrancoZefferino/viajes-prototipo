// Paseos a pie de Giethoorn. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: ninguno. El Binnenpad está dibujado en OpenStreetMap como camino ciclista (highway=cycleway), con foot=yes solo en una parte de los tramos.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-giethoorn-binnenpad',
    nombre: 'Giethoorn: el Binnenpad entre canales y puentes',
    wiki: 'Giethoorn',
    anclas: ['osm:w278989304@0.5', 'osm:w278989311@0.5', 'osm:w278977768@0.5', 'osm:w278977773@0.5', 'osm:w278977765@0.5', 'osm:w278973867@0.5', 'osm:w278955188@0.5', 'osm:w1319747483@1'],
    desde: 'De Oude Aarde', hasta: 'Final del Binnenpad',
    desc: 'Entre el museo De Oude Aarde, de gemas, minerales y fósiles, y el final del Binnenpad, el paseo recorre este camino de Giethoorn, un pueblo conocido por sus canales y 176 puentes, y pasa por la obra de arte Fanfare y por el museo \'t Olde Maat Uus, sobre la vida local hacia 1900.',
    tip: 'En Giethoorn es común la bultrugboerderij, una granja que parece tener una joroba porque el granero es más grande que la casa de adelante.',
    nombra: ['b:wd-osmn2832694263', 'osm:w278977768', 'osm:n2833466259', 'b:wd-osmn7108078115'],
    hechos: [
      { dato: 'Giethoorn es conocida por su red de canales y sus 176 puentes, y en el centro no hay carreteras', fuente: 'wikivoyage:en:Giethoorn' },
      { dato: 'De Oude Aarde es un museo con una colección de gemas, minerales y fósiles', fuente: 'wikivoyage:en:Giethoorn' },
      { dato: 'El museo \'t Olde Maat Uus trata de la vida en Giethoorn hacia 1900 y funciona en una antigua granja', fuente: 'wikivoyage:en:Giethoorn' },
      { dato: 'En Giethoorn es común un tipo de granja, la bultrugboerderij, que parece tener una joroba porque el granero es más grande que la casa de adelante', fuente: 'wikivoyage:en:Giethoorn' },
      { dato: 'Fanfare es una obra de arte (tourism=artwork)', fuente: 'osm:n2833466259' },
    ],
    refs: ['Wikivoyage'],
  },
];
