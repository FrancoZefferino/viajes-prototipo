// Paseos a pie de Gdansk (v58.44). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-gdansk-puerta-dorada-santa-maria-grua',
    nombre: 'El Camino Real de Gdansk hasta la grúa',
    wiki: 'Długi Targ',
    anclas: ['osm:w27477257@0.5', 'osm:w256029388@0.783', 'osm:w206657610@0.344', 'osm:w240110161@0', 'osm:w484239679@0.356', 'b:wd-Q933903', 'b:wd-Q253930'],
    desde: 'Puerta Dorada', hasta: 'Grúa medieval',
    desc: 'Entre la Puerta Dorada y la grúa medieval del puerto: la calle Długa, el Długi Targ con la fuente de Neptuno, la Puerta Verde, la calle Mariacka y Santa María.',
    tip: 'La estatua de Neptuno, patrono de la ciudad, estuvo escondida durante la Segunda Guerra Mundial y en 1954 volvió a su lugar.',
    nombra: ['b:wd-Q1426552', 'osm:w256029388@0.783', 'b:wd-Q679506', 'b:wd-Q783294', 'b:wd-Q1450669', 'b:wd-Q253930', 'b:wd-Q933903'],
    hechos: [
      { dato: 'La estatua de Neptuno, patrono de la ciudad, estuvo oculta durante la Segunda Guerra Mundial y en 1954 volvió a su lugar en el Długi Targ', fuente: 'wikivoyage:en:Gdańsk' },
    ],
    refs: ['Wikivoyage'],
  },
];
