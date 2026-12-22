// Paseos a pie de Saranda (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-saranda-mezquita-sinagoga-paseo-maritimo',
    nombre: 'Saranda: de la mezquita a la peatonal junto al mar',
    wiki: 'Saranda Mosque',
    anclas: ['b:wd-Q140428140', 'b:wd-Q29217777', 'b:wd-osmn6870927701', 'osm:w187356904@0', 'osm:w187356904@0.95'],
    desde: 'Mezquita de Saranda', hasta: 'Final de la peatonal Naim Frashëri',
    desc: 'Desde la mezquita, por los restos de la sinagoga del siglo V y el museo arqueológico, con su mosaico romano, hasta la peatonal Naim Frashëri, que sigue la costa junto a la playa.',
    tip: 'Saranda mira de frente a la isla griega de Corfú: desde la costanera se la ve del otro lado del mar Jónico.',
    nombra: ['b:wd-Q140428140', 'b:wd-Q29217777', 'b:wd-osmn6870927701'],
    hechos: [
      { dato: 'Hay ruinas de una sinagoga del siglo V y un museo arqueológico con un mosaico romano conservado en su lugar', fuente: 'wikivoyage:en:Sarandë' },
      { dato: 'Saranda está frente a la isla griega de Corfú, sobre el mar Jónico', fuente: 'wikivoyage:en:Sarandë' },
    ],
    refs: ['Wikivoyage'],
  },
];
