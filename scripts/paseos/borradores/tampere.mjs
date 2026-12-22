// Paseos a pie de Tampere (v58.43). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-tampere-laukontori-mercado-catedral',
    nombre: 'De Laukontori a la catedral cruzando los rápidos',
    wiki: 'Tampere Cathedral',
    anclas: ['osm:w1582325067@0.232', 'osm:w197862926@0.678', 'osm:w196795998@0', 'osm:w22964328@0.379', 'osm:w23360074@0.401'],
    desde: 'Laukontori', hasta: 'Catedral de Tampere',
    desc: 'Entre la plaza Laukontori y la catedral de Tampere: el mercado cubierto de 1901, la plaza central Keskustori y el puente sobre los rápidos de Tammerkoski.',
    tip: 'La catedral, de estilo romántico nacional y obra de Lars Sonck, guarda los famosos y macabros frescos de Hugo Simberg.',
    nombra: ['b:wd-Q17487517', 'b:wd-Q15055323', 'b:wd-Q11896302', 'b:wd-Q222028', 'b:wd-Q1236638'],
    hechos: [
      { dato: 'El mercado cubierto de Tampere se construyó en 1901 y sigue siendo un punto de encuentro de la ciudad', fuente: 'wikivoyage:en:Tampere' },
      { dato: 'La catedral, de estilo romántico nacional, diseñada por Lars Sonck y terminada en 1907, tiene frescos de Hugo Simberg', fuente: 'wikivoyage:en:Tampere' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-tampere-finlayson-parque-nasi',
    nombre: 'De la fábrica Finlayson al parque junto al lago',
    wiki: 'Finlayson industrial area',
    anclas: ['osm:w87221898@0.715', 'osm:w8876627@0.609', 'osm:w37836823@0.878', 'osm:w89586155@0.718'],
    desde: 'Finlayson', hasta: 'Torre Näsinneula',
    desc: 'Entre las antiguas fábricas de Finlayson y la torre Näsinneula: la iglesia de ladrillo rojo de la fábrica y el parque sobre el lago Näsijärvi, al norte del centro.',
    tip: 'Las fábricas de Finlayson nacieron de una hilandería que el escocés James Finlayson fundó en 1820.',
    nombra: ['b:wd-Q15846380', 'b:wd-Q5450560', 'b:wd-Q1190334'],
    hechos: [
      { dato: 'El complejo fabril de Finlayson creció a partir de una hilandería que el escocés James Finlayson fundó en 1820', fuente: 'wikivoyage:en:Tampere' },
      { dato: 'La iglesia de Finlayson, de estilo neogótico y ladrillo rojo, se construyó en 1879 para los obreros de la fábrica', fuente: 'wikivoyage:en:Tampere' },
    ],
    refs: ['Wikivoyage'],
  },
];
