// Paseos a pie de Edimburgo (v58.40). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-edimburgo-milla-real-castillo-holyrood',
    nombre: 'La Milla Real: del Castillo de Edimburgo a Holyrood',
    wiki: 'Royal Mile',
    anclas: ['osm:w4301286@0.5', 'osm:w4000970@1', 'osm:w2956321@0.673', 'osm:w328144777@0.491', 'osm:w4006444@0.941'],
    desde: 'Castillo de Edimburgo', hasta: 'Palacio de Holyrood',
    desc: 'Entre el Castillo de Edimburgo y el palacio de Holyrood, por la Milla Real: la iglesia de Saint Giles, Canongate y el Parlamento de Escocia, obra del arquitecto Enric Miralles.',
    tip: 'A Saint Giles muchos la llaman catedral, pero la Iglesia de Escocia prefiere High Kirk; el Parlamento de Enric Miralles se terminó en 2004.',
    nombra: ['osm:w41299992', 'b:wd-Q1547466', 'osm:w328144777@0.491', 'b:wd-Q2746031', 'osm:w4006444@0.941'],
    hechos: [
      { dato: 'Aunque se la llama catedral, la Iglesia de Escocia prefiere llamar High Kirk a Saint Giles', fuente: 'wikivoyage:en:Edinburgh/Old Town' },
      { dato: 'El Parlamento de Escocia fue diseñado por el arquitecto catalán Enric Miralles y se terminó en 2004', fuente: 'wikivoyage:en:Edinburgh/Old Town' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-edimburgo-ciudad-nueva-calton-hill',
    nombre: 'Ciudad Nueva: de Charlotte Square a Calton Hill',
    wiki: 'Calton Hill',
    anclas: ['osm:w301944110@0.253', 'osm:w3992691@0.413', 'osm:w23516220@0.926', 'osm:w4019080@0.219', 'osm:w7974110@0.982'],
    desde: 'Charlotte Square', hasta: 'Calton Hill',
    desc: 'Entre Charlotte Square y Calton Hill, por la Ciudad Nueva: George Street, St Andrew Square y, arriba, los monumentos de la colina con vistas amplias sobre Edimburgo.',
    tip: 'El Monumento Nacional de Calton Hill, en homenaje a los escoceses caídos en las guerras napoleónicas, quiso imitar al Partenón pero se quedó sin fondos.',
    nombra: ['b:wd-Q5086152', 'osm:w3992691@0.413', 'osm:w23516220@0.926', 'b:wd-Q1199959'],
    hechos: [
      { dato: 'Desde Calton Hill, justo al este de Princes Street, hay grandes vistas de la ciudad', fuente: 'wikivoyage:en:Edinburgh/New Town' },
      { dato: 'El Monumento Nacional, en memoria de los escoceses caídos en las guerras napoleónicas, quiso emular al Partenón y quedó sin terminar por falta de dinero', fuente: 'wikivoyage:en:Edinburgh/New Town' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-edimburgo-dean-village-jardin-botanico',
    nombre: 'El Water of Leith: de Dean Village al Jardín Botánico',
    wiki: 'Dean Village',
    anclas: ['osm:w308626441@0', 'osm:w5057838@0.747', 'osm:w45212493@0.495', 'osm:n6784156165'],
    desde: 'Dean Village', hasta: 'Real Jardín Botánico',
    desc: 'Entre Dean Village y el Real Jardín Botánico, por el sendero del Water of Leith: el antiguo caserío en el fondo del valle, el puente Dean de Telford y el barrio de Stockbridge.',
    tip: 'El Dean Bridge es una de las últimas grandes obras del ingeniero Thomas Telford y se aprecia mejor desde abajo, en el sendero, que desde la calle.',
    nombra: ['osm:w308626441@0', 'osm:w5057838@0.747', 'wd:Q5246025', 'osm:w45212493@0.495', 'wd:Q1807521'],
    hechos: [
      { dato: 'Dean Village es un caserío en el valle del Water of Leith y el punto de acceso principal a ese tramo del sendero', fuente: 'wikivoyage:en:Edinburgh/New Town' },
      { dato: 'El Dean Bridge fue uno de los últimos grandes proyectos de Telford y se ve mejor desde abajo, desde Dean Village', fuente: 'wikivoyage:en:Edinburgh/New Town' },
    ],
    refs: ['Wikivoyage'],
  },
];
