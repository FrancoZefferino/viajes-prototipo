// Paseos a pie de Canterbury (v58.40). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-canterbury-westgate-catedral-san-martin',
    nombre: 'De las torres de Westgate a la iglesia de San Martín',
    wiki: 'Canterbury Cathedral',
    anclas: ['osm:w4418329@1', 'osm:w185968135@0.462', 'osm:w4451891@0', 'osm:w132519084@0.822', 'osm:w1184149814@0.852', 'osm:w301567630@0.781'],
    desde: 'Torres de Westgate', hasta: 'Iglesia de San Martín',
    desc: 'Entre las torres de Westgate y la iglesia de San Martín: High Street, la entrada de la catedral de Canterbury y las ruinas de la abadía de San Agustín, patrimonio mundial.',
    tip: 'En la catedral, famosa por el asesinato de Thomas Becket en 1170, están enterrados el rey Enrique IV y el Príncipe Negro.',
    nombra: ['b:wd-osmw151490626', 'osm:w185968135@0.462', 'b:wd-Q29265', 'b:wd-Q334303', 'b:wd-Q840462'],
    hechos: [
      { dato: 'En la catedral de Canterbury están enterrados Enrique IV y el Príncipe Negro, y es famosa por el asesinato de Thomas Becket en 1170', fuente: 'wikivoyage:en:Canterbury (England)' },
      { dato: 'La iglesia de San Martín forma parte del sitio Patrimonio de la Humanidad y es la iglesia parroquial más antigua de Inglaterra aún en uso', fuente: 'wikivoyage:en:Canterbury (England)' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-canterbury-castillo-dane-john-westgate',
    nombre: 'Del castillo a Westgate por los jardines y las murallas',
    wiki: 'Westgate, Canterbury',
    anclas: ['osm:w23463818@0.062', 'osm:w15586569@0.487', 'osm:w15551818@0.48', 'osm:w185968135@0.462', 'osm:w4418329@1'],
    desde: 'Castillo de Canterbury', hasta: 'Torres de Westgate',
    desc: 'Entre el castillo de Canterbury y las torres de Westgate: los jardines de Dane John junto a las murallas, el museo romano y el Beaney, sobre High Street.',
    tip: 'El Beaney es un espléndido edificio victoriano con arte decorativo y pinturas; desde la azotea de las torres de Westgate se ve toda la calle principal.',
    nombra: ['b:wd-Q2968772', 'b:wd-osmw4489067', 'b:wd-Q7362097', 'b:wd-osmn435798224', 'b:wd-osmw151490626'],
    hechos: [
      { dato: 'El Beaney House of Art and Knowledge es un espléndido edificio victoriano con colecciones de artes decorativas y pinturas', fuente: 'wikivoyage:en:Canterbury (England)' },
      { dato: 'Desde la azotea de las torres de Westgate hay una excelente vista por la calle principal', fuente: 'wikivoyage:en:Canterbury (England)' },
    ],
    refs: ['Wikivoyage'],
  },
];
