// Paseos a pie de St Andrews (v58.41). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-standrews-museo-golf-castillo-catedral',
    nombre: 'Del museo del golf a la catedral pasando por el castillo',
    wiki: 'St Andrews Castle',
    anclas: ['osm:w380097074@0.91', 'osm:w26809978@0.489', 'osm:w4329655@0.091', 'osm:w36777379@0.434'],
    desde: 'Museo del golf', hasta: 'Catedral de St Andrews',
    desc: 'Entre el museo del golf, junto a la cancha, y las ruinas de la catedral de St Andrews: el monumento a los mártires, la costa por The Scores y el castillo sobre el mar.',
    tip: 'La catedral se construyó entre 1158 y 1318 y fue la principal iglesia católica de Escocia antes de la Reforma; hoy quedan las ruinas.',
    nombra: ['b:wd-Q2925727', 'b:wd-osmn2696410145', 'b:wd-Q2287936', 'b:wd-Q2361738'],
    hechos: [
      { dato: 'La catedral de St Andrews se construyó entre 1158 y 1318, fue la principal iglesia católica de Escocia antes de la Reforma y quedó en ruinas tras ser saqueada', fuente: 'wikivoyage:en:St Andrews' },
      { dato: 'El museo del golf está junto a la cancha donde se codificó el deporte', fuente: 'wikivoyage:en:St Andrews' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-standrews-capilla-san-salvator-puerto',
    nombre: 'De la capilla de St Salvator al puerto de St Andrews',
    wiki: 'St Andrews Cathedral',
    anclas: ['osm:w219043731@0.291', 'osm:w25903254@0.113', 'osm:w131302564@0.877'],
    desde: 'Capilla de St Salvator', hasta: 'Puerto de St Andrews',
    desc: 'Entre la capilla de St Salvator, en la universidad, y el puerto de St Andrews: North Street, la calle The Pends y el costado de las ruinas de la catedral, hasta llegar al puerto.',
    tip: 'El patio de St Salvator\'s, de origen medieval, se reconstruyó en el siglo XIX en estilo jacobino; hoy lo ocupan varios departamentos de la universidad.',
    nombra: ['b:wd-osmw232554691', 'b:wd-osmw264501062', 'b:wd-Q2361738'],
    hechos: [
      { dato: 'El St Salvator\'s Quad, de origen medieval, se reconstruyó en estilo jacobino en el siglo XIX y allí funcionan varios departamentos académicos', fuente: 'wikivoyage:en:St Andrews' },
    ],
    refs: ['Wikivoyage'],
  },
];
