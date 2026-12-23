// Paseos a pie de Kutná Hora (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-kutnahora-santa-barbara-patio-italiano',
    nombre: 'De Santa Bárbara al Patio Italiano por el casco antiguo',
    wiki: 'St. Barbara\'s Church, Kutná Hora',
    anclas: ['osm:w62195464@1', 'osm:w62195464@0.561', 'osm:w119086958@0.781', 'osm:w191509788@0.271', 'osm:w546083243@0.461'],
    desde: 'Santa Bárbara', hasta: 'Patio Italiano',
    desc: 'Entre la iglesia de Santa Bárbara y el Patio Italiano: la calle Barborská, la galería GASK, el museo de la plata, la fuente de piedra y las calles del casco antiguo.',
    tip: 'En Hrádek, el museo checo de la plata, empiezan las visitas a las antiguas minas, inundadas en la Edad Media.',
    nombra: ['b:wd-Q913185', 'osm:w62195464@0.561', 'b:wd-osmn1786225132', 'b:wd-Q11084250', 'b:wd-Q12027820', 'b:wd-Q1087662'],
    hechos: [
      { dato: 'El museo checo de la plata, en Hrádek, es el punto de partida de las visitas a las minas, que se inundaron en la Edad Media', fuente: 'wikivoyage:en:Kutná Hora' },
      { dato: 'Las obras de Santa Bárbara empezaron hacia 1380 con el taller de Peter Parler, autor de la catedral de San Vito de Praga', fuente: 'wikivoyage:en:Kutná Hora' },
      { dato: 'El Patio Italiano fue casa de la moneda y residencia real', fuente: 'wikivoyage:en:Kutná Hora' },
    ],
    refs: ['Wikivoyage'],
  },
];
