// Paseos a pie de Piran (v58.45). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-piran-punta-tartini-murallas',
    nombre: 'De la punta de Piran a las murallas',
    wiki: 'Walls of Piran',
    anclas: ['osm:w121913535@0.874', 'osm:w121913539@0.839', 'osm:w1181020594@0.76', 'osm:w150716691@0.027', 'osm:w25946387@0.8', 'osm:w25946384@0.044'],
    desde: 'Punta de Piran', hasta: 'Murallas de Piran',
    desc: 'Entre la punta de la península y las murallas: la plaza Primero de Mayo, la plaza Tartini, la iglesia de San Jorge en lo alto y las torres de la muralla.',
    tip: 'La plaza Tartini, de forma ovalada y con la estatua del violinista, fue antes la marina: cuando se llenó de sedimentos, la pavimentaron con piedra blanca.',
    nombra: ['osm:w121913535@0.874', 'b:wd-Q15985313', 'osm:w150716691@0.027', 'b:wd-Q2913498', 'b:wd-Q7963237'],
    hechos: [
      { dato: 'La plaza Tartini, ovalada y con la estatua del violinista Giuseppe Tartini, fue la marina; cuando se llenó de sedimentos la pavimentaron con piedra blanca', fuente: 'wikivoyage:en:Piran' },
      { dato: 'La iglesia de San Jorge, renacentista veneciana de principios del siglo XVI, está en lo alto de una colina', fuente: 'wikivoyage:en:Piran' },
    ],
    refs: ['Wikivoyage'],
  },
];
