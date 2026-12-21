// Paseos a pie de Aviñón (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: el parque del Rocher des Doms (la bajada al puente da un rodeo de más de 3 veces la línea recta y el recorrido repite el 11 %; hacerlo pediría un límite más flojo y no se cambió).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-avinon-lambert-calvet-papas-puente',
    nombre: 'Aviñón: de la Collection Lambert al Pont Saint-Bénézet',
    wiki: 'Pont Saint-Bénézet',
    anclas: ['b:wd-osmw83774997', 'b:wd-Q1142988', 'osm:r8516861', 'b:wd-Q143463', 'b:wd-Q284444'],
    desde: 'Collection Lambert', hasta: 'Pont Saint-Bénézet',
    desc: 'El paseo cruza el casco antiguo de Aviñón: de la Collection Lambert y el Musée Calvet a la Place de l\'Horloge, el Palais des Papes y el Pont Saint-Bénézet, junto al Ródano.',
    tip: 'La canción «Sur le pont d\'Avignon» habla de este puente, que es demasiado angosto para bailar.',
    nombra: ['b:wd-osmw83774997', 'b:wd-Q1142988', 'osm:r8516861', 'b:wd-Q143463', 'b:wd-Q284444'],
    hechos: [
      { dato: 'La Collection Lambert es un museo de arte contemporáneo que nació de la colección de Yvon Lambert', fuente: 'wikivoyage:en:Avignon' },
      { dato: 'El Musée Calvet es un museo de bellas artes con obras de los siglos XV a XX, instalado en una mansión del siglo XVIII', fuente: 'wikivoyage:en:Avignon' },
      { dato: 'El Palais des Papes es el palacio donde gobernaron los papas de Aviñón; casi todo el arte de su interior, estatuas y frescos, se destruyó durante la Revolución Francesa', fuente: 'wikivoyage:en:Avignon' },
      { dato: 'El puente Saint-Bénézet es un puente medieval en ruinas; según la leyenda lo construyó un pastor, Benezet, inspirado por ángeles, y su capilla sigue en la parte que se conserva; de sus 22 arcos originales quedan 4', fuente: 'wikivoyage:en:Avignon' },
      { dato: 'La canción «Sur le pont d\'Avignon» alude a este puente, que es demasiado angosto para bailar', fuente: 'wikivoyage:en:Avignon' },
    ],
    refs: ['Wikivoyage'],
  },
];
