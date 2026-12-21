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
    desc: 'Entre la basílica de Saint-Sernin, con el Musée Saint-Raymond, y Notre-Dame de la Daurade, el paseo pasa por la Rue du Taur, la Place du Capitole, con el Capitole, y la Rue Saint-Rome.',
    tip: 'El Capitole alberga el ayuntamiento y el teatro principal de la ciudad.',
    nombra: ['b:wd-Q1010268', 'b:wd-Q1376', 'b:wd-Q3390578', 'wd:Q2351013', 'b:wd-Q2887166'],
    hechos: [
      { dato: 'La basílica de Saint-Sernin, de ladrillo rojo y de los siglos XI y XII, es una de las mayores construcciones románicas, en parte porque era una parada importante del camino de peregrinación a Santiago', fuente: 'wikivoyage:en:Toulouse' },
      { dato: 'El Musée Saint-Raymond es un museo arqueológico con piezas romanas de los alrededores de Toulouse y una gran colección de bustos romanos hallados en Francia', fuente: 'wikivoyage:en:Toulouse' },
      { dato: 'El Capitole es un edificio neoclásico de ladrillo rojo que domina la plaza peatonal principal y alberga el ayuntamiento y el teatro principal de la ciudad', fuente: 'wikivoyage:en:Toulouse' },
      { dato: 'Notre-Dame de la Daurade se demolió en 1761; el edificio neoclásico actual se terminó en 1883', fuente: 'wikivoyage:en:Toulouse' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-toulouse-pont-neuf-assezat-augustins-rue-de-metz',
    nombre: 'Toulouse: del Pont Neuf a la Rue de Metz por Assézat y los Augustins',
    wiki: 'Musée des Augustins',
    anclas: ['wd:Q1460090', 'b:wd-osmr216048', 'b:wd-Q2711480', 'osm:w1394137361@0.9'],
    desde: 'Pont Neuf', hasta: 'Rue de Metz',
    desc: 'Entre el Pont Neuf y la Rue de Metz, junto a la catedral de Saint-Étienne, el paseo pasa por el Hôtel d\'Assézat y por el Musée des Augustins.',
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
