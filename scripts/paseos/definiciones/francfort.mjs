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
    desc: 'El paseo sale de la catedral de Fráncfort, en el corazón del casco antiguo, pasa junto a la Alte Nikolaikirche, cruza el Meno por el Eiserner Steg y sigue por la orilla sur, la de los museos, hasta el Museo Städel.',
    tip: 'La orilla sur del Meno es el Museumsufer, la hilera de museos junto al río.',
    nombra: ['b:wd-Q57341', 'b:wd-Q436054', 'b:wd-Q1313525', 'b:wd-Q163804'],
    hechos: [
      { dato: 'La mayor parte del casco antiguo fue destruida en la Segunda Guerra Mundial, pero muchos edificios del Römerberg se restauraron con esmero; entre ellos están el ayuntamiento y la catedral de San Bartolomé, donde se coronó a los emperadores del Sacro Imperio en los siglos XVII y XVIII', fuente: 'wikivoyage:en:Frankfurt' },
      { dato: 'Sachsenhausen, en la orilla sur del Meno, conservó su carácter típico del siglo XIX, muy distinto de la orilla norte con sus rascacielos; allí está el Museumsufer, la hilera de museos junto al río', fuente: 'wikivoyage:en:Frankfurt' },
    ],
    refs: ['Wikivoyage'],
  },
];
