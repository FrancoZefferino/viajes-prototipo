// Paseos a pie de Positano (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-positano-fornillo-collegiata',
    nombre: 'De Fornillo a la Collegiata por la costa de Positano',
    wiki: 'Positano',
    anclas: ['osm:w407484849@0.97', 'b:wd-osmr19540855', 'osm:w997969755', 'b:wd-Q112731257'],
    desde: 'Escaleras de Fornillo', hasta: 'Collegiata de Santa Maria Assunta',
    desc: 'El camino que une las dos playas de Positano: sigue por las escaleras de la Via Fornillo hasta la playa más tranquila, sigue por la Via Positanesi d’America hasta la Spiaggia Grande y llega a la iglesia de Santa Maria Assunta, con su villa romana debajo.',
    tip: 'Debajo de la iglesia hay una villa romana del siglo I que sepultó la erupción del Vesubio del año 79: se descubrió en 2003 y abrió al público en 2018.',
    nombra: ['osm:w407484849', 'b:wd-osmr19540855', 'osm:w997969755', 'b:wd-osmw147039603', 'b:wd-Q112731257', 'b:wd-osmn11919602573'],
    hechos: [
      { dato: 'Fornillo es la más chica de las dos playas de Positano: más retirada y tranquila, con cuatro bares sobre la orilla y sin tráfico de ferris; se llega por escaleras desde la gruta de arriba o por un sendero desde la Spiaggia Grande', fuente: 'wikivoyage:en:Positano' },
      { dato: 'La Spiaggia Grande es la playa principal y el puerto de los ferris: el centro de la actividad de Positano', fuente: 'wikivoyage:en:Positano' },
      { dato: 'La Collegiata di Santa Maria Assunta es una de las atracciones más famosas de Positano y guarda la Madonna di Positano, un famoso icono bizantino del siglo XIII', fuente: 'wikivoyage:en:Positano' },
      { dato: 'Debajo de la iglesia está el museo de una villa romana lujosa del siglo I d. C., que quedó enterrada por la erupción del Vesubio del año 79; la descubrieron en 2003 durante unas obras tras una inundación y abrió al público en 2018', fuente: 'wikivoyage:en:Positano' },
    ],
    refs: ['Wikivoyage'],
  },
];
