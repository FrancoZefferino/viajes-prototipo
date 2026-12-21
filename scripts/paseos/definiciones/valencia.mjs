// Paseos a pie de Valencia (v58.26). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: el Oceanogràfic y el Museo de las Ciencias como anclas (dentro de los recintos el servicio da rodeos de 1,7 a 2,8 veces la línea recta; quedan solo nombrados o fuera del texto) y el Mercado Central como ancla (rodeo de 1,5).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-valencia-toros-ayuntamiento-virgen',
    nombre: 'Valencia histórica: de la Plaza de Toros a la Plaza de la Virgen',
    wiki: 'Valencia Cathedral',
    anclas: ['b:wd-Q526528', 'osm:w440053128@0.803', 'b:wd-Q588009', 'osm:w754404947', 'b:wd-Q5801391', 'b:wd-Q2975344', 'b:wd-Q1779244'],
    desde: 'Plaza de Toros', hasta: 'Plaza de la Virgen',
    desc: 'De la Plaza de Toros, junto a la Estación del Norte, a la Plaza del Ayuntamiento y de ahí al Mercado Central y la Lonja de la Seda. Por la Plaza de la Reina se llega al Micalet, el campanario de la Catedral, y a la Plaza de la Virgen.',
    tip: 'El Micalet se puede subir para ver la ciudad desde arriba. La Lonja de la Seda y el Mercado Central están uno frente al otro.',
    nombra: ['b:wd-Q526528', 'b:wd-Q1031982', 'b:wd-Q2197068', 'b:wd-Q588009', 'b:wd-Q5801391', 'b:wd-Q2975344', 'b:wd-Q1466926', 'b:wd-Q1779244'],
    hechos: [
      { dato: 'La Estación del Norte está en el centro de la ciudad, junto a la Plaza de Toros y cerca del Ayuntamiento', fuente: 'wikivoyage:en:Valencia' },
      { dato: 'La Lonja de la Seda es un monumento de la UNESCO, considerado uno de los edificios góticos civiles más importantes de Europa; se construyó entre 1482 y 1533 donde antes había una lonja del aceite', fuente: 'wikivoyage:en:Valencia' },
      { dato: 'La Catedral fue el sitio de un templo romano, luego de una catedral visigoda y después de la gran mezquita; la estructura gótica actual se empezó en 1262 y se remodeló muchas veces', fuente: 'wikivoyage:en:Valencia' },
      { dato: 'El Micalet es el campanario octogonal de la catedral, construido en los siglos XIV y XV; da una vista agradable de la ciudad', fuente: 'wikivoyage:en:Valencia' },
      { dato: 'En la Plaza de la Virgen se hace en las Fallas la ofrenda de flores a la gran imagen de la Virgen de los Desamparados, la patrona de Valencia', fuente: 'wikivoyage:en:Valencia' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-valencia-ciudad-de-las-artes-turia',
    nombre: 'Del Palau de la Música a la Ciudad de las Artes y las Ciencias',
    wiki: 'City of Arts and Sciences',
    anclas: ['b:wd-Q9054601', 'b:wd-Q2345508', 'b:wd-Q747342', 'b:wd-Q2437999', 'b:wd-Q2458493'],
    desde: 'Palau de la Música', hasta: 'Puente de l’Assut de l’Or',
    desc: 'Por el antiguo cauce del Turia, convertido en parque: del Palau de la Música al Parque Gulliver y al Palau de les Arts Reina Sofía, en la Ciudad de las Artes y las Ciencias. Siguen L’Umbracle, el Museo de las Ciencias Príncipe Felipe y el puente de l’Assut de l’Or.',
    tip: 'La Ciudad de las Artes y las Ciencias se recorre a pie por fuera sin entrar; el cauce del Turia tiene carriles para bicicletas, así que conviene ir atento.',
    nombra: ['b:wd-Q9054601', 'b:wd-Q2345508', 'b:wd-Q747342', 'b:wd-Q2437999', 'b:wd-Q939288', 'b:wd-Q2458493'],
    hechos: [
      { dato: 'El cauce del Turia se desvió al sur de la ciudad después de las inundaciones catastróficas de 1957 y se convirtió en un parque alargado que termina en la Ciudad de las Artes y las Ciencias', fuente: 'wikivoyage:en:Valencia' },
      { dato: 'El centro del Parque Gulliver es la escultura de un Gulliver atado al suelo, por la que se puede trepar y deslizarse; la diseñó el artista valenciano Sento Llobell', fuente: 'wikivoyage:en:Valencia' },
      { dato: 'El Palau de les Arts Reina Sofía es una ópera y sala de conciertos con cuatro salas', fuente: 'wikivoyage:en:Valencia' },
      { dato: 'L’Umbracle es un jardín botánico con plantas autóctonas de Valencia; incluye el Jardín de la Astronomía y el Paseo del Arte, con escultura contemporánea', fuente: 'wikivoyage:en:Valencia' },
      { dato: 'El Museo de las Ciencias Príncipe Felipe está diseñado para parecerse al esqueleto de una ballena y tiene exposiciones interactivas', fuente: 'wikivoyage:en:Valencia' },
      { dato: 'El puente de l’Assut de l’Or es un puente atirantado diseñado por Santiago Calatrava, terminado en 2008; cruza el cauce seco del Turia y su torre es el punto más alto de Valencia', fuente: 'wikivoyage:en:Valencia' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-valencia-quart-carmen-serranos',
    nombre: 'El Carmen: de las Torres de Quart a las Torres de Serranos',
    wiki: 'Torres de Quart',
    anclas: ['b:wd-Q2343754', 'osm:w11570331@0.5', 'b:wd-Q2455550', 'b:wd-Q1748404'],
    desde: 'Torres de Quart', hasta: 'Museo de Bellas Artes',
    desc: 'Del lado oeste de la muralla, las Torres de Quart, por las calles del barrio de El Carmen hasta las Torres de Serranos, la otra puerta que queda de las murallas, y de ahí al Museo de Bellas Artes, junto a los Jardines del Real.',
    tip: 'En El Carmen hay mucho arte callejero en las paredes: conviene mirar hacia arriba y hacia los costados.',
    nombra: ['b:wd-Q2343754', 'wd:Q5398029', 'b:wd-Q2455550', 'b:wd-Q1748404'],
    hechos: [
      { dato: 'Las Torres de Quart son una torre medieval de la muralla que rodeaba la ciudad vieja; las marcas de la piedra son de los tiroteos de la Guerra de la Independencia contra los franceses; desde arriba hay vistas', fuente: 'wikivoyage:en:Valencia' },
      { dato: 'El Carmen está en el casco antiguo; es un buen lugar para pasear, con muchos cafés al aire libre y tiendas de moda, y es donde hay más arte callejero de la ciudad', fuente: 'wikivoyage:en:Valencia' },
      { dato: 'Las Torres de Serranos se construyeron en 1392 como puerta de la muralla; durante un tiempo también sirvieron de prisión; desde arriba hay muy buenas vistas', fuente: 'wikivoyage:en:Valencia' },
    ],
    refs: ['Wikivoyage'],
  },
];
