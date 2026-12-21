// Paseos a pie de Taormina (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-taormina-teatro-corso-umberto',
    nombre: 'Del Teatro Antiguo a la Porta Catania por el Corso Umberto',
    wiki: 'Ancient theatre of Taormina',
    anclas: ['osm:w475240598@0.97', 'b:wd-Q3889942', 'osm:w917545955@0.775', 'osm:w917522213@0.5', 'osm:w44842273@0.132', 'b:wd-osmw1395485530'],
    desde: 'Teatro Antiguo', hasta: 'Porta Catania',
    desc: 'Del teatro griego a la puerta oeste de la ciudad: sigue por la Via Teatro Greco hasta el Palazzo Corvaja y recorre el Corso Umberto, la calle peatonal de Taormina, con la Piazza IX Aprile a mitad de camino, hasta la Porta Catania.',
    tip: 'La Piazza IX Aprile tiene un balcón frente al Mediterráneo y al Etna: es un buen lugar para detenerse a mirar.',
    nombra: ['b:wd-Q747484', 'osm:w475240598', 'b:wd-Q3889942', 'osm:w917522213', 'osm:w42201501', 'b:wd-Q3890050', 'b:wd-osmw1395485530'],
    hechos: [
      { dato: 'El Teatro de Taormina es un teatro griego antiguo', fuente: 'wikidata:Q747484' },
      { dato: 'El Palazzo Corvaja es un palacio medieval del siglo X que levantaron los árabes cuando gobernaban Taormina; su cuerpo principal es una torre árabe y tiene un patio interior con influencia árabe en la arquitectura', fuente: 'wikivoyage:en:Taormina' },
      { dato: 'La Piazza IX Aprile es una plaza con un balcón frente al Mediterráneo y al monte Etna', fuente: 'wikivoyage:en:Taormina' },
      { dato: 'El Palazzo dei Duchi di Santo Stefano está construido en un estilo parecido al de la Badia Vecchia y hoy aloja la Fondazione Mazzullo, con numerosas obras del artista Giuseppe Mazzullo', fuente: 'wikivoyage:en:Taormina' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
