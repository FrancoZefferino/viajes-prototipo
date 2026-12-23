// Paseos a pie de Sarajevo (v58.45). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-sarajevo-vijecnica-bascarsija-llama-eterna',
    nombre: 'De la Vijećnica a la Llama Eterna',
    wiki: 'Vijećnica',
    anclas: ['osm:w182065656@0.438', 'osm:w548827011@0.984', 'osm:w10485144@0.704', 'osm:w23487204@0.407', 'osm:w23487204@0.998', 'b:wd-Q3490665'],
    desde: 'Vijećnica', hasta: 'Llama Eterna',
    desc: 'Entre la Vijećnica y la Llama Eterna: la fuente Sebilj, la mezquita de Gazi Husrev-beg, la calle Ferhadija y la catedral del Corazón de Jesús.',
    tip: 'La fuente Sebilj, de madera y estilo pseudo-otomano, es la más emblemática de Sarajevo y está en el corazón de Baščaršija.',
    nombra: ['b:wd-Q16831150', 'b:wd-Q1062192', 'b:wd-Q1255835', 'b:wd-Q1261159', 'b:wd-Q1267112', 'b:wd-Q3490665'],
    hechos: [
      { dato: 'La fuente Sebilj, de madera y estilo pseudo-otomano, es la fuente más emblemática de Sarajevo, en el barrio de Baščaršija', fuente: 'wikivoyage:en:Sarajevo' },
      { dato: 'La Vijećnica, el antiguo ayuntamiento de estilo pseudomorisco, se construyó entre 1892 y 1894', fuente: 'wikivoyage:en:Sarajevo' },
    ],
    refs: ['Wikivoyage'],
  },
];
