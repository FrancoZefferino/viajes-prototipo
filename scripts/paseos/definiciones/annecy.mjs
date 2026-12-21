// Paseos a pie de Annecy (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-annecy-catedral-palais-isle-amours-paquier',
    nombre: 'Annecy: de la catedral al Pont des Amours por el Palais de l\'Isle',
    wiki: 'Annecy Cathedral',
    anclas: ['b:wd-Q1083336', 'b:wd-Q1406850', 'b:wd-Q3397356', 'b:wd-osmw24522215'],
    desde: 'Catedral de Saint-Pierre', hasta: 'Le Pâquier',
    desc: 'El paseo recorre la ciudad vieja de Annecy: de la catedral de Saint-Pierre al Palais de l\'Isle, sobre su isla entre canales, y de ahí al Pont des Amours y a Le Pâquier, junto al lago.',
    tip: 'La catedral de Saint-Pierre tiene un espléndido órgano del siglo XIX.',
    nombra: ['b:wd-Q1083336', 'b:wd-Q1406850', 'b:wd-Q3583082', 'b:wd-Q3397356', 'b:wd-osmw24522215'],
    hechos: [
      { dato: 'La catedral de Saint-Pierre se levantó a comienzos del siglo XVI, obra de Jacques Rossel, como capilla de un priorato franciscano; tiene muchos ejemplos de arte barroco y un espléndido órgano del siglo XIX', fuente: 'wikivoyage:en:Annecy' },
      { dato: 'El Palais de l\'Isle es un antiguo palacio convertido en prisión; como dice su nombre, está sobre una isla entre canales', fuente: 'wikivoyage:en:Annecy' },
      { dato: 'La iglesia de Saint-Maurice es de estilo gótico flamígero y se construyó en el siglo XV; sus pinturas son de los siglos XV y XVI', fuente: 'wikivoyage:en:Annecy' },
    ],
    refs: ['Wikivoyage'],
  },
];
