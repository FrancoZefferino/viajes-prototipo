// Paseos a pie de Malmö (v58.42). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-malmo-stortorget-kungsparken-castillo',
    nombre: 'De Stortorget al castillo de Malmöhus por Kungsparken',
    wiki: 'Malmö Castle',
    anclas: ['osm:w52074963@0', 'osm:w1037913216@0.557', 'osm:w4640810@0.496', 'osm:w28289467@0.349'],
    desde: 'Stortorget', hasta: 'Castillo de Malmöhus',
    desc: 'Entre Stortorget y el castillo de Malmöhus: la plaza Lilla Torg, rodeada de restaurantes con mesas afuera, y el parque Kungsparken, de estilo inglés.',
    tip: 'En el centro de Stortorget está la estatua del rey Carlos X Gustavo, que le quitó la ciudad a los daneses; el ayuntamiento es de 1546.',
    nombra: ['b:wd-Q8711309', 'b:wd-Q10561806', 'b:wd-Q1810918', 'b:wd-Q59032'],
    hechos: [
      { dato: 'En el centro de Stortorget hay una estatua del rey Carlos X Gustavo, que sacó la ciudad del dominio danés, y el ayuntamiento, de 1546, está al este de la plaza', fuente: 'wikivoyage:en:Malmö' },
      { dato: 'Lilla Torg está rodeada de restaurantes con mesas al aire libre, y Kungsparken, junto al castillo, se trazó hacia 1870 inspirado en el jardín inglés', fuente: 'wikivoyage:en:Malmö' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-malmo-gustav-adolfs-san-pedro-moderna',
    nombre: 'Por el centro viejo: de Gustav Adolfs torg al museo moderno',
    wiki: 'St. Peter\'s Church, Malmö',
    anclas: ['osm:w149768768@0.828', 'osm:w52074963@0', 'osm:w4642579@1', 'osm:w680765644@0.288'],
    desde: 'Gustav Adolfs torg', hasta: 'Moderna Museet',
    desc: 'Entre Gustav Adolfs torg y el Moderna Museet, en Ola Billgrens plats: la plaza Stortorget, la iglesia de San Pedro y las calles del casco viejo hacia el este.',
    tip: 'Gustav Adolfs torg es una plaza rodeada en tres lados por edificios con comercios; en su lado sur hay un cementerio.',
    nombra: ['b:wd-Q8711309', 'b:wd-Q2756744', 'b:wd-Q1718267'],
    hechos: [
      { dato: 'Gustav Adolfs torg está rodeada en tres de sus lados por edificios con tiendas, y en el lado sur hay un cementerio', fuente: 'wikivoyage:en:Malmö' },
    ],
    refs: ['Wikivoyage'],
  },
];
