// Paseos a pie de Tallin (v58.43). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-tallin-puerta-viru-ayuntamiento-pikk-margarita',
    nombre: 'La ciudad baja: de la puerta de Viru a Margarita la Gorda',
    wiki: 'Tallinn Old Town',
    anclas: ['osm:w1536203397@0.268', 'osm:w279249711@0.434', 'osm:w4852572@0.889', 'osm:w60100469@0.353', 'osm:w50587252@0.149'],
    desde: 'Puerta de Viru', hasta: 'Torre Margarita la Gorda',
    desc: 'Entre la puerta de Viru y la torre Margarita la Gorda: la plaza del ayuntamiento, la calle Pikk y la iglesia de San Olaf, de punta a punta por la ciudad baja.',
    tip: 'La torre Margarita la Gorda, la más grande de las murallas, alberga el museo marítimo de Estonia.',
    nombra: ['b:wd-Q12378759', 'b:wd-Q904057', 'osm:w4852572@0.889', 'b:wd-Q834511', 'b:wd-Q282994'],
    hechos: [
      { dato: 'El museo marítimo de Estonia está dentro de la torre más grande de las murallas de Tallin, la «Margarita la Gorda»', fuente: 'wikivoyage:en:Tallinn' },
      { dato: 'El ayuntamiento de Tallin, de fines del siglo XIV y principios del XV, es el más antiguo de los países nórdicos y bálticos', fuente: 'wikivoyage:en:Tallinn' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-tallin-toompea-catedrales-mirador-patkuli',
    nombre: 'La colina de Toompea hasta el mirador Patkuli',
    wiki: 'Toompea Castle',
    anclas: ['osm:w8100430@0.5', 'osm:w28265060@0.318', 'osm:w8100429@0.72', 'osm:w43874749@0.145', 'osm:n557300914', 'osm:n60687756'],
    desde: 'Torre Kiek in de Kök', hasta: 'Mirador Patkuli',
    desc: 'Entre la torre de artillería Kiek in de Kök y el mirador Patkuli, por Toompea: el castillo, la catedral de Alejandro Nevski, la de Santa María y el mirador Kohtuotsa.',
    tip: 'El castillo de Toompea es la sede del Riigikogu, el parlamento de Estonia.',
    nombra: ['b:wd-Q914562', 'b:wd-Q859010', 'b:wd-Q568214', 'b:wd-Q937320', 'osm:n557300914', 'osm:n60687756'],
    hechos: [
      { dato: 'El castillo de Toompea es la sede del Riigikogu, el parlamento de Estonia', fuente: 'wikivoyage:en:Tallinn' },
      { dato: 'La catedral de Alejandro Nevski, con cúpulas en forma de cebolla, se construyó entre 1894 y 1900, durante la rusificación', fuente: 'wikivoyage:en:Tallinn' },
    ],
    refs: ['Wikivoyage'],
  },
];
