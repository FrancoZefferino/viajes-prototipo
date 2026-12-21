// Paseos a pie de Estrasburgo (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-estrasburgo-rohan-catedral-petite-france',
    nombre: 'Estrasburgo: del Palais Rohan a la Petite France por la catedral',
    wiki: 'Strasbourg Cathedral',
    anclas: ['b:wd-Q3390470', 'b:wd-Q1753950', 'b:wd-Q3397780', 'b:wd-Q2885001'],
    desde: 'Place de la Cathédrale', hasta: 'Barrage Vauban',
    desc: 'Se arranca en la plaza de la catedral, junto al Palais Rohan, se cruza el centro por la Place Kléber y se sigue hasta los Ponts Couverts y el Barrage Vauban, sobre los canales de la Petite France.',
    tip: 'El Barrage Vauban tiene una terraza en el techo con vistas a los Ponts Couverts y al barrio de la Petite France.',
    nombra: ['b:wd-Q1561438', 'b:wd-Q745460', 'b:wd-Q1753950', 'b:wd-Q3397780', 'b:wd-Q2885001'],
    hechos: [
      { dato: 'La catedral gótica se construyó entre 1176 y 1439 y tiene la torre más alta de las catedrales de Francia', fuente: 'wikivoyage:en:Strasbourg' },
      { dato: 'El Palais Rohan es un palacio de estilo francés levantado después de que la ciudad pasara a Francia, en 1681, y reúne el Museo de Bellas Artes, el Museo Arqueológico y el Museo de Artes Decorativas', fuente: 'wikivoyage:en:Strasbourg' },
      { dato: 'Los Ponts Couverts son tres puentes dominados por cuatro torres de los siglos XII y XIV, restos de las antiguas murallas; deben su nombre a los techos que perdieron en el siglo XVIII', fuente: 'wikivoyage:en:Strasbourg' },
      { dato: 'El Barrage Vauban es un puente, presa y obra defensiva del siglo XVII; hoy muestra esculturas y tiene una terraza panorámica en el techo', fuente: 'wikivoyage:en:Strasbourg' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-estrasburgo-republica-orangerie-europa',
    nombre: 'Estrasburgo: de la Place de la République al Parc de l\'Orangerie',
    wiki: 'Place de la République, Strasbourg',
    anclas: ['b:wd-Q3390435', 'osm:w1487974975@0.459', 'b:wd-Q3364190'],
    desde: 'Place de la République', hasta: 'Parc de l\'Orangerie',
    desc: 'De la Place de la République, rodeada de edificios públicos neoclásicos, por la Allée de la Robertsau hasta el Parc de l\'Orangerie, el parque clásico de la ciudad.',
    tip: 'El Parc de l\'Orangerie tiene un pequeño zoológico y un buen patio de juegos, útil si se camina con chicos.',
    nombra: ['b:wd-Q3390435', 'osm:w1487974975@0.459', 'b:wd-Q3364190'],
    hechos: [
      { dato: 'La Place de la República es un cruce central rodeado de edificios públicos neoclásicos', fuente: 'wikivoyage:en:Strasbourg' },
      { dato: 'El Parc de l\'Orangerie es un parque clásico con un pequeño zoológico de aves y otros pocos animales', fuente: 'wikivoyage:en:Strasbourg' },
    ],
    refs: ['Wikivoyage'],
  },
];
