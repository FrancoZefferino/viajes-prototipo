// Paseos a pie de Annecy (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-annecy-catedral-palais-isle-amours-paquier',
    nombre: 'Annecy: de la catedral a Le Pâquier por el Pont des Amours',
    wiki: 'Annecy Cathedral',
    anclas: ['b:wd-Q1083336', 'b:wd-Q1406850', 'b:wd-Q3397356', 'b:wd-osmw24522215'],
    desde: 'Catedral de Saint-Pierre', hasta: 'Le Pâquier',
    desc: 'El paseo recorre la ciudad vieja de Annecy y une la catedral de Saint-Pierre, el Palais de l\'Isle, sobre su isla entre canales, la iglesia de Saint-Maurice, el Pont des Amours y Le Pâquier, junto al lago.',
    tip: 'La catedral de Saint-Pierre tiene un espléndido órgano del siglo XIX.',
    nombra: ['b:wd-Q1083336', 'b:wd-Q1406850', 'b:wd-Q3583082', 'b:wd-Q3397356', 'b:wd-osmw24522215'],
    hechos: [
      { dato: 'La catedral de Saint-Pierre, de comienzos del siglo XVI, nació como capilla de un priorato franciscano y conserva arte barroco y un órgano del siglo XIX', fuente: 'wikivoyage:en:Annecy' },
      { dato: 'El Palais de l\'Isle es un antiguo palacio convertido en prisión; como dice su nombre, está sobre una isla entre canales', fuente: 'wikivoyage:en:Annecy' },
      { dato: 'La iglesia de Saint-Maurice, de estilo gótico flamígero, se construyó en el siglo XV', fuente: 'wikivoyage:en:Annecy' },
    ],
    refs: ['Wikivoyage'],
  },
];
