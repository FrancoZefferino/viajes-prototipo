// Paseos a pie de Wurzburgo (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-wurzburgo-mainbruecke-dom-residenz',
    nombre: 'Wurzburgo: del puente viejo del Meno al Dom y a la Residenz',
    wiki: 'Würzburg Residence',
    anclas: ['b:wd-Q211304', 'b:wd-Q252166', 'b:wd-Q156316'],
    desde: 'Puente viejo del Meno', hasta: 'Residenz',
    desc: 'El paseo sale del puente viejo sobre el Meno, con la fortaleza de Marienberg a la vista, cruza el centro hasta la catedral de San Kilian, el Dom, y termina en la Residenz, el palacio barroco de los príncipes-obispos.',
    tip: 'Desde el puente viejo se ven muy bien el río y la fortaleza, en lo alto de la colina.',
    nombra: ['b:wd-Q211304', 'b:wd-Q252166', 'b:wd-Q156316'],
    hechos: [
      { dato: 'El puente viejo del Meno es peatonal y tiene a cada lado seis estatuas de reyes y santos importantes para el catolicismo de Franconia', fuente: 'wikivoyage:en:Würzburg' },
      { dato: 'La catedral de San Kilian es una de las mayores iglesias románicas de Alemania; se construyó entre 1040 y 1075 y se consagró en 1187', fuente: 'wikivoyage:en:Würzburg' },
      { dato: 'La Residenz, obra de Balthasar Neumann, está en la lista del Patrimonio Mundial de la UNESCO y sobre su gran escalera está uno de los mayores frescos de techo del mundo, pintado por Tiepolo', fuente: 'wikivoyage:en:Würzburg' },
    ],
    refs: ['Wikivoyage'],
  },
];
