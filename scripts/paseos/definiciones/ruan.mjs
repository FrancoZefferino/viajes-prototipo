// Paseos a pie de Ruan (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-ruan-vieux-marche-catedral-maclou',
    nombre: 'Ruan: del Vieux-Marché al Aître Saint-Maclou',
    wiki: 'Rouen Cathedral',
    anclas: ['b:wd-Q743548', 'b:wd-Q3116957', 'wd:Q2876188'],
    desde: 'Place du Vieux-Marché', hasta: 'Aître Saint-Maclou',
    desc: 'El paseo va de la Place du Vieux-Marché, donde fue quemada Juana de Arco, hasta la catedral de Ruán, pasando por el Gros-Horloge, el reloj medieval, y termina en el Aître Saint-Maclou, un antiguo osario junto a la iglesia de Saint-Maclou.',
    tip: 'La fachada de la catedral es la que pintó Claude Monet una y otra vez, con distintas luces; vale la pena mirarla con calma desde la plaza.',
    nombra: ['b:wd-Q743548', 'b:wd-Q3116957', 'b:wd-Q476516', 'b:wd-Q2640697', 'wd:Q2876188'],
    hechos: [
      { dato: 'En la Place du Vieux-Marché fue quemada Juana de Arco el 30 de mayo de 1431; hoy una cruz alta marca el lugar de su ejecución', fuente: 'wikivoyage:en:Rouen' },
      { dato: 'El mecanismo del Gros-Horloge es uno de los más antiguos de Francia', fuente: 'wikivoyage:en:Rouen' },
      { dato: 'La fachada de la catedral fue pintada por Claude Monet en distintos momentos del día, como su serie de los pajares; una aguja del siglo XIX la convirtió por poco tiempo en el edificio más alto del mundo', fuente: 'wikivoyage:en:Rouen' },
      { dato: 'El Aître Saint-Maclou es un osario medieval del siglo XVI, levantado para las víctimas de la peste; las casas de madera que rodean su patio tienen tallas macabras de calaveras y huesos', fuente: 'wikivoyage:en:Rouen' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-ruan-pont-jeanne-darc-beaux-arts-torre',
    nombre: 'Ruan: del Pont Jeanne d\'Arc a los museos y a la torre',
    wiki: 'Rouen Cathedral',
    anclas: ['b:wd-Q3396588', 'b:wd-osmw64181345', 'b:wd-Q3492478'],
    desde: 'Pont Jeanne d\'Arc', hasta: 'Tour Jeanne d\'Arc',
    desc: 'El paseo sale del Pont Jeanne d\'Arc, sobre el Sena, y sigue hacia el norte por la calle del mismo nombre hasta el Musée des Beaux-Arts y el Musée Le Secq des Tournelles, y termina en la Tour Jeanne d\'Arc, un resto del antiguo castillo de Ruán.',
    tip: 'El Musée Le Secq des Tournelles está en una iglesia del siglo XI y reúne piezas de herrería.',
    nombra: ['b:wd-Q3396588', 'b:wd-Q3086934', 'b:wd-osmw64181345', 'b:wd-Q3492478'],
    hechos: [
      { dato: 'El Musée des Beaux-Arts fue fundado en 1801 por Napoleón y tiene pinturas de Monet, Caravaggio y Robert Antoine Pinchon, entre otros', fuente: 'wikivoyage:en:Rouen' },
      { dato: 'El Musée Le Secq des Tournelles es un museo sobre herrería, fundado en 1920, en una iglesia del siglo XI', fuente: 'wikivoyage:en:Rouen' },
      { dato: 'La Tour Jeanne d\'Arc forma parte del castillo de Ruán', fuente: 'wikidata:Q3492478' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
