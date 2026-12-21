// Paseos a pie de Estrasburgo (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-estrasburgo-catedral-kleber-petite-france',
    nombre: 'Estrasburgo: de la catedral a la Petite France por la Place Kléber',
    wiki: 'Strasbourg Cathedral',
    anclas: ['b:wd-Q3390470', 'b:wd-Q1753950', 'b:wd-Q3397780', 'b:wd-Q2885001'],
    desde: 'Place de la Cathédrale', hasta: 'Barrage Vauban',
    desc: 'Entre la plaza de la catedral y los Ponts Couverts y el Barrage Vauban, sobre los canales de la Petite France, por el centro y la Place Kléber.',
    tip: 'El Barrage Vauban tiene una terraza en el techo con vistas a los Ponts Couverts y al barrio de la Petite France.',
    nombra: ['b:wd-Q3390470', 'b:wd-Q745460', 'b:wd-Q1753950', 'b:wd-Q3397780', 'b:wd-Q2885001'],
    hechos: [
      { dato: 'La catedral gótica se construyó entre 1176 y 1439', fuente: 'wikivoyage:en:Strasbourg' },
      { dato: 'Los Ponts Couverts son tres puentes dominados por cuatro torres, restos de las antiguas murallas; deben su nombre a los techos que perdieron en el siglo XVIII', fuente: 'wikivoyage:en:Strasbourg' },
      { dato: 'El Barrage Vauban es un puente, presa y obra defensiva del siglo XVII; hoy muestra esculturas y tiene una terraza panorámica en el techo', fuente: 'wikivoyage:en:Strasbourg' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-estrasburgo-republica-orangerie',
    nombre: 'Estrasburgo: de la Place de la République al Parc de l\'Orangerie',
    wiki: 'Place de la République, Strasbourg',
    anclas: ['b:wd-Q3390435', 'osm:w1487974975@0.459', 'b:wd-Q3364190'],
    desde: 'Place de la République', hasta: 'Parc de l\'Orangerie',
    desc: 'De la Place de la République, rodeada de edificios públicos neoclásicos, por la Allée de la Robertsau hasta el Parc de l\'Orangerie, el parque clásico de la ciudad.',
    tip: 'El Parc de l\'Orangerie es un hermoso parque clásico, ideal para recorrer con calma.',
    nombra: ['b:wd-Q3390435', 'osm:w1487974975@0.459', 'b:wd-Q3364190'],
    hechos: [
      { dato: 'La Place de la République es un cruce central rodeado de edificios públicos neoclásicos', fuente: 'wikivoyage:en:Strasbourg' },
      { dato: 'El Parc de l\'Orangerie es un hermoso parque de estilo clásico', fuente: 'wikivoyage:en:Strasbourg' },
    ],
    refs: ['Wikivoyage'],
  },
];
