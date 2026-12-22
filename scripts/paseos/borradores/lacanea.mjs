// Paseos a pie de La Canea (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-lacanea-splantzia-puerto-firkas',
    nombre: 'La Canea: de Splantzia al puerto veneciano',
    wiki: 'Church of St. Nicholas, Chania',
    anclas: ['osm:w125938418@0.299', 'osm:w25635988@0.535', 'osm:w158554226@0.547', 'osm:w8162909@0.173', 'osm:w193401732@0.044', 'osm:w95852037@0.764', 'osm:w1069616183'],
    desde: 'Iglesia de Agios Nikolaos', hasta: 'Fuerte Firkas',
    desc: 'Entre la iglesia de Agios Nikolaos, en Splantzia, y el fuerte Firkas: el mercado, la catedral, la mezquita de Küçük Hasan y el puerto viejo veneciano.',
    tip: 'La mezquita de Küçük Hasan, sobre el puerto, también se conoce como la mezquita de los Jenízaros.',
    nombra: ['b:wd-Q10300170', 'b:wd-Q21476554', 'b:wd-Q4426043', 'b:wd-Q4292348', 'osm:w1069616183'],
    hechos: [
      { dato: 'La mezquita de Küçük Hasan Pasha, junto al puerto, se conoce como la mezquita de los Jenízaros', fuente: 'wikivoyage:en:Chania' },
      { dato: 'La ciudad conserva un ambiente que refleja su pasado veneciano y turco', fuente: 'wikivoyage:en:Chania' },
    ],
    refs: ['Wikivoyage'],
  },
];
