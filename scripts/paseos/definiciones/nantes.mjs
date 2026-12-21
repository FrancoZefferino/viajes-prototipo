// Paseos a pie de Nantes (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: Les Machines de l'Île y el destructor Maillé-Brézé, en la Île de Nantes (el servicio de rutas dio rodeos de 2,3 a 3,9 veces y retrocesos de 25 a 30 %).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-nantes-pommeraye-castillo-bellas-artes',
    nombre: 'Nantes: del Passage Pommeraye al castillo y a Bellas Artes',
    wiki: 'Château des ducs de Bretagne',
    anclas: ['b:wd-osmr4016610', 'b:wd-Q1289258', 'b:wd-Q1783956'],
    desde: 'Passage Pommeraye', hasta: 'Musée des Beaux-Arts',
    desc: 'El paseo sale del Passage Pommeraye, una galería comercial del centro de Nantes, llega al Château des ducs de Bretagne, el castillo de los duques de Bretaña, y sigue hasta el Musée des Beaux-Arts, el museo de bellas artes de la ciudad.',
    tip: 'El Château des ducs de Bretagne es un castillo macizo rodeado de foso y se puede mirar desde afuera con calma.',
    nombra: ['b:wd-osmr4016610', 'b:wd-Q1289258', 'b:wd-Q1783956'],
    hechos: [
      { dato: 'El castillo fue sede ducal y real; los matrimonios de la duquesa Ana llevaron a la unión de Bretaña con Francia, formalizada en 1532', fuente: 'wikivoyage:en:Nantes' },
      { dato: 'El castillo se convirtió en museo en 1924, cerró por reconstrucción en 1990 y reabrió en 2007; la Revolución le hizo poco daño hasta que, en 1800, explotó un polvorín', fuente: 'wikivoyage:en:Nantes' },
      { dato: 'El Musée des Beaux-Arts tiene una amplia colección permanente y exposiciones temporales, y absorbió la Chapelle de l\'Oratoire, una capilla barroca de 1655 que hoy se usa como sala de exposiciones', fuente: 'wikivoyage:en:Nantes' },
    ],
    refs: ['Wikivoyage'],
  },
];
