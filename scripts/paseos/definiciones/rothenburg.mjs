// Paseos a pie de Rothenburg ob der Tauber (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-rothenburg-jakob-markt-plonlein-tauber',
    nombre: 'Rothenburg: de St. Jakob al Marktplatz, el Plönlein y el Tauber',
    wiki: 'St. James\'s Church, Rothenburg ob der Tauber',
    anclas: ['b:wd-Q880354', 'osm:w166194024', 'b:wd-Q2396584'],
    desde: 'Iglesia de St. Jakob', hasta: 'Puente sobre el Tauber',
    desc: 'Entre la iglesia de St. Jakob y el puente sobre el río Tauber, el paseo pasa por el Marktplatz, la plaza del mercado, con el Rathaus, por el Plönlein, la pequeña plaza entre dos torres, y por la ladera sobre el valle.',
    tip: 'En el Plönlein, desde el punto justo, se ven a la vez la Siebersturm y, más abajo, la Kobolzeller Tor.',
    nombra: ['b:wd-Q880354', 'b:wd-Q60853341', 'b:wd-Q41424928', 'osm:n5119247921', 'b:wd-Q2396584'],
    hechos: [
      { dato: 'La iglesia de St. Jakob guarda una obra maestra del escultor Tilman Riemenschneider', fuente: 'wikivoyage:en:Rothenburg ob der Tauber' },
      { dato: 'La torre del Rathaus, del siglo XIII, ofrece la mejor vista de la zona y no tiene cimientos propios: se apoya sobre el gablete del edificio gótico', fuente: 'wikivoyage:en:Rothenburg ob der Tauber' },
      { dato: 'Desde el Plönlein se ven dos torres: la Siebersturm, de 1385, y más abajo la Kobolzeller Tor, de 1360', fuente: 'wikivoyage:en:Rothenburg ob der Tauber' },
    ],
    refs: ['Wikivoyage'],
  },
];
