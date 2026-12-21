// Paseos a pie de La Spezia (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-laspezia-castillo-prione-naval',
    nombre: 'Del castillo de San Giorgio al Museo Naval, por la Via del Prione',
    wiki: 'Technical Naval Museum at La Spezia',
    anclas: ['b:wd-osmw1092365286', 'osm:w104071891@0.146', 'b:wd-Q1954321', 'b:wd-osmn1233344146'],
    desde: 'Castello San Giorgio', hasta: 'Monumento a Garibaldi',
    desc: 'Del Castello di San Giorgio, el edificio militar más antiguo de la ciudad, a la Via del Prione, en el centro de La Spezia, y de ahí hacia el mar, hasta el Museo Técnico Naval y el monumento a Garibaldi.',
    tip: 'La iglesia del Sacro Cuore queda justo debajo del castillo: conviene verla antes de bajar hacia el centro.',
    nombra: ['b:wd-osmw1092365286', 'b:wd-osmw205836841', 'b:wd-Q1954321', 'b:wd-osmn1233344146'],
    hechos: [
      { dato: 'El Castello di San Giorgio es el edificio militar más antiguo de la ciudad: su primera etapa de construcción es anterior al siglo XIII, y lo que se conserva y se ve hoy es obra de los genoveses, que levantaron otras fortificaciones en el golfo para defenderse de las incursiones musulmanas', fuente: 'wikivoyage:en:La Spezia' },
      { dato: 'La iglesia del Sacro Cuore se acurruca justo debajo del castillo', fuente: 'wikivoyage:en:La Spezia' },
      { dato: 'La ciudad es linda: sus calles están llenas de bergamotos y, junto a la playa, hay unos jardines muy bien cuidados con plantas raras', fuente: 'wikivoyage:en:La Spezia' },
    ],
    refs: ['Wikivoyage'],
  },
];
