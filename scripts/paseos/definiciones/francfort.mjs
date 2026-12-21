// Paseos a pie de Fráncfort (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: de la Alte Oper a la casa de Goethe y al Museo de Historia (el servicio de rutas dio rodeos de 1,79 y 1,51 veces la línea recta).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-francfort-catedral-eiserner-steg-staedel',
    nombre: 'Fráncfort: de la catedral al Eiserner Steg y al Museo Städel',
    wiki: 'Frankfurt Cathedral',
    anclas: ['b:wd-Q57341', 'b:wd-Q1313525', 'b:wd-Q163804'],
    desde: 'Catedral de Fráncfort', hasta: 'Museo Städel',
    desc: 'Entre la catedral de Fráncfort, en el corazón del casco antiguo, y el Museo Städel, el paseo pasa junto a la Alte Nikolaikirche, por el puente Eiserner Steg, sobre el Meno, y por la orilla sur, con museos junto al río.',
    tip: 'En la orilla sur del Meno está buena parte del Museumsufer, la hilera de museos junto al río.',
    nombra: ['b:wd-Q57341', 'b:wd-Q436054', 'b:wd-Q1313525', 'b:wd-Q163804'],
    hechos: [
      { dato: 'La mayor parte del casco antiguo fue destruida en la Segunda Guerra Mundial, pero se restauraron con esmero edificios del Römerberg, como el ayuntamiento y la catedral de San Bartolomé, donde se coronó a los emperadores del Sacro Imperio', fuente: 'wikivoyage:en:Frankfurt' },
      { dato: 'Muchos museos se agrupan en ambas orillas del Meno, en el distrito llamado Museumsufer; Sachsenhausen, la orilla sur histórica, incluye los que están junto al río', fuente: 'wikivoyage:en:Frankfurt' },
    ],
    refs: ['Wikivoyage'],
  },
];
