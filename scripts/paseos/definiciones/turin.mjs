// Paseos a pie de Turín (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: Porta Palatina y la catedral (de la catedral a la Piazza Castello el recorrido a pie da una vuelta mayor que el límite: el Palazzo Reale corta el paso).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-turin-via-po-gran-madre',
    nombre: 'De la Piazza Castello a la Gran Madre por la Via Po',
    wiki: 'Gran Madre di Dio, Turin',
    anclas: ['b:wd-Q3902175', 'osm:w1171577489@0.115', 'b:wd-Q3902364', 'b:wd-Q3908055', 'b:wd-Q868498'],
    desde: 'Piazza Castello', hasta: 'Gran Madre di Dio',
    desc: 'Del corazón monárquico de la ciudad al río: sale de la Piazza Castello, junto al Palazzo Madama, sigue por la Via Po bajo sus arcadas hasta la Piazza Vittorio Veneto y cruza el puente Vittorio Emanuele I hasta la iglesia de la Gran Madre di Dio.',
    tip: 'La Gran Madre di Dio queda al fondo de la Via Po: conviene mirarla de frente desde el puente.',
    nombra: ['b:wd-Q3902175', 'b:wd-Q19826', 'osm:w1171577489@0.115', 'b:wd-Q3902364', 'b:wd-Q3908055', 'b:wd-Q868498'],
    hechos: [
      { dato: 'La Piazza Castello es tan grande que un palacio entero ocupa su centro: el Palazzo Madama, que aloja el Museo de Arte Antiguo', fuente: 'wikivoyage:en:Turin' },
      { dato: 'La Via Po es una de las líneas de arcadas que salen de la Piazza Castello hacia la Piazza Vittorio Veneto y el río Po', fuente: 'wikivoyage:en:Turin' },
      { dato: 'La Gran Madre di Dio es un pequeño panteón neoclásico al final del puente Vittorio Emanuele I; se levantó para celebrar la derrota de Napoleón y el regreso de la monarquía de Saboya en 1814, y se terminó en 1831', fuente: 'wikivoyage:en:Turin' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-turin-via-roma',
    nombre: 'De la Piazza Castello a la estación Porta Nuova por la Via Roma',
    wiki: 'Piazza San Carlo',
    anclas: ['b:wd-Q3902175', 'b:wd-Q3902294', 'b:wd-Q3902167'],
    desde: 'Piazza Castello', hasta: 'Piazza Carlo Felice',
    desc: 'Por la calle peatonal más elegante de Turín: sale de la Piazza Castello, sigue por la Via Roma bajo sus arcadas, pasa por la Piazza San Carlo y termina en la Piazza Carlo Felice, frente a la estación Porta Nuova.',
    tip: 'En la Piazza San Carlo, a un costado, el Palazzo Turinetti di Pertengo aloja la Galleria d’Italia, un museo que muestra sobre todo fotografía.',
    nombra: ['b:wd-Q3902175', 'b:wd-Q19826', 'osm:w1393015522@0.674', 'b:wd-Q3902294', 'osm:w22907794@0.917', 'b:wd-Q3902167'],
    hechos: [
      { dato: 'La Piazza Castello es tan grande que un palacio entero ocupa su centro: el Palazzo Madama, que aloja el Museo de Arte Antiguo; de ahí sale hacia el sur la Via Roma, la calle principal de compras', fuente: 'wikivoyage:en:Turin' },
      { dato: 'La Via Roma es la calle peatonal elegante con arcadas que va de la Piazza Castello a la estación Porta Nuova, con marcas de lujo y cadenas baratas', fuente: 'wikivoyage:en:Turin' },
      { dato: 'La Piazza San Carlo está a mitad de camino sobre la Via Roma; en su lado oeste está el Palazzo Turinetti di Pertengo, que aloja la Galleria d’Italia, un museo que muestra sobre todo fotografía', fuente: 'wikivoyage:en:Turin' },
      { dato: 'Porta Nuova es la estación principal de Turín y la más cercana al centro de la ciudad; la oficina de información turística de la Piazza Carlo Felice queda frente a ella', fuente: 'wikivoyage:en:Turin' },
    ],
    refs: ['Wikivoyage'],
  },
];
