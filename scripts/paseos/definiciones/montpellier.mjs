// Paseos a pie de Montpellier (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-montpellier-comedia-catedral-peyrou',
    nombre: 'Montpellier: de la Comédie a la catedral y al arco del Peyrou',
    wiki: 'Montpellier Cathedral',
    anclas: ['b:wd-Q1065164', 'b:wd-Q1736197', 'b:wd-Q832351'],
    desde: 'Place de la Comédie', hasta: 'Porte du Peyrou',
    desc: 'El paseo sale de la Place de la Comédie, el centro de la ciudad, entra en el casco antiguo, el Écusson, pasa por la catedral y termina en la Porte du Peyrou, el arco de triunfo que da acceso a la gran explanada del Peyrou.',
    tip: 'La vista desde lo alto del arco de triunfo del Peyrou es muy buena; para subir hay que averiguar en la oficina de turismo.',
    nombra: ['b:wd-Q1065164', 'b:wd-Q1736197', 'b:wd-Q832351'],
    hechos: [
      { dato: 'La Place de la Comédie es el punto central de la ciudad y tiene la fuente de las Tres Gracias', fuente: 'wikivoyage:en:Montpellier' },
      { dato: 'Las calles del Écusson, el casco antiguo, giran y pasan bajo arcos de piedra, y llevan el nombre de los antiguos oficios que tenían allí sus comercios', fuente: 'wikivoyage:en:Montpellier' },
      { dato: 'El arco de triunfo del Peyrou, la Porte du Peyrou, se inspiró en la Porte Saint-Denis de París', fuente: 'wikivoyage:en:Montpellier' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-montpellier-comedia-antigone',
    nombre: 'Montpellier: de la Place de la Comédie al barrio de Antigone',
    wiki: 'Antigone, Montpellier',
    anclas: ['b:wd-Q1065164', 'osm:w405146108@0.481', 'osm:w26704909@0.9'],
    desde: 'Place de la Comédie', hasta: 'Esplanade de l\'Europe',
    desc: 'El paseo une la Place de la Comédie, el centro de Montpellier, con Antigone, un barrio de arquitectura neoclásica, que se recorre por la Place du Millénaire y la Esplanade de l\'Europe.',
    tip: 'Antigone se disfruta por su arquitectura neoclásica, con grandes simetrías y edificios en semicírculo.',
    nombra: ['b:wd-Q1065164'],
    hechos: [
      { dato: 'La Place de la Comédie es el punto central de la ciudad y tiene la fuente de las Tres Gracias', fuente: 'wikivoyage:en:Montpellier' },
      { dato: 'Antigone es un barrio de arquitectura neoclásica, con simetrías y edificios en semicírculo, levantado donde estaban los antiguos cuarteles Joffre y diseñado por Ricardo Bofill', fuente: 'wikivoyage:en:Montpellier' },
    ],
    refs: ['Wikivoyage'],
  },
];
