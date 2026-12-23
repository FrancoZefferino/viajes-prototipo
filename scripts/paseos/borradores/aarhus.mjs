// Paseos a pie de Aarhus (v58.42). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-aarhus-catedral-canal-ayuntamiento-aros',
    nombre: 'De la catedral al museo ARoS por el canal y el ayuntamiento',
    wiki: 'ARoS Aarhus Kunstmuseum',
    anclas: ['osm:w496203690@0', 'osm:w89369720@0.584', 'osm:w279054981@0.219', 'osm:w220139689@0.257'],
    desde: 'Catedral de Aarhus', hasta: 'ARoS',
    desc: 'Entre la catedral y el museo ARoS: el canal Aarhus Å junto a Åboulevarden, el ayuntamiento de Arne Jacobsen y Erik Møller, y el museo de arte.',
    tip: 'En ARoS, «Your Rainbow Panorama» es una pasarela circular en la azotea con una vista espléndida de la ciudad a través de los colores.',
    nombra: ['b:wd-Q491260', 'osm:w89369720@0.584', 'b:wd-Q1323311', 'b:wd-Q296962'],
    hechos: [
      { dato: 'El ayuntamiento de Aarhus, de Arne Jacobsen y Erik Møller, es una de las obras destacadas de la arquitectura danesa', fuente: 'wikivoyage:en:Aarhus' },
      { dato: '«Your Rainbow Panorama», en ARoS, es un recorrido circular en la azotea con vista de la ciudad', fuente: 'wikivoyage:en:Aarhus' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-aarhus-catedral-vor-frue-den-gamle-by',
    nombre: 'De la catedral a Den Gamle By, el pueblo museo',
    wiki: 'Den Gamle By',
    anclas: ['osm:w496203690@0', 'osm:w1283250929@0', 'osm:w34028284@0.843'],
    desde: 'Catedral de Aarhus', hasta: 'Den Gamle By',
    desc: 'Entre la catedral y Den Gamle By: la plaza Store Torv, Lille Torv, la iglesia Vor Frue con su cripta de piedra y el pueblo museo de casas antiguas.',
    tip: 'Debajo de la iglesia Vor Frue hay una cripta de hacia 1060, una de las iglesias de piedra más antiguas de Escandinavia.',
    nombra: ['b:wd-Q491260', 'osm:w496203690@0', 'osm:w1283250929@0', 'osm:w1009083733', 'b:wd-Q1186756'],
    hechos: [
      { dato: 'La cripta de la iglesia Vor Frue, construida hacia 1060, es una de las iglesias de piedra más antiguas de Escandinavia', fuente: 'wikivoyage:en:Aarhus' },
      { dato: 'Den Gamle By es un museo al aire libre con 75 edificios daneses originales de 1597 a 1909, con tiendas y casas de comida históricas', fuente: 'wikivoyage:en:Aarhus' },
    ],
    refs: ['Wikivoyage'],
  },
];
