// Paseos a pie de Rovinj (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-rovinj-acuario-arco-balbi-santa-eufemia',
    nombre: 'Del puerto a Santa Eufemia por el casco antiguo',
    wiki: 'Church of St. Euphemia, Rovinj',
    anclas: ['osm:w26836670@0.64', 'osm:w149544589@0.699', 'osm:w149544589@0.129', 'osm:w149544574@0', 'osm:w262231439@0.163'],
    desde: 'Acuario', hasta: 'Santa Eufemia',
    desc: 'Entre el acuario y la iglesia de Santa Eufemia: la orilla del puerto, la plaza Maršala Tita, el arco de Balbi y la calle Grisia, la de los artistas, dentro del casco antiguo.',
    tip: 'El museo de la ciudad ocupa un palacio barroco que en los siglos XVII y XVIII fue de los condes Califfi.',
    nombra: ['b:wd-osmn294257906', 'osm:w149544589@0.699', 'b:wd-osmw203701111', 'osm:w149544574@0', 'b:wd-Q2485753', 'b:wd-osmn2960063733'],
    hechos: [
      { dato: 'Grisia es la calle de los artistas de Rovinj', fuente: 'wikivoyage:en:Rovinj' },
      { dato: 'El museo de patrimonio de Rovinj está en un palacio barroco que en los siglos XVII y XVIII perteneció a los condes Califfi; se fundó en 1954', fuente: 'wikivoyage:en:Rovinj' },
    ],
    refs: ['Wikivoyage'],
  },
];
