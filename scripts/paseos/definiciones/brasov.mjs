// Paseos a pie de Brașov (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-brasov-plaza-del-consejo-schei',
    nombre: 'De la plaza del Consejo al barrio de Schei',
    wiki: 'Biserica Neagră',
    anclas: ['osm:w1393267066@0', 'osm:w263804214@0.64', 'osm:w271473113@0.958', 'osm:w218742640@0.464'],
    desde: 'Plaza del Consejo', hasta: 'Iglesia de San Nicolás',
    desc: 'Entre la plaza del Consejo y la iglesia de San Nicolás, en Schei: la Iglesia Negra y la puerta Schei, la salida de la ciudad amurallada hacia el viejo barrio.',
    tip: 'La puerta Schei, de 1828, reemplazó a la de Santa Catalina, por la que apenas pasaba un caballo con su carro.',
    nombra: ['b:wd-Q4684917', 'b:wd-Q910124', 'b:wd-Q1086906'],
    hechos: [
      { dato: 'La vieja puerta de Santa Catalina, por la que apenas pasaba un caballo con carro, fue reemplazada en 1828 por la puerta Schei, más ancha', fuente: 'wikivoyage:en:Brașov' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-brasov-murallas-bastiones',
    nombre: 'Por detrás de las murallas: de bastión a bastión',
    wiki: 'Biserica Neagră',
    anclas: ['osm:w560351349@0.733', 'osm:w271473113@0.958', 'osm:w37576369@1'],
    desde: 'Bastión Graft', hasta: 'Bastión de los Tejedores',
    desc: 'Entre el bastión Graft y el bastión de los Tejedores, por fuera y junto a las murallas: la puerta Schei y el costado de la ciudad vieja al pie del monte Tâmpa.',
    tip: 'El bastión de los Tejedores es el mejor conservado de la ciudad amurallada y guarda una gran maqueta de la Brașov del siglo XVII.',
    nombra: ['b:wd-osmw270789372', 'b:wd-osmw37576374'],
    hechos: [
      { dato: 'El bastión de los Tejedores es el mejor conservado de la ciudad amurallada y tiene un museo con una maqueta de la Brașov del siglo XVII', fuente: 'wikivoyage:en:Brașov' },
    ],
    refs: ['Wikivoyage'],
  },
];
