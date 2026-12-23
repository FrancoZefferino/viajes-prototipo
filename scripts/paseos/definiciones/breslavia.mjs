// Paseos a pie de Breslavia (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-breslavia-rynek-ostrow-tumski',
    nombre: 'De la plaza del Mercado a la isla de la catedral',
    wiki: 'Cathedral Island, Wrocław',
    anclas: ['osm:w285931382@0.627', 'osm:w24319947@0', 'osm:w16313057@0.229', 'osm:w51943721@0.762', 'osm:w28354585@0.556', 'osm:w23340193@0.352', 'osm:w23340193@0'],
    desde: 'Plaza del Mercado', hasta: 'Catedral de Breslavia',
    desc: 'Entre la plaza del Mercado y la catedral, en Ostrów Tumski: el ayuntamiento, la plaza Nowy Targ, el mercado cubierto, la isla de la Arena y el puente Tumski.',
    tip: 'En Ostrów Tumski, la isla de la catedral, los faroles se encienden a mano cada noche.',
    nombra: ['b:wd-Q910225', 'b:wd-Q11819126', 'b:wd-Q1093429', 'b:wd-Q2320729', 'b:wd-Q7852706', 'b:wd-Q910211'],
    hechos: [
      { dato: 'En Ostrów Tumski hay faroles que se encienden a mano cada noche', fuente: 'wikivoyage:en:Wrocław' },
    ],
    refs: ['Wikivoyage'],
  },
];
