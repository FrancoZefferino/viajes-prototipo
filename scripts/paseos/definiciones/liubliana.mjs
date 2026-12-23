// Paseos a pie de Liubliana (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-liubliana-dragones-triple-puente-congreso',
    nombre: 'Por el Ljubljanica: del puente de los Dragones al Congreso',
    wiki: 'Dragon Bridge (Ljubljana)',
    anclas: ['osm:w1223484005@0.81', 'osm:w197347807@0.126', 'osm:w453076140@0.373', 'osm:w5033210@0.178', 'osm:w883439866@0.027', 'osm:w1223800342@0'],
    desde: 'Puente de los Dragones', hasta: 'Plaza del Congreso',
    desc: 'Entre el puente de los Dragones y la plaza del Congreso: el mercado central, el Triple Puente, el ayuntamiento y el puente de los Zapateros, junto al Ljubljanica.',
    tip: 'En la plaza del Congreso, en 1988, hubo la primera manifestación libre, comienzo de la primavera eslovena.',
    nombra: ['b:wd-Q660029', 'b:wd-Q12034073', 'b:wd-Q676315', 'b:wd-Q3444329', 'b:wd-Q5138810', 'b:wd-Q5160826'],
    hechos: [
      { dato: 'En 1988 se hizo en la plaza del Congreso la primera manifestación libre, comienzo de la primavera eslovena que llevó a la independencia en 1991', fuente: 'wikivoyage:en:Ljubljana' },
      { dato: 'El puente de los Dragones se terminó en 1901 y lo custodian cuatro dragones del escudo de la ciudad', fuente: 'wikivoyage:en:Ljubljana' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-liubliana-preseren-parque-tivoli',
    nombre: 'De la plaza Prešeren al parque Tivoli',
    wiki: 'Tivoli City Park',
    anclas: ['osm:w5033058@0.916', 'osm:w914191012@0.89', 'osm:w24764259@0.35'],
    desde: 'Plaza Prešeren', hasta: 'Parque Tivoli',
    desc: 'Entre la plaza Prešeren y el parque Tivoli, el principal de la ciudad: el Triple Puente, la Ópera, el Museo Nacional de Eslovenia y el Museo de Arte Moderno.',
    tip: 'La estatua de la plaza es de France Prešeren (1800-1849), el poeta nacional esloveno.',
    nombra: ['b:wd-Q1889515', 'b:wd-Q7242492', 'b:wd-Q676315', 'b:wd-Q7541826', 'b:wd-Q2033282', 'b:wd-Q11234584', 'b:wd-Q2428528'],
    hechos: [
      { dato: 'El parque Tivoli es el principal parque de la ciudad', fuente: 'wikivoyage:es:Liubliana' },
      { dato: 'La estatua de la plaza Prešeren es del poeta nacional France Prešeren (1800-1849)', fuente: 'wikivoyage:es:Liubliana' },
      { dato: 'La plaza Prešeren, al norte del Triple Puente, tiene la estatua del poeta nacional esloveno', fuente: 'wikivoyage:en:Ljubljana' },
    ],
    refs: ['Wikivoyage'],
  },
];
