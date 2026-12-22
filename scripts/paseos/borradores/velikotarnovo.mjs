// Paseos a pie de Veliko Tarnovo (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-velikotarnovo-samovodska-charshiya-tsarevets',
    nombre: 'Veliko Tarnovo: de la Samovodska Charshiya a la plaza Tsar Asen',
    wiki: 'Tsarevets (fortress)',
    anclas: ['osm:w157764321@0.1', 'osm:w157764321@0.9', 'osm:w1530610049@0.2', 'osm:w186968386@0.5', 'osm:w288796901@0.5', 'osm:w255330762@0.5'],
    desde: 'Samovodska Charshiya', hasta: 'Plaza Tsar Asen I',
    desc: 'Desde la Samovodska Charshiya, la calle empedrada de los artesanos, por el casco antiguo que se arma sobre las curvas del río Yantra, hasta la plaza Tsar Asen I, camino a la fortaleza de Tsarevets.',
    tip: 'La Samovodska Charshiya, restaurada en los años 80, tiene talleres de cerámica, talla en madera y otros oficios: dejate un rato para mirar.',
    nombra: ['osm:n2608854515'],
    hechos: [
      { dato: 'La Samovodska Charshiya es una calle empedrada de la década de 1860, restaurada en los años 80, con talleres de cerámica, talla y oficios', fuente: 'wikivoyage:en:Veliko Tarnovo' },
      { dato: 'El casco antiguo está sobre colinas alrededor de las curvas del río Yantra y Tsarevets fue la fortaleza principal del Segundo Imperio búlgaro', fuente: 'wikivoyage:en:Veliko Tarnovo' },
    ],
    refs: ['Wikivoyage'],
  },
];
