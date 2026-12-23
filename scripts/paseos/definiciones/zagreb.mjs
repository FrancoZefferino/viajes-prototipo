// Paseos a pie de Zagreb (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-zagreb-jelacic-dolac-ciudad-alta',
    nombre: 'De la plaza Jelačić a la ciudad alta por Dolac',
    wiki: 'Stone Gate',
    anclas: ['osm:w35031166@0.283', 'osm:w142843178@0', 'osm:w29565341@0.735', 'osm:w239295213@0.927', 'osm:w239295212@0.266', 'osm:w45325942@0.563'],
    desde: 'Plaza Ban Jelačić', hasta: 'Paseo Strossmayer',
    desc: 'Entre la plaza Jelačić y el paseo Strossmayer: el mercado Dolac, la calle Tkalčićeva, la Puerta de Piedra, la iglesia de San Marcos y la torre Lotrščak.',
    tip: 'La Puerta de Piedra es hoy un santuario de la Virgen: se pueden encender velas y, al pasar, conviene guardar silencio.',
    nombra: ['osm:w35031166@0.283', 'b:wd-Q3509156', 'b:wd-Q7810662', 'b:wd-Q603560', 'b:wd-Q1637186', 'b:wd-Q2986837', 'osm:w45325942@0.563'],
    hechos: [
      { dato: 'La Puerta de Piedra (Kamenita vrata) es un santuario de la Virgen donde se encienden velas, y se pide guardar silencio al pasar', fuente: 'wikivoyage:en:Zagreb' },
      { dato: 'La iglesia de San Marcos, construida en 1499, es conocida por el tejado de tejas de colores con los escudos de Croacia y de Zagreb', fuente: 'wikivoyage:en:Zagreb' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-zagreb-catedral-zrinjevac-tomislav',
    nombre: 'De la catedral a los parques de la ciudad baja',
    wiki: 'Zagreb Cathedral',
    anclas: ['osm:w785343130@0', 'osm:w35031166@0.283', 'osm:w27271536@0.196', 'osm:w1262257661@0.342'],
    desde: 'Catedral de Zagreb', hasta: 'Plaza Tomislav',
    desc: 'Entre la catedral y la plaza del rey Tomislav: la plaza Ban Jelačić y los parques en cadena de la ciudad baja, con Zrinjevac y la plaza Strossmayer.',
    tip: 'La catedral, el monumento más conocido de Zagreb, fue dañada por el terremoto de 2020 y puede estar en obras.',
    nombra: ['b:wd-Q312220', 'osm:w35031166@0.283', 'b:wd-Q612619', 'osm:w27271536@0.196', 'osm:w1262257661@0.342'],
    hechos: [
      { dato: 'La catedral de Zagreb es el monumento más conocido de la ciudad y fue dañada por el terremoto de marzo de 2020', fuente: 'wikivoyage:en:Zagreb' },
    ],
    refs: ['Wikivoyage'],
  },
];
