// Paseos a pie de Padua (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-padua-scrovegni-piazze',
    nombre: 'De la Capilla Scrovegni a las plazas del centro de Padua',
    wiki: 'Scrovegni Chapel',
    anclas: ['b:wd-Q963954', 'b:wd-Q2739545', 'b:wd-Q3360829', 'b:wd-Q2517428', 'b:wd-Q3902382'],
    desde: 'Capilla Scrovegni', hasta: 'Piazza dei Signori',
    desc: 'De los frescos de Giotto al corazón de Padua: sale de la Capilla de los Scrovegni, pasa por el Caffè Pedrocchi y el Palazzo del Bo, y llega a la Piazza dei Signori por las plazas del mercado, junto al Palazzo della Ragione.',
    tip: 'La Capilla de los Scrovegni queda al norte del centro, no lejos de las estaciones de tren y de buses: es fácil sumarla al llegar a la ciudad.',
    nombra: ['b:wd-Q963954', 'b:wd-Q2739545', 'b:wd-Q3360829', 'b:wd-Q2517428', 'b:wd-Q3902382'],
    hechos: [
      { dato: 'Las paredes y los techos de la Capilla de los Scrovegni están cubiertos de frescos de Giotto, terminados entre 1303 y 1305; están muy bien conservados y algunas de sus técnicas se adelantaron a su tiempo', fuente: 'wikivoyage:en:Padua' },
      { dato: 'El Palazzo della Ragione es el gran edificio entre la Piazza della Frutta y la Piazza delle Erbe; en la planta baja hay pequeños puestos de mercado y arriba un único salón enorme con obras de arte y exposiciones ocasionales', fuente: 'wikivoyage:en:Padua' },
      { dato: 'En 2021 los ciclos de frescos del siglo XIV de Padua, entre ellos la Capilla de los Scrovegni, el Palazzo della Ragione y el baptisterio de la catedral, entraron en la lista de Patrimonio de la Humanidad de la UNESCO', fuente: 'wikivoyage:en:Padua' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-padua-santo-prato',
    nombre: 'De la Basílica del Santo al Prato della Valle',
    wiki: 'Prato della Valle',
    anclas: ['b:wd-Q810139', 'osm:w29985570@0.947', 'b:wd-Q219502', 'osm:w563803321'],
    desde: 'Basílica del Santo', hasta: 'Prato della Valle',
    desc: 'Del santuario más visitado de Padua al Orto Botanico, el jardín botánico más antiguo del mundo todavía en funcionamiento, y a la enorme plaza del Prato della Valle, rodeada por un canal con estatuas.',
    tip: 'En la plaza frente a la basílica está el Oratorio de San Giorgio, con frescos de dos discípulos de Giotto y casi siempre sin gente: se puede mirar sin apuro.',
    nombra: ['b:wd-Q810139', 'b:wd-Q1410739', 'b:wd-Q598892', 'b:wd-Q219502', 'b:wd-Q2636862'],
    hechos: [
      { dato: 'La Basílica del Santo es el sitio turístico más conocido de Padua: la construyeron enseguida después de la muerte del santo, en el siglo XIII, y guarda su tumba y reliquias importantes; las estatuas y el crucifijo del altar mayor, y la estatua ecuestre de la plaza, el Gattamelata, son de Donatello', fuente: 'wikivoyage:en:Padua' },
      { dato: 'El Oratorio de San Giorgio es una sala con frescos de dos discípulos de Giotto, junto a la plaza de la basílica; no son tan magníficos como los de la Capilla de los Scrovegni', fuente: 'wikivoyage:en:Padua' },
      { dato: 'El Orto Botanico es el jardín botánico más antiguo del mundo que sigue en funcionamiento, de la universidad, y está en la lista de la UNESCO desde 1997; tiene plantas carnívoras y una colina con senderos en doble hélice', fuente: 'wikivoyage:en:Padua' },
      { dato: 'El Prato della Valle tiene 90.000 metros cuadrados y es la plaza más grande de Italia; fue un teatro romano y después un campo de ferias, y en 1775 la rehicieron como está hoy: un gran césped central rodeado por un canal con estatuas; la basílica de Santa Giustina está en uno de sus lados', fuente: 'wikivoyage:en:Padua' },
    ],
    refs: ['Wikivoyage'],
  },
];
