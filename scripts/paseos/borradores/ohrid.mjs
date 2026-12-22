// Paseos a pie de Ohrid (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-ohrid-car-samoil-santa-sofia-kaneo',
    nombre: 'Ohrid junto al lago: de la calle Car Samoil a San Juan Kaneo',
    wiki: 'Church of St. John at Kaneo',
    anclas: ['osm:w298145777@0', 'b:wd-Q164743', 'b:wd-Q164664'],
    desde: 'Calle Car Samoil', hasta: 'San Juan Kaneo',
    desc: 'Por la calle Car Samoil, entre las casas tradicionales, hasta la catedral de Santa Sofía y de ahí junto al lago hasta la iglesia de San Juan Kaneo, sobre el agua.',
    tip: 'La calle Car Samoil e Ilindenska son las mejores para mirar la arquitectura tradicional, como las casas Robevci y Uranija.',
    nombra: ['b:wd-Q3406442', 'b:wd-Q164743', 'b:wd-Q164664'],
    hechos: [
      { dato: 'Las mejores casas tradicionales están sobre las calles Car Samoil e Ilindenska, entre ellas las de Robevci y Uranija', fuente: 'wikivoyage:en:Ohrid' },
      { dato: 'Santa Sofía es del siglo XI en su forma actual y su plaza se usa para funciones culturales', fuente: 'wikivoyage:en:Ohrid' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-ohrid-santa-sofia-fortaleza-samuel',
    nombre: 'De Santa Sofía a la fortaleza de Samuel por el teatro antiguo',
    wiki: 'Samuel\'s Fortress, Ohrid',
    anclas: ['b:wd-Q164743', 'b:wd-Q1260648', 'b:wd-Q1283801'],
    desde: 'Santa Sofía', hasta: 'Fortaleza de Samuel',
    desc: 'Desde la catedral de Santa Sofía cuesta arriba por la iglesia de la Virgen Perivlepta y junto al teatro antiguo hasta la fortaleza del zar Samuel, que corona la ciudad y mira el lago y las montañas.',
    tip: 'El teatro antiguo, hecho hacia el 200 antes de Cristo, es el único helenístico que queda en el país y se usa en el festival de verano.',
    nombra: ['b:wd-Q164743', 'b:wd-Q1260648', 'b:wd-Q3180446', 'b:wd-Q1283801'],
    hechos: [
      { dato: 'La fortaleza del zar Samuel corona la ciudad y da vistas amplias de la ciudad, el lago y las montañas', fuente: 'wikivoyage:en:Ohrid' },
      { dato: 'El teatro antiguo, construido hacia el 200 a. C., es el único helenístico que queda en Macedonia del Norte y se usa en el festival de verano', fuente: 'wikivoyage:en:Ohrid' },
    ],
    refs: ['Wikivoyage'],
  },
];
