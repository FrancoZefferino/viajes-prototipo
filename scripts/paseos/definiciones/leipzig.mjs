// Paseos a pie de Leipzig (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-leipzig-thomaskirche-nikolaikirche-mendelssohn',
    nombre: 'Leipzig: de la Thomaskirche a la Nikolaikirche y la Mendelssohn-Haus',
    wiki: 'St. Thomas Church, Leipzig',
    anclas: ['b:wd-Q170402', 'b:wd-Q694286', 'b:wd-Q661291'],
    desde: 'Thomaskirche', hasta: 'Casa de Mendelssohn',
    desc: 'El paseo sale de la Thomaskirche, la iglesia de Bach, cruza el centro de Leipzig por el Markt, con el Altes Rathaus, sigue hasta la Nikolaikirche, la iglesia más grande de la ciudad, y termina en la casa de Mendelssohn, pasando por la Augustusplatz.',
    tip: 'Dentro de la Thomaskirche está la tumba de Johann Sebastian Bach, que fue su cantor.',
    nombra: ['b:wd-Q170402', 'b:wd-Q531625', 'b:wd-Q439431', 'b:wd-Q694286', 'b:wd-Q880646', 'b:wd-Q661291'],
    hechos: [
      { dato: 'La Thomaskirche es la iglesia donde Johann Sebastian Bach trabajó como cantor desde 1723 hasta su muerte en 1750', fuente: 'wikivoyage:en:Leipzig' },
      { dato: 'El Altes Rathaus se construyó en 1556 en estilo renacentista y es uno de los más grandes de Alemania', fuente: 'wikivoyage:en:Leipzig' },
      { dato: 'La Nikolaikirche es la iglesia más grande de Leipzig y el punto de partida de la protesta pacífica del 9 de octubre de 1989', fuente: 'wikivoyage:en:Leipzig' },
    ],
    refs: ['Wikivoyage'],
  },
];
