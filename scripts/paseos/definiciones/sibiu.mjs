// Paseos a pie de Sibiu (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-sibiu-plaza-unirii-plaza-huet',
    nombre: 'Centro de Sibiu: de la plaza Unirii a la plaza Huet',
    wiki: 'Sibiu Lutheran Cathedral',
    anclas: ['osm:w46779527@0.835', 'osm:w24536789@0.366', 'osm:w254008852@0.335', 'osm:w1510380238@0.622', 'osm:w617820723@0.155', 'osm:w617820723@0.575'],
    desde: 'Plaza Unirii', hasta: 'Catedral luterana',
    desc: 'Entre la plaza Unirii y la catedral luterana, por el casco antiguo: la peatonal Nicolae Bălcescu, la plaza Grande con el museo Brukenthal y la plaza Huet.',
    tip: 'El museo Brukenthal lleva el nombre de Samuel Brukenthal, gobernador de Transilvania en el siglo XVIII, y muestra su colección de pintura.',
    nombra: ['osm:w24536789@0.366', 'b:wd-Q850207', 'osm:w617820723@0.155', 'b:wd-Q1760429'],
    hechos: [
      { dato: 'El museo Brukenthal lleva el nombre de Samuel Brukenthal, gobernador de Transilvania en el siglo XVIII, y exhibe su colección de pinturas', fuente: 'wikivoyage:es:Sibiu' },
    ],
    refs: ['Wikivoyage'],
  },
];
