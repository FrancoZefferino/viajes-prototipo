// Paseos a pie de Cluj-Napoca (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-clujnapoca-museo-bastion-de-los-sastres',
    nombre: 'De la plaza del Museo al bastión de los Sastres',
    wiki: 'St. Michael\'s Church, Cluj-Napoca',
    anclas: ['osm:w556084241@0.75', 'osm:w79816479@0.843', 'osm:w44356591@0.372', 'osm:w302113474@0.628', 'osm:w1561132500@0.715'],
    desde: 'Plaza del Museo', hasta: 'Bastión de los Sastres',
    desc: 'Entre la plaza del Museo y el bastión de los Sastres: la iglesia de San Miguel en la plaza Unirii, la catedral ortodoxa de la plaza Avram Iancu y el bastión.',
    tip: 'La plaza del Museo, a pasos de Unirii, guarda el monasterio franciscano, que mezcla gótico y barroco y se remonta al siglo XIV.',
    nombra: ['b:wd-Q923595', 'b:wd-Q669890', 'b:wd-osmr16837461'],
    hechos: [
      { dato: 'En la plaza del Museo está el monasterio franciscano, de arquitectura gótica y barroca que se remonta al siglo XIV', fuente: 'wikivoyage:en:Cluj-Napoca' },
    ],
    refs: ['Wikivoyage'],
  },
];
