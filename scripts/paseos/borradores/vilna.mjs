// Paseos a pie de Vilna (v58.43). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-vilna-puerta-aurora-ayuntamiento-pilies-catedral',
    nombre: 'De la Puerta de la Aurora a la catedral de Vilna',
    wiki: 'Pilies Street',
    anclas: ['osm:w4870300@0', 'b:wd-Q1539380', 'osm:w132505209@0.258', 'osm:w61148608@0.233', 'b:wd-Q1281237'],
    desde: 'Puerta de la Aurora', hasta: 'Catedral de Vilna',
    desc: 'Entre la Puerta de la Aurora y la catedral: las calles del casco antiguo, la iglesia de San Casimiro, la plaza del ayuntamiento y la calle Pilies.',
    tip: 'La Puerta de la Aurora es la única que queda de las nueve puertas de la antigua muralla; encima hay una capilla con un ícono de la Virgen.',
    nombra: ['osm:w4870300@0', 'b:wd-Q1539380', 'osm:w132505209@0.258', 'b:wd-Q1988894', 'b:wd-Q1281237'],
    hechos: [
      { dato: 'La Puerta de la Aurora es la última que sobrevive de las nueve puertas de la ciudad amurallada y tiene una capilla con un gran ícono de la Virgen pintado en la década de 1620', fuente: 'wikivoyage:en:Vilnius' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-vilna-catedral-santa-ana-uzupis',
    nombre: 'De la catedral a la república bohemia de Užupis',
    wiki: 'Church of St. Anne, Vilnius',
    anclas: ['b:wd-Q1281237', 'osm:w61148608@0.233', 'osm:w5044365@0.736', 'osm:w33011162@0'],
    desde: 'Catedral de Vilna', hasta: 'Užupis',
    desc: 'Entre la catedral y el barrio de Užupis, al otro lado del río: la calle Pilies y la pequeña iglesia gótica de Santa Ana, antes de cruzar a la república bohemia.',
    tip: 'Santa Ana, en estilo gótico flamígero, se terminó hacia 1500 y casi no cambió desde entonces; «Užupis» quiere decir «al otro lado del río».',
    nombra: ['b:wd-Q1281237', 'b:wd-Q1988894', 'osm:w5044365@0.736', 'osm:w33011162@0'],
    hechos: [
      { dato: 'La iglesia de Santa Ana es una pequeña iglesia gótica flamígera, terminada hacia 1500 y poco modificada desde entonces', fuente: 'wikivoyage:en:Vilnius' },
      { dato: '«Užupis» significa «al otro lado del río»; el barrio está en un meandro del río Vilnia', fuente: 'wikivoyage:en:Vilnius' },
    ],
    refs: ['Wikivoyage'],
  },
];
