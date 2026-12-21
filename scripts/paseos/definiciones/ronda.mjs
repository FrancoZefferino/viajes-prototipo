// Paseos a pie de Ronda (v58.26). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-ronda-alameda-puente-nuevo-mondragon',
    nombre: 'Ronda: de la Alameda al Puente Nuevo y el Palacio de Mondragón',
    wiki: 'Puente Nuevo',
    anclas: ['b:wd-Q98502495', 'b:wd-Q2004707', 'b:wd-Q5911960', 'b:wd-Q6058120'],
    desde: 'Alameda del Tajo', hasta: 'Palacio de Mondragón',
    desc: 'De los jardines de la Alameda del Tajo a la plaza de toros y, por el Puente Nuevo, al barrio de La Ciudad: la iglesia de Santa María la Mayor y el Palacio de Mondragón, con su terraza sobre el Tajo.',
    tip: 'Desde el Puente Nuevo hay buenas vistas de la sierra de Grazalema, hacia el oeste.',
    nombra: ['b:wd-Q98502495', 'b:wd-Q97633149', 'b:wd-Q2004707', 'b:wd-Q5911960', 'b:wd-Q6058120'],
    hechos: [
      { dato: 'La Alameda del Tajo es un parque de árboles con sombra y mucho espacio para caminar, con miradores que ofrecen grandes panoramas', fuente: 'wikivoyage:en:Ronda' },
      { dato: 'La plaza de toros se construyó en 1785 en estilo neoclásico y se considera la cuna del toreo moderno: allí Pedro Romero (1754-1839) desarrolló la forma de torear a pie, en lugar de a caballo como se hacía antes', fuente: 'wikivoyage:en:Ronda' },
      { dato: 'El Puente Nuevo se terminó en 1793, es la principal atracción de Ronda y une el barrio de La Ciudad con el Mercadillo; se levantó después del derrumbe de un puente anterior, de 1735, y por dentro tiene un pequeño museo', fuente: 'wikivoyage:en:Ronda' },
      { dato: 'Santa María la Mayor se construyó tras la reconquista sobre la mezquita principal, entre 1485 y fines del siglo XVII; del templo musulmán quedan el arco del mihrab y un tramo de muro, ocultos tras el retablo del altar mayor, y el antiguo alminar es hoy el campanario', fuente: 'wikivoyage:en:Ronda' },
      { dato: 'El Palacio de Mondragón es un antiguo palacio moro con patios, una terraza y una vista notable; hoy tiene un pequeño museo sobre la historia de la ciudad', fuente: 'wikivoyage:en:Ronda' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-ronda-puente-romano-banos-arabes-almocabar',
    nombre: 'Ronda: Puente Romano, Baños Árabes, Puente Viejo y Almocábar',
    wiki: 'Puente Viejo',
    anclas: ['b:wd-Q57598436', 'b:wd-osmr21277853', 'b:wd-Q2002728', 'b:wd-Q5912781', 'b:wd-Q6091748'],
    desde: 'Puente Romano', hasta: 'Puerta de Almocábar',
    desc: 'Une el Puente Romano y los Baños Árabes con el Puente Viejo, el palacio del Marqués de Salvatierra y el arco de Felipe V, y sigue por La Ciudad hasta la iglesia del Espíritu Santo y la puerta de Almocábar.',
    tip: 'La puerta de Almocábar tiene escaleras que suben a la muralla y a las torres de vigilancia, con vistas de los alrededores.',
    nombra: ['b:wd-Q57598436', 'b:wd-osmr21277853', 'b:wd-Q2002728', 'b:wd-Q6058179', 'b:wd-Q6091786', 'b:wd-Q5912781', 'b:wd-Q6091748'],
    hechos: [
      { dato: 'El Puente Viejo es un puente pequeño que servía para cruzar el Tajo antes de que se terminara el más grande', fuente: 'wikivoyage:en:Ronda' },
      { dato: 'El palacio del Marqués de Salvatierra es una mansión renacentista con una fachada inusual de cuatro indios peruanos; sigue siendo una residencia privada, así que se mira solo por fuera', fuente: 'wikivoyage:en:Ronda' },
      { dato: 'Los Baños Árabes son un baño público morisco del siglo XIII, considerado uno de los mejor conservados de España, con unas bóvedas muy notables', fuente: 'wikivoyage:en:Ronda' },
      { dato: 'La iglesia del Espíritu Santo se empezó en 1485; tiene una nave con tres bóvedas y por fuera parece una fortificación', fuente: 'wikivoyage:en:Ronda' },
      { dato: 'La puerta de Almocábar fue la principal puerta morisca y separa La Ciudad del barrio de San Francisco', fuente: 'wikivoyage:en:Ronda' },
    ],
    refs: ['Wikivoyage'],
  },
];
