// Paseos a pie de Rodas (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-rodas-palacio-juderia',
    nombre: 'La ciudad medieval de Rodas: de los Caballeros a la Judería',
    wiki: 'Medieval City of Rhodes',
    anclas: ['osm:w64989796@0.698', 'osm:w243565422@0.543', 'osm:w23915006@0.655', 'osm:w122738943@0.867', 'osm:w24395310@0.233'],
    desde: 'Palacio del Gran Maestro', hasta: 'Sinagoga Kahal Shalom',
    desc: 'Entre el palacio del Gran Maestro y la sinagoga Kahal Shalom: la calle de los Caballeros, el museo arqueológico y la plaza Hipócrates.',
    tip: 'El casco medieval de Rodas, patrimonio mundial, es una de las ciudades medievales mejor conservadas y más extensas de Europa.',
    nombra: ['b:wd-Q931371', 'osm:w243565422@0.543', 'b:wd-Q4785432', 'osm:w122738943@0.867', 'b:wd-Q2920386'],
    hechos: [
      { dato: 'El casco antiguo de Rodas es patrimonio de la UNESCO y una de las ciudades medievales mejor conservadas y más extensas de Europa', fuente: 'wikivoyage:en:Rhodes (city)' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-rodas-acuario-mandraki-puerta-libertad',
    nombre: 'Junto a Mandraki: del acuario a la puerta de la Libertad',
    wiki: 'Aquarium of Rhodes',
    anclas: ['osm:w27114518@0', 'osm:w27122622@0.304', 'osm:w275838118@0.858', 'osm:w922099916@1', 'osm:w207078262'],
    desde: 'Acuario de Rodas', hasta: 'Puerta de la Libertad',
    desc: 'Entre el acuario y la puerta de la Libertad, junto al puerto de Mandraki: la mezquita de Murat Reis, el palacio del Gobernador y la iglesia de la Anunciación.',
    tip: 'Rodas es famosa por haber tenido el Coloso, una de las siete maravillas del mundo antiguo.',
    nombra: ['b:wd-Q31833', 'b:wd-Q115735894', 'b:wd-Q17638004', 'b:wd-Q17624292', 'osm:w207078262'],
    hechos: [
      { dato: 'Rodas es famosa como el antiguo sitio del Coloso, una de las siete maravillas del mundo antiguo', fuente: 'wikivoyage:en:Rhodes (city)' },
    ],
    refs: ['Wikivoyage'],
  },
];
