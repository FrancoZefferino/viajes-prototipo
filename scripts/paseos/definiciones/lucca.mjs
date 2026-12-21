// Paseos a pie de Lucca (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-lucca-fillungo-anfiteatro',
    nombre: 'De la Piazza San Michele al Anfiteatro por la Via Fillungo',
    wiki: 'Guinigi Tower',
    anclas: ['osm:w807553743', 'osm:w295624595@0.222', 'b:wd-Q2265902', 'osm:w518904775'],
    desde: 'Piazza San Michele', hasta: 'Piazza dell\'Anfiteatro',
    desc: 'El corazón medieval de Lucca: sale de la Piazza San Michele, sigue por la Via Fillungo, la calle principal, pasa por la Torre delle Ore y la Torre Guinigi, con árboles en la cima, y termina en la plaza ovalada del antiguo anfiteatro romano.',
    tip: 'La Torre Guinigi no tiene ascensor y hay que subir muchos escalones, pero arriba, entre los árboles, la vista de la ciudad vale el esfuerzo.',
    nombra: ['osm:w807553743', 'osm:w295624595', 'b:wd-Q3995476', 'b:wd-Q2265902', 'b:wd-Q1067038'],
    hechos: [
      { dato: 'La Via Fillungo es la calle principal de Lucca, llena de tiendas y bares', fuente: 'wikivoyage:en:Lucca' },
      { dato: 'La Torre delle Ore mide unos 50 metros y es la más alta de las torres que conserva Lucca; la ciudad se guiaba por ella para saber la hora, y en 1390 el Consejo General ordenó poner un reloj y alquiló la torre por estar en una esquina de la Via Fillungo', fuente: 'wikivoyage:en:Lucca' },
      { dato: 'La Torre Guinigi tiene árboles en lo alto, algo muy llamativo, y buenas vistas de la ciudad; no tiene ascensor y hay muchas escaleras', fuente: 'wikivoyage:en:Lucca' },
      { dato: 'La Piazza dell\'Anfiteatro fue un anfiteatro romano; ya no quedan restos, y las casas medievales que la rodean se construyeron donde estaban las gradas', fuente: 'wikivoyage:en:Lucca' },
    ],
    refs: ['Wikivoyage'],
  },
];
