// Paseos a pie de Ibiza (v58.26). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: Dalt Vila con el Museu Puget, la catedral y el MACE (las calles de la ciudad vieja son empinadas y sinuosas: con cualquier combinación de anclas el servicio de rutas a pie da rodeos de más de 2 veces la línea recta o repite tramos; hacerlo pediría un límite más flojo y no se cambió).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-ibiza-puig-des-molins-vara-de-rey-corsarios',
    nombre: 'Ibiza: de la necrópolis del Puig des Molins a la Casa Broner',
    wiki: 'Puig des Molins',
    anclas: ['b:wd-Q3346918', 'osm:w16007665@0.5', 'b:wd-osmw803664356', 'b:wd-osmn3774731211'],
    desde: 'Necrópolis del Puig des Molins', hasta: 'Museu Casa Broner',
    desc: 'Se parte de la necrópolis del Puig des Molins, en el oeste de la ciudad, y se sigue por el Passeig de Vara de Rey hasta el Monumento a los Corsarios, para terminar en el Museu Casa Broner, un edificio modernista.',
    tip: 'La Casa Broner es un edificio modernista, antigua casa del arquitecto Erwin Broner.',
    nombra: ['b:wd-Q3346918', 'osm:w16007665@0.5', 'b:wd-osmw803664356', 'b:wd-osmn3774731211'],
    hechos: [
      { dato: 'El Puig des Molins es una necrópolis púnica', fuente: 'wikidata:Q3346918' },
      { dato: 'La ciudad se divide en Dalt Vila, la ciudad vieja, que está sobre una pequeña montaña junto al mar, y el Eixample, la parte moderna', fuente: 'wikivoyage:en:Ibiza (city)' },
      { dato: 'La Casa Broner es un edificio modernista y fue la casa del arquitecto Erwin Broner', fuente: 'wikivoyage:en:Ibiza (city)' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
