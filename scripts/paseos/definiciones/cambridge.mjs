// Paseos a pie de Cambridge (v58.40). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-cambridge-colleges-kings-backs',
    nombre: 'Los colleges: de la Iglesia Redonda a The Backs',
    wiki: 'King\'s College Chapel, Cambridge',
    anclas: ['osm:w9042753@0.935', 'osm:w169496345@0.719', 'osm:w5094873@0.839', 'osm:w3993048@0.681', 'osm:w143469263@0.864', 'osm:w53601936@0.053', 'osm:w1243707570@0.366'],
    desde: 'Iglesia Redonda', hasta: 'Garret Hostel Lane',
    desc: 'Entre la Iglesia Redonda y los puentes de The Backs, por las calles de los colleges: St John\'s, Trinity Street, la capilla del King\'s College y el Puente Matemático de Queens\'.',
    tip: 'Del Puente Matemático se cuenta que lo diseñó Isaac Newton sin usar clavos, pero es un mito; The Backs son los jardines junto al río, detrás de los colleges.',
    nombra: ['b:wd-Q12060465', 'wd:Q691283', 'osm:w5094873@0.839', 'b:wd-Q1263246', 'b:wd-Q2980588', 'osm:r1999158', 'osm:w1243707570@0.366'],
    hechos: [
      { dato: 'Del Puente Matemático de Queens\' se dice que lo diseñó Isaac Newton sin clavos, pero es un mito', fuente: 'wikivoyage:en:Cambridge' },
      { dato: 'The Backs son los jardines junto al río detrás de varios colleges', fuente: 'wikivoyage:en:Cambridge' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-cambridge-cam-jesus-green-midsummer',
    nombre: 'Por la orilla del Cam: de Magdalene Bridge al Museo de Tecnología',
    wiki: 'Jesus Green',
    anclas: ['osm:w3992970@0', 'osm:n612997462', 'osm:w30163294@0.905', 'osm:w24493041@0.298'],
    desde: 'Magdalene Bridge', hasta: 'Museo de Tecnología',
    desc: 'Entre el Magdalene Bridge y el Museo de Tecnología de Cambridge, por la orilla del río Cam: Jesus Green, la esclusa de Jesus Lock y la pradera de Midsummer Common.',
    tip: 'El Museo de Tecnología ocupa la antigua estación de bombeo de aguas residuales de la ciudad y conserva máquinas de vapor y de gas que funcionan.',
    nombra: ['osm:w3992970@0', 'b:wd-Q6188164', 'osm:n612997462', 'osm:w30163294@0.905', 'b:wd-Q5025483'],
    hechos: [
      { dato: 'Jesus Green es un parque junto a Midsummer Common, cerca del centro', fuente: 'wikivoyage:en:Cambridge' },
      { dato: 'El Museo de Tecnología está en la antigua estación de bombeo de aguas residuales y tiene bombas de vapor y gas en funcionamiento', fuente: 'wikivoyage:en:Cambridge' },
    ],
    refs: ['Wikivoyage'],
  },
];
