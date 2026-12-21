// Paseos a pie de Granada (v58.26). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-granada-bibrambla-plaza-nueva-darro',
    nombre: 'Granada: de Puerta Real a la Carrera del Darro por Bib-Rambla',
    wiki: 'Granada Cathedral',
    anclas: ['wd:Q17126413', 'wd:Q6079430', 'osm:w6065736', 'wd:Q954839', 'wd:Q6079728', 'osm:w674191014@0.245', 'osm:w105281231'],
    desde: 'Puerta Real', hasta: 'Paseo de los Tristes',
    desc: 'Del cruce de Puerta Real a la plaza de Bib-Rambla, la Capilla Real junto a la catedral y la Alcaicería, el antiguo mercado de la seda. Después el Corral del Carbón, la Plaza Nueva, al pie de la Alhambra, y la Carrera del Darro, junto al río, hasta el Paseo de los Tristes, con los baños árabes del Bañuelo en el camino.',
    tip: 'La Plaza Nueva y el Paseo de los Tristes tienen bares y restaurantes para parar; desde el Paseo de los Tristes se ve la Alhambra.',
    nombra: ['wd:Q17126413', 'wd:Q6079430', 'b:wd-Q429192', 'b:wd-Q5663883', 'wd:Q954839', 'wd:Q6079728', 'wd:Q97603021', 'osm:w105281231'],
    hechos: [
      { dato: 'La plaza de Bib-Rambla fue el centro de la Granada musulmana, un foco de mercados y fiestas; hoy es un lugar tranquilo para tomar un café, con una fuente y flores', fuente: 'wikivoyage:en:Granada' },
      { dato: 'La Capilla Real guarda las tumbas de Fernando II e Isabel I, los Reyes Católicos que conquistaron la ciudad y quisieron ser enterrados donde vencieron; la capilla es gótica y los sepulcros de mármol son renacentistas', fuente: 'wikivoyage:en:Granada' },
      { dato: 'La Alcaicería, al sur de la catedral, fue un mercado de seda musulmán; el actual se reconstruyó a fines del siglo XIX, con arcos de estilo morisco', fuente: 'wikivoyage:en:Granada' },
      { dato: 'El Corral del Carbón es una de las pocas muestras de arquitectura morisca que quedan en el centro y quizás el monumento más antiguo de Granada; fue un caravasar, una posada donde los mercaderes descansaban y guardaban sus mercancías', fuente: 'wikivoyage:en:Granada' },
      { dato: 'La Plaza Nueva es la plaza más antigua de la ciudad, al pie de la Alhambra y del Albaicín; la rodean bares y restaurantes de tapas, y en su lado este está la iglesia de Santa Ana, del siglo XVI y de estilo mudéjar', fuente: 'wikivoyage:en:Granada' },
      { dato: 'El Bañuelo conserva los restos de unos baños árabes, quizás los mejor conservados de España; se salvaron porque se construyó una casa encima', fuente: 'wikivoyage:en:Granada' },
      { dato: 'El Paseo de los Tristes domina el río Darro, al final de la Carrera del Darro; tiene restaurantes en su lado norte y vistas de la Alhambra', fuente: 'wikivoyage:en:Granada' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-granada-albaicin-san-nicolas-san-cristobal',
    nombre: 'El Albaicín: del Paseo de los Tristes a San Nicolás y San Cristóbal',
    wiki: 'Albaicín',
    anclas: ['osm:w105281231', 'osm:w513654185@0.129', 'osm:w184423912@0.735', 'b:wd-Q6012246', 'wd:Q2216874', 'osm:w840887705@0.585'],
    desde: 'Paseo de los Tristes', hasta: 'Plaza de San Cristóbal',
    desc: 'Desde el Paseo de los Tristes, sobre el río Darro, la Cuesta del Chapiz sigue por el Albaicín hasta la Mezquita Mayor de Granada, con su jardín y su vista de la Alhambra, y la iglesia de San Nicolás, junto al mirador más popular del barrio. De ahí, a la plaza de San Cristóbal y su iglesia, el centro del Albaicín para sus vecinos.',
    tip: 'Desde el mirador de San Nicolás se ven la Alhambra, las montañas detrás y el cañón del río Darro.',
    nombra: ['osm:w105281231', 'b:wd-Q6012246', 'wd:Q2216874', 'wd:Q2673220'],
    hechos: [
      { dato: 'El mirador de San Nicolás es la atracción más popular del Albaicín; ofrece una vista de la Alhambra y de las montañas detrás, y de la ciudad y el cañón del río Darro', fuente: 'wikivoyage:en:Granada' },
      { dato: 'La Mezquita Mayor de Granada se construyó en 2003 y es un lazo con la Granada musulmana de antes; se puede entrar a su jardín, que tiene una vista magnífica de la Alhambra', fuente: 'wikivoyage:en:Granada' },
      { dato: 'El mirador de San Cristóbal es una plaza pequeña y sombreada, el centro del Albaicín para sus vecinos, lejos de la multitud del mirador de San Nicolás; en su lado oeste está la Puerta Nueva, un pasaje junto a un tramo que se conserva de la muralla que protegía el barrio', fuente: 'wikivoyage:en:Granada' },
    ],
    refs: ['Wikivoyage'],
  },
];
