// Paseos a pie de Oxford (v58.40). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-oxford-ashmolean-radcliffe-high-street',
    nombre: 'Del Ashmolean al Magdalen Bridge por Radcliffe Square',
    wiki: 'Radcliffe Square',
    anclas: ['osm:w132734580@0.772', 'osm:w22763502@0.267', 'osm:w895264517@0.01', 'osm:w1675893@0.488', 'osm:w1160879673@0.346', 'osm:w2987960@0.325', 'osm:w39380970@0.177'],
    desde: 'Museo Ashmolean', hasta: 'Magdalen Bridge',
    desc: 'Entre el Museo Ashmolean y el Magdalen Bridge, por el corazón universitario: el Monumento a los Mártires, el Teatro Sheldonian, el Puente de los Suspiros, la Radcliffe Camera y la High Street.',
    tip: 'La torre de la iglesia de Santa María la Virgen tiene una de las mejores vistas de la ciudad; el Sheldonian fue el primer gran encargo de Christopher Wren.',
    nombra: ['b:wd-Q636400', 'b:wd-Q11125244', 'b:wd-Q83874', 'b:wd-Q3407626', 'wd:Q1602700', 'b:wd-Q581986', 'b:wd-Q5573206'],
    hechos: [
      { dato: 'La torre de la iglesia de Santa María la Virgen ofrece algunas de las mejores vistas de Oxford', fuente: 'wikivoyage:en:Oxford' },
      { dato: 'El Teatro Sheldonian fue el primer gran encargo de arquitectura de Christopher Wren', fuente: 'wikivoyage:en:Oxford' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-oxford-castillo-christ-church-botanico',
    nombre: 'Del Castillo de Oxford a Christ Church y el Jardín Botánico',
    wiki: 'Christ Church, Oxford',
    anclas: ['osm:w3083139@0.173', 'osm:w141323831@0.01', 'osm:w246717612@0.188', 'osm:w958210082@0', 'osm:w24449151@0.849', 'osm:w2987976@1'],
    desde: 'Castillo de Oxford', hasta: 'Jardín Botánico',
    desc: 'Entre el Castillo de Oxford y el Jardín Botánico, por el cruce de Carfax, la Tom Tower de Christ Church y el Broad Walk, el sendero que bordea la gran pradera de Christ Church Meadow.',
    tip: 'Christ Church está ligado a Lewis Carroll y fue escenario de la primera película de Harry Potter; el Jardín Botánico es el más antiguo de Gran Bretaña.',
    nombra: ['b:wd-Q2600886', 'osm:w141323831@0.01', 'b:wd-Q7817860', 'osm:w958210082@0.5', 'b:wd-Q2115661'],
    hechos: [
      { dato: 'Christ Church está asociado con Lewis Carroll y allí se filmó la primera película de Harry Potter', fuente: 'wikivoyage:en:Oxford' },
      { dato: 'El Jardín Botánico de la Universidad de Oxford es el más antiguo de Gran Bretaña', fuente: 'wikivoyage:en:Oxford' },
    ],
    refs: ['Wikivoyage'],
  },
];
