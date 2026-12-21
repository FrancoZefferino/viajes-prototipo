// Paseos a pie de San Sebastián (v58.26). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-sansebastian-kursaal-parte-vieja-san-telmo',
    nombre: 'De la Zurriola a la Parte Vieja: Boulevard, San Vicente y San Telmo',
    wiki: 'San Telmo Museoa',
    anclas: ['b:wd-Q12269507', 'wd:Q12255459', 'b:wd-Q12261586', 'b:wd-Q12266844', 'b:wd-Q3329346', 'b:wd-Q2842138'],
    desde: 'Puente del Kursaal', hasta: 'Basílica de Santa María del Coro',
    desc: 'Del puente del Kursaal, sobre el río Urumea, al Boulevard y a la Parte Vieja: la Plaza de la Constitución, la iglesia de San Vicente, el Museo San Telmo, en un antiguo convento, y la basílica de Santa María del Coro.',
    tip: 'La Parte Vieja es zona de bares de pintxos: conviene dejar tiempo para parar a comer algo en el camino.',
    nombra: ['b:wd-Q12269507', 'wd:Q12255459', 'b:wd-Q12261586', 'b:wd-Q12266844', 'b:wd-Q3329346', 'b:wd-Q2842138'],
    hechos: [
      { dato: 'Los lugares céntricos como la Parte Vieja y la zona comercial de alrededor tienen uso exclusivamente peatonal', fuente: 'wikivoyage:es:San Sebastián' },
      { dato: 'La Tamborrada, la fiesta más importante de la ciudad, empieza en la Plaza de la Constitución, en la Parte Vieja', fuente: 'wikivoyage:es:San Sebastián' },
      { dato: 'El Museo San Telmo está en un antiguo convento dominico de mediados del siglo XVI, cuyo claustro y torreón fueron declarados Monumento Nacional en 1913; tiene una colección variada de esculturas, cuadros, grabados, armas, cerámica, instrumentos musicales y fotografías', fuente: 'wikivoyage:es:San Sebastián' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-sansebastian-concha-ondarreta-miramar',
    nombre: 'La bahía de La Concha: de Alderdi Eder al Palacio de Miramar',
    wiki: 'Beach of La Concha',
    anclas: ['wd:Q12253128', 'osm:w177708253@0.934', 'b:wd-Q2701401'],
    desde: 'Jardines de Alderdi Eder', hasta: 'Palacio de Miramar',
    desc: 'De los jardines de Alderdi Eder a la playa de La Concha y su paseo, que sigue la bahía hasta el Palacio de Miramar, al lado de la playa de Ondarreta.',
    tip: 'El paseo de la bahía es para ir despacio y mirar; si hay oleaje, el Paseo Nuevo, al otro lado del Monte Urgull, también vale la pena.',
    nombra: ['wd:Q12253128', 'b:wd-Q2720154', 'b:wd-Q2701401'],
    hechos: [
      { dato: 'La playa de La Concha se considera la playa urbana más importante del país: destaca por el color de sus aguas, su poca profundidad y la tranquilidad de sus olas, que frena una isla en medio de la bahía', fuente: 'wikivoyage:es:San Sebastián' },
      { dato: 'Al lado de La Concha está la playa de Ondarreta, más pequeña pero igual de calma', fuente: 'wikivoyage:es:San Sebastián' },
      { dato: 'La zona de las playas tiene un paseo peatonal costero que va desde el río Urumea, pasa por el Monte Urgull y llega hasta el Monte Igueldo, donde termina en el Paseo del Peine del Viento', fuente: 'wikivoyage:es:San Sebastián' },
    ],
    refs: ['Wikivoyage'],
  },
];
