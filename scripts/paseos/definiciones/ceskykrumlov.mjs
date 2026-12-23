// Paseos a pie de Český Krumlov (v58.44). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-ceskykrumlov-puerta-latran-plaza-schiele',
    nombre: 'Por Latrán hasta San Vito y el centro Egon Schiele',
    wiki: 'Český Krumlov Castle',
    anclas: ['osm:w32076094@0.706', 'osm:w749736398@0.782', 'osm:w157471007@0.487', 'osm:w1383769349@0.335', 'osm:w26826734@0.418'],
    desde: 'Puerta de Budějovice', hasta: 'Egon Schiele Art Centrum',
    desc: 'Entre la puerta de Budějovice y el Egon Schiele Art Centrum: la calle Latrán, al pie del castillo, la plaza Svornosti y la iglesia de San Vito, en el casco antiguo.',
    tip: 'El pintor Egon Schiele, contemporáneo de Klimt, instaló por un tiempo su caballete en Český Krumlov y pintó aquí sus paisajes.',
    nombra: ['b:wd-Q36861512', 'osm:w749736398@0.782', 'b:wd-Q2164919', 'osm:w157471007@0.487', 'b:wd-Q6837188', 'b:wd-Q1298884'],
    hechos: [
      { dato: 'Egon Schiele, contemporáneo de Gustav Klimt, instaló por un tiempo su caballete en Český Krumlov y pintó sus paisajes', fuente: 'wikivoyage:en:Český Krumlov' },
    ],
    refs: ['Wikivoyage'],
  },
];
