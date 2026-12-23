// Paseos a pie de Miconos (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-mikonos-museo-arqueologico-molinos',
    nombre: 'Chora: del museo a los molinos de viento',
    wiki: 'Church of Panagia Paraportiani',
    anclas: ['osm:w1021196866@0', 'osm:w101049311@0.409', 'osm:w100552341@0'],
    desde: 'Museo Arqueológico', hasta: 'Molinos de viento',
    desc: 'Entre el museo arqueológico y los molinos de viento, por Chora: el puerto, la iglesia de Panagia Paraportiani y las casas de la Pequeña Venecia sobre el mar.',
    tip: 'La Paraportiani, iglesia encalada cuyo edificio data de 1425 y no se terminó hasta el siglo XVII, es la más fotografiada de la isla.',
    nombra: ['b:wd-Q4785417', 'b:wd-Q3669454', 'b:wd-osmw299878763'],
    hechos: [
      { dato: 'La iglesia de Panagia Paraportiani tiene un edificio de 1425, completado recién en el siglo XVII, y es la más fotografiada de Miconos', fuente: 'wikivoyage:es:Mykonos' },
      { dato: 'La Pequeña Venecia es un barrio sobre el mar con casas medievales de dos y tres pisos', fuente: 'wikivoyage:es:Mykonos' },
    ],
    refs: ['Wikivoyage'],
  },
];
