// Paseos a pie de Antibes (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: el Fort Carré (no se llega por vías con nombre que el servicio de rutas a pie vea: el ancla queda lejos de la traza o el rodeo supera el máximo; hacerlo pediría un límite más flojo y no se hizo).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-antibes-vauban-massena-picasso-arqueologia',
    nombre: 'Antibes: del Port Vauban al Musée Picasso y al de Arqueología',
    wiki: 'Musée Picasso (Antibes)',
    anclas: ['wd:Q3398409', 'osm:w5177131@0.5', 'b:wd-Q1368360', 'b:wd-osmw68074824'],
    desde: 'Port Vauban', hasta: 'Musée d\'Archéologie',
    desc: 'El paseo va del Port Vauban, el puerto de Antibes, por el Cours Masséna, en el casco antiguo, hasta el Musée Picasso, junto a la catedral y al mar, y sigue hasta el Musée d\'Archéologie.',
    tip: 'El Musée Picasso está donde vivió el pintor, sobre el mar.',
    nombra: ['wd:Q3398409', 'osm:w5177131@0.5', 'b:wd-Q2942253', 'b:wd-Q1368360', 'b:wd-osmw68074824'],
    hechos: [
      { dato: 'Hacia el siglo XI Antibes era una villa feudal; en 1384 pasó a manos de la familia Grimaldi, como garantía de un préstamo que el Papa no pudo devolver', fuente: 'wikivoyage:en:Antibes' },
      { dato: 'El Musée Picasso está en el lugar donde vivió el pintor, sobre el mar; tiene algunas obras escogidas, platos pintados y un jardín de esculturas', fuente: 'wikivoyage:en:Antibes' },
    ],
    refs: ['Wikivoyage'],
  },
];
