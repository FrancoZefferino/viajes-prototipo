// Paseos a pie de Copenhague (v58.43). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-copenhague-nyhavn-amalienborg-sirenita',
    nombre: 'De Nyhavn a la Sirenita, pasando por Amalienborg',
    wiki: 'Nyhavn',
    anclas: ['osm:w1702965@0.556', 'osm:w27359110@0.917', 'osm:w179625022@0.406', 'osm:w3993156@0.692', 'osm:w3993159@0.413'],
    desde: 'Nyhavn', hasta: 'La Sirenita',
    desc: 'Entre Nyhavn y la estatua de la Sirenita: las casas de colores del canal, la Iglesia de Mármol, las cuatro mansiones de Amalienborg y la fuente de Gefion.',
    tip: 'La Sirenita, obra de Edvard Eriksen colocada en 1913, está inspirada en el cuento de Andersen; es una de las estatuas más fotografiadas.',
    nombra: ['osm:w1702965@0.556', 'osm:w27359110@0.917', 'osm:w179625022@0.406', 'b:wd-Q952817', 'osm:w3993159@0.413', 'b:wd-Q1321231'],
    hechos: [
      { dato: 'La Sirenita fue diseñada por Edvard Eriksen y se colocó en 1913; es de las estatuas más fotografiadas del mundo', fuente: 'wikivoyage:en:Copenhagen/Østerbro' },
      { dato: 'Amalienborg son cuatro mansiones clásicas iguales, cada una hacia un patio octogonal, y es la residencia real', fuente: 'wikivoyage:en:Copenhagen/Indre By' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-copenhague-ayuntamiento-stroget-rosenborg',
    nombre: 'De la plaza del Ayuntamiento al castillo de Rosenborg',
    wiki: 'Rosenborg Castle',
    anclas: ['osm:w921232748@1', 'osm:w1794681@0.845', 'osm:w1069403461@0.151', 'osm:w1069419448@0.215'],
    desde: 'Plaza del Ayuntamiento', hasta: 'Castillo de Rosenborg',
    desc: 'Entre la plaza del Ayuntamiento y el castillo de Rosenborg: la calle peatonal Strøget, la plaza Amagertorv, la Torre Redonda y los jardines del rey, Kongens Have.',
    tip: 'Kongens Have, junto a Rosenborg, es el parque más concurrido de la ciudad: ideal para sentarse en el césped o hacer un picnic.',
    nombra: ['b:wd-Q2010247', 'b:wd-Q4572749', 'osm:w1069403461@0.151', 'b:wd-Q206101', 'b:wd-Q1140534'],
    hechos: [
      { dato: 'Kongens Have, junto a Rosenborg, es el parque más concurrido de la ciudad y un lugar para pasear o hacer picnic', fuente: 'wikivoyage:en:Copenhagen/Indre By' },
      { dato: 'Rosenborg es una antigua residencia real, un castillo renacentista con foso que hoy es museo', fuente: 'wikivoyage:en:Copenhagen/Indre By' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-copenhague-christiansborg-christianshavn-christiania',
    nombre: 'Del palacio de Christiansborg a la Christiania',
    wiki: 'Christiansborg Palace',
    anclas: ['osm:w25992656@0.663', 'osm:w1111604187@0.982', 'osm:w108849012@0.016', 'osm:w8123039@0.441', 'osm:w88456634@0.067'],
    desde: 'Palacio de Christiansborg', hasta: 'Christiania',
    desc: 'Entre el palacio de Christiansborg y la ciudad libre de Christiania, cruzando el puerto: el barrio de Christianshavn, con sus canales y la iglesia de Nuestro Salvador.',
    tip: 'Christiansborg reúne en un mismo edificio los tres poderes de Dinamarca: el ejecutivo, el legislativo y el judicial.',
    nombra: ['osm:w25992656@0.663', 'osm:w8123039@0.441', 'b:wd-Q202206', 'wd:Q29157'],
    hechos: [
      { dato: 'Christiansborg, terminado en 1928, alberga en un solo edificio los poderes ejecutivo, legislativo y judicial de Dinamarca', fuente: 'wikivoyage:en:Copenhagen/Indre By' },
      { dato: 'Christiania comenzó como una colonia hippie en los años 70 y tiene sus propias reglas dentro de Copenhague', fuente: 'wikivoyage:es:Copenhague' },
    ],
    refs: ['Wikivoyage'],
  },
];
