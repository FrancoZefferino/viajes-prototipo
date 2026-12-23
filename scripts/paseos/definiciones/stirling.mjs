// Paseos a pie de Stirling (v58.41). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-stirling-casco-antiguo-castillo',
    nombre: 'Por el casco antiguo de Stirling hasta el castillo',
    wiki: 'Stirling Castle',
    anclas: ['osm:w4828183@0.486', 'osm:w432584902@1', 'osm:w326154763@0.189', 'osm:w5772356@0', 'osm:w62967395@0.567'],
    desde: 'Port Street', hasta: 'Castillo de Stirling',
    desc: 'Entre la peatonal Port Street y el castillo de Stirling: King Street, la antigua cárcel, la iglesia Holy Rude, la fachada de Mar\'s Wark y la calle del castillo, en lo alto del peñón.',
    tip: 'En la iglesia Holy Rude, del siglo XV y con vitrales, fue coronado Jacobo VI de Escocia; al lado hay un cementerio antiguo.',
    nombra: ['osm:w4828183@0.486', 'osm:w432584902@1', 'b:wd-osmw136841145', 'b:wd-Q1783051', 'b:wd-osmw136841160', 'b:wd-Q756268'],
    hechos: [
      { dato: 'En la iglesia Holy Rude, del siglo XV y con vitrales, fue coronado Jacobo VI de Escocia, y al lado hay un cementerio', fuente: 'wikivoyage:en:Stirling' },
      { dato: 'El castillo de Stirling está sobre un peñón con acantilados en tres de sus lados', fuente: 'wikivoyage:en:Stirling' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-stirling-castillo-puente-viejo',
    nombre: 'Del castillo de Stirling al puente viejo sobre el Forth',
    wiki: 'Stirling Old Bridge',
    anclas: ['osm:w62967395@0.567', 'osm:w326154752@0', 'osm:w281527135@0.518'],
    desde: 'Castillo de Stirling', hasta: 'Puente viejo',
    desc: 'Entre el castillo y el puente viejo de Stirling, bajando del peñón hacia el río Forth: las calles de la parte alta y, al final, el puente de piedra, hoy peatonal.',
    tip: 'El puente viejo es hoy solo para caminar; aguas arriba estaba el puente de madera de la batalla de Stirling Bridge, en 1297.',
    nombra: ['b:wd-Q756268', 'b:wd-Q2455138'],
    hechos: [
      { dato: 'El puente viejo de Stirling es peatonal y reemplazó a un puente de madera, aguas arriba, donde se libró la batalla de Stirling Bridge en 1297', fuente: 'wikivoyage:en:Stirling' },
    ],
    refs: ['Wikivoyage'],
  },
];
