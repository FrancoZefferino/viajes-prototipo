// Paseos a pie de Heidelberg (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: el castillo como ancla (la traza queda a más de 50 m y la subida da un rodeo de 1,54) y el Philosophenweg desde la Alte Brücke (rodeo de 1,69).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-heidelberg-hauptstrasse-bismarckplatz-heiliggeist',
    nombre: 'Heidelberg: por la Hauptstraße hasta la Heiliggeistkirche',
    wiki: 'Church of the Holy Spirit, Heidelberg',
    anclas: ['b:wd-Q866441', 'b:wd-Q1169041', 'b:wd-Q574702'],
    desde: 'Bismarckplatz', hasta: 'Heiliggeistkirche',
    desc: 'El paseo recorre la Hauptstraße, la calle peatonal principal del casco antiguo, entre la Bismarckplatz y la Heiliggeistkirche, junto al Marktplatz, y pasa por la Universitätsplatz, el corazón de la universidad, y por la Jesuitenkirche.',
    tip: 'La Hauptstraße se considera una de las calles comerciales peatonales más largas de Alemania.',
    nombra: ['b:wd-Q866441', 'b:wd-Q1169041', 'b:wd-Q884093', 'b:wd-Q786016', 'b:wd-Q574702'],
    hechos: [
      { dato: 'La Hauptstraße lleva de la Bismarckplatz a todo lo largo del casco antiguo y se la considera una de las calles peatonales comerciales más largas de Alemania', fuente: 'wikivoyage:en:Heidelberg' },
      { dato: 'La Heiliggeistkirche, la Iglesia del Espíritu Santo, es una entre muchas iglesias, pero la de historia más interesante', fuente: 'wikivoyage:en:Heidelberg' },
      { dato: 'La Jesuitenkirche se empezó a construir en 1712 en estilo barroco', fuente: 'wikivoyage:en:Heidelberg' },
    ],
    refs: ['Wikivoyage'],
  },
];
