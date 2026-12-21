// Paseos a pie de Toulouse (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-toulouse-sernin-taur-capitole-daurade',
    nombre: 'Toulouse: de Saint-Sernin al Capitole y la Daurade por la Rue du Taur',
    wiki: 'Basilica of Saint-Sernin, Toulouse',
    anclas: ['b:wd-Q1010268', 'osm:w8590239@0.692', 'b:wd-Q3390578', 'osm:w5150673@0.5', 'b:wd-Q2887166'],
    desde: 'Basílica de Saint-Sernin', hasta: 'Notre-Dame de la Daurade',
    desc: 'El paseo une la basílica de Saint-Sernin y el Musée Saint-Raymond con la Place du Capitole por la Rue du Taur y sigue por la Rue Saint-Rome hasta Notre-Dame de la Daurade.',
    tip: 'El Capitole alberga el ayuntamiento y el teatro principal de la ciudad.',
    nombra: ['b:wd-Q1010268', 'b:wd-Q1376', 'b:wd-Q3390578', 'wd:Q2351013', 'b:wd-Q2887166'],
    hechos: [
      { dato: 'La basílica de Saint-Sernin, de ladrillo rojo y de los siglos XI y XII, puede ser la mayor construcción románica del mundo, en parte porque era una parada importante del camino de peregrinación a Santiago', fuente: 'wikivoyage:en:Toulouse' },
      { dato: 'El Musée Saint-Raymond es un museo arqueológico con piezas romanas de los alrededores de Toulouse y la mayor colección de bustos romanos hallados en Francia', fuente: 'wikivoyage:en:Toulouse' },
      { dato: 'El Capitole es un edificio neoclásico de ladrillo rojo que domina la plaza peatonal principal y alberga el ayuntamiento y el teatro principal de la ciudad', fuente: 'wikivoyage:en:Toulouse' },
      { dato: 'Notre-Dame de la Daurade se fundó en el año 410 como templo pagano de Apolo y se demolió en 1761; el edificio neoclásico actual se terminó en 1883', fuente: 'wikivoyage:en:Toulouse' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-toulouse-pont-neuf-assezat-augustins-rue-de-metz',
    nombre: 'Toulouse: del Pont Neuf a los Augustins por Assézat y la Rue de Metz',
    wiki: 'Musée des Augustins',
    anclas: ['wd:Q1460090', 'b:wd-osmr216048', 'b:wd-Q2711480', 'osm:w1394137361@0.9'],
    desde: 'Pont Neuf', hasta: 'Rue de Metz',
    desc: 'El paseo va del Pont Neuf al Hôtel d\'Assézat y al Musée des Augustins, y sigue por la Rue de Metz hacia la catedral de Saint-Étienne, donde termina.',
    tip: 'El Musée des Augustins rodea dos claustros muy agradables.',
    nombra: ['wd:Q1460090', 'b:wd-osmr216048', 'b:wd-Q2711480', 'b:wd-Q2737833'],
    hechos: [
      { dato: 'El Hôtel d\'Assézat es una gran mansión renacentista del siglo XVI, construida para un rico comerciante; hoy alberga la colección de arte personal de Georges Bemberg', fuente: 'wikivoyage:en:Toulouse' },
      { dato: 'El Musée des Augustins es un museo de bellas artes en un antiguo monasterio agustino, que rodea dos claustros', fuente: 'wikivoyage:en:Toulouse' },
      { dato: 'La catedral de Saint-Étienne es en parte gótica y en parte una mezcla desordenada: los constructores medievales empezaron una iglesia, la abandonaron y empezaron otra, y se fueron sumando secciones sin partir de un terreno limpio', fuente: 'wikivoyage:en:Toulouse' },
    ],
    refs: ['Wikivoyage'],
  },
];
