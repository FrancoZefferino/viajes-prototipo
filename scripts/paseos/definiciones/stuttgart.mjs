// Paseos a pie de Stuttgart (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-stuttgart-staatsgalerie-schlossplatz-johanneskirche',
    nombre: 'Stuttgart: de la Staatsgalerie al Schlossplatz y la Johanneskirche',
    wiki: 'Schlossplatz (Stuttgart)',
    anclas: ['b:wd-Q14917275', 'b:wd-Q242067', 'b:wd-osmw9725108', 'b:wd-Q6217188'],
    desde: 'Staatsgalerie', hasta: 'Johanneskirche',
    desc: 'El paseo sale de la Staatsgalerie, el museo estatal de arte, llega al Schlossplatz, la plaza más grande de Stuttgart, frente al Neues Schloss, pasa por la Markthalle, el mercado cubierto, y termina en la Johanneskirche.',
    tip: 'En los meses cálidos el Schlossplatz se llena de vecinos, estudiantes y turistas que disfrutan de su ambiente relajado.',
    nombra: ['b:wd-Q14917275', 'b:wd-Q242067', 'b:wd-Q695076', 'b:wd-osmw9725108', 'b:wd-Q6217188'],
    hechos: [
      { dato: 'El Neues Schloss, uno de los símbolos más reconocibles de Stuttgart, se construyó entre 1746 y 1807, cuando el duque de Württemberg, Carl Eugen, lo mandó levantar', fuente: 'wikivoyage:en:Stuttgart' },
      { dato: 'La Markthalle, de 1914, es un edificio Jugendstil de Martin Elsässer que funciona como mercado cubierto con puestos de productos regionales e importados', fuente: 'wikivoyage:en:Stuttgart' },
      { dato: 'El Schlossplatz es un espacio verde público, con césped, canteros, fuentes gemelas y un kiosco de música; en los meses cálidos se llena de vecinos, estudiantes y turistas', fuente: 'wikivoyage:en:Stuttgart' },
      { dato: 'La Johanneskirche es la iglesia más bella de la ciudad, según la guía, aunque Stuttgart no tenga una catedral como la de Colonia', fuente: 'wikivoyage:en:Stuttgart' },
    ],
    refs: ['Wikivoyage'],
  },
];
