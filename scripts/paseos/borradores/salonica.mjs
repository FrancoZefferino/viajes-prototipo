// Paseos a pie de Salónica (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-salonica-torre-blanca-plaza-aristoteles',
    nombre: 'Junto al mar: de la Torre Blanca a la plaza de Aristóteles',
    wiki: 'White Tower of Thessaloniki',
    anclas: ['osm:w978886254@0.618', 'osm:w699528453@0.296', 'osm:w1232262930@0.455'],
    desde: 'Torre Blanca', hasta: 'Plaza de Aristóteles',
    desc: 'Entre la Torre Blanca y la plaza de Aristóteles, por la costanera de la avenida Niki: el mar de un lado y, al final, la plaza central de la ciudad.',
    tip: 'La Torre Blanca, fortificación del siglo XVI que formó parte de las murallas, es el principal símbolo de la ciudad.',
    nombra: ['b:wd-Q550576', 'b:wd-Q667472'],
    hechos: [
      { dato: 'La Torre Blanca es una torre fortificada del siglo XVI, principal símbolo de la ciudad y antigua parte de sus murallas bizantinas', fuente: 'wikivoyage:en:Thessaloniki' },
      { dato: 'La plaza de Aristóteles es el punto central de la ciudad y sede de festivales y celebraciones', fuente: 'wikivoyage:en:Thessaloniki' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-salonica-rotonda-san-demetrio',
    nombre: 'Romana y bizantina: de la Rotonda a San Demetrio',
    wiki: 'Arch of Galerius and Rotunda',
    anclas: ['osm:w16156745@0', 'osm:w16156674@0.786', 'osm:w166349818@1', 'osm:w107861242@0.388', 'osm:w1279565223@0.798', 'osm:w200524837@0.624'],
    desde: 'Rotonda de Galerio', hasta: 'Basílica de San Demetrio',
    desc: 'Entre la Rotonda de Galerio y la basílica de San Demetrio: el arco de Galerio, la iglesia de Santa Sofía, la de la Acheiropoietos y el Foro romano.',
    tip: 'El arco de Galerio celebra la victoria de este emperador sobre los persas sasánidas; la iglesia de Santa Sofía se inspira en la de Constantinopla.',
    nombra: ['b:wd-Q1584841', 'b:wd-Q1258082', 'b:wd-Q1568660', 'b:wd-Q1584774', 'b:wd-Q16932289', 'b:wd-Q730019'],
    hechos: [
      { dato: 'El arco triunfal de Galerio se dedicó para celebrar la victoria del tetrarca Galerio sobre los sasánidas', fuente: 'wikivoyage:en:Thessaloniki' },
      { dato: 'Santa Sofía de Salónica se basa en la de Constantinopla y conserva mosaicos del siglo IX', fuente: 'wikivoyage:en:Thessaloniki' },
    ],
    refs: ['Wikivoyage'],
  },
];
