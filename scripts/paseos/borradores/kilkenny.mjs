// Paseos a pie de Kilkenny (v58.44). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-kilkenny-castillo-milla-medieval-canicio',
    nombre: 'La Milla Medieval: del castillo a San Canicio',
    wiki: 'Kilkenny Castle',
    anclas: ['osm:w28052126@0.664', 'osm:w1278912935@0.451', 'osm:w26649535@0.496', 'osm:w259897123@1', 'osm:w28211823@0.51'],
    desde: 'Castillo de Kilkenny', hasta: 'Catedral de San Canicio',
    desc: 'Entre el castillo de Kilkenny y la catedral de San Canicio, la llamada Milla Medieval: High Street con el Tholsel, Parliament Street con la Rothe House e Irishtown.',
    tip: 'La ciudad creció a partir del siglo VI alrededor de donde hoy está la catedral de San Canicio.',
    nombra: ['b:wd-Q2453267', 'b:wd-osmw856603007', 'b:wd-Q3752845', 'b:wd-Q748903'],
    hechos: [
      { dato: 'La ciudad de Kilkenny empezó a crecer en el siglo VI alrededor de lo que hoy es la catedral de San Canicio', fuente: 'wikivoyage:en:Kilkenny' },
      { dato: 'La «Milla Medieval» va del castillo por High Street (Tholsel) y Parliament Street (Rothe House) hasta Irishtown y la catedral', fuente: 'wikivoyage:en:Kilkenny' },
    ],
    refs: ['Wikivoyage'],
  },
];
