// Paseos a pie de Roskilde (v58.43). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-roskilde-catedral-parque-barcos-vikingos',
    nombre: 'De la catedral de Roskilde al museo de barcos vikingos',
    wiki: 'Viking Ship Museum (Roskilde)',
    anclas: ['osm:w375515576@0.202', 'osm:w318933735@0.092', 'osm:w1487360161@0.296'],
    desde: 'Catedral de Roskilde', hasta: 'Museo de barcos vikingos',
    desc: 'Entre la catedral de Roskilde y el museo de barcos vikingos, junto al fiordo: Byparken, el parque de la ciudad, y el puerto con las réplicas vikingas.',
    tip: 'La catedral, Patrimonio de la Humanidad, es donde se entierra a los reyes y reinas de Dinamarca; muchos descansan en sus capillas reales.',
    nombra: ['b:wd-Q209705', 'b:wd-Q1458032', 'osm:w4333459'],
    hechos: [
      { dato: 'La catedral de Roskilde, en la lista del Patrimonio Mundial de la UNESCO, es donde se entierra a los reyes y reinas de Dinamarca, muchos en sus cuatro capillas', fuente: 'wikivoyage:en:Roskilde' },
      { dato: 'El museo de barcos vikingos tiene barcos vikingos originales, un puerto con réplicas y un astillero que construye barcos nuevos', fuente: 'wikivoyage:en:Roskilde' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-roskilde-plaza-museo-claustro-frue',
    nombre: 'Por el centro: de Stændertorvet a la vieja iglesia de María',
    wiki: 'Roskilde Museum',
    anclas: ['osm:w375515427@0.443', 'osm:w1880777@0.387', 'osm:w87338533@0.519', 'osm:w4333065@0.296'],
    desde: 'Stændertorvet', hasta: 'Gammel Vor Frue Kirke',
    desc: 'Entre la plaza Stændertorvet y la antigua iglesia de Nuestra Señora: el museo de Roskilde, con hallazgos vikingos, y los alrededores del viejo claustro.',
    tip: 'El museo de Roskilde guarda una buena colección de hallazgos vikingos, algunos ligados a las sagas del legendario Beowulf.',
    nombra: ['osm:w375515427@0.443', 'b:wd-Q11787197', 'b:wd-osmw266416861', 'b:wd-Q10502576'],
    hechos: [
      { dato: 'El museo de Roskilde es de historia local y tiene una buena colección de hallazgos arqueológicos vikingos, algunos relacionados con las sagas sobre el legendario Beowulf', fuente: 'wikivoyage:en:Roskilde' },
    ],
    refs: ['Wikivoyage'],
  },
];
