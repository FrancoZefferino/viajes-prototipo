// Paseos a pie de Lecce (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-lecce-rudiae-santa-croce',
    nombre: 'El barroco leccese: de Porta Rudiae a Santa Croce',
    wiki: 'Lecce Cathedral',
    anclas: ['b:wd-Q3908775', 'b:wd-Q1255737', 'b:wd-Q843722', 'b:wd-Q638743', 'b:wd-Q844111'],
    desde: 'Porta Rudiae', hasta: 'Basílica de Santa Croce',
    desc: "Del barroco de Lecce, de punta a punta: de la Porta Rudiae y la iglesia de San Giovanni Battista a la catedral, y de ahí a la Piazza Sant'Oronzo, con el Sedile y el anfiteatro romano, hasta la fachada de la basílica de Santa Croce.",
    tip: 'La fachada de Santa Croce tiene tanto detalle que conviene mirarla un buen rato: columnas, rosetón, telamones y nichos.',
    nombra: ['b:wd-Q3908775', 'b:wd-Q1255737', 'b:wd-Q843722', 'b:wd-Q638743', 'b:wd-Q2844410', 'b:wd-Q844111'],
    hechos: [
      { dato: 'La Porta Rudiae es la puerta más antigua de la ciudad; la reconstruyeron en 1703 en estilo barroco', fuente: 'wikivoyage:en:Lecce' },
      { dato: 'La iglesia de San Giovanni Battista tiene una fachada magnífica, con dos columnas acanaladas, terminada en 1728, a pocos pasos de la Porta Rudiae', fuente: 'wikivoyage:en:Lecce' },
      { dato: 'La catedral es un ejemplo maravilloso del barroco; casi toda la diseñó Giuseppe Zimbalo y se completó en 1689; el campanario está separado, en el lado este de la plaza', fuente: 'wikivoyage:en:Lecce' },
      { dato: 'El Palazzo del Seggio, o Sedile, es el antiguo ayuntamiento y mezcla la arquitectura gótica con la renacentista; está en medio de la Piazza Sant\'Oronzo', fuente: 'wikivoyage:en:Lecce' },
      { dato: 'El anfiteatro romano se construyó en el siglo II y podía recibir a más de veinticinco mil personas; hoy se usa para eventos religiosos, musicales y artísticos', fuente: 'wikivoyage:en:Lecce' },
      { dato: 'La basílica de Santa Croce es el mejor ejemplo del barroco de Lecce; se construyó entre 1549 y 1695 con tres arquitectos famosos: Gabriele Riccardi hizo el plano general y la parte baja de la fachada, Francesco Antonio Zimbalo el pórtico de columnas gemelas y el portal, y Cesare Penna el nivel alto de la fachada', fuente: 'wikivoyage:en:Lecce' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-lecce-porta-napoli-castillo',
    nombre: 'De Porta Napoli al Castillo de Carlos V',
    wiki: 'Castle of Charles V',
    anclas: ['b:wd-Q22100579', 'b:wd-Q1096334', 'b:wd-Q511193', 'b:wd-Q3662651'],
    desde: 'Porta Napoli', hasta: 'Castillo de Carlos V',
    desc: 'Del arco triunfal de la Porta Napoli, por la iglesia del Gesù y la iglesia de Santa Irene, hasta el castillo de Carlos V, con su pequeño museo del papel maché en el sótano.',
    tip: 'En el sótano del castillo hay un pequeño museo del papel maché, un arte muy propio de Lecce.',
    nombra: ['b:wd-Q22100579', 'b:wd-Q1096334', 'b:wd-Q511193', 'b:wd-Q3662651'],
    hechos: [
      { dato: 'La Porta Napoli es un arco triunfal levantado en 1548 para homenajear a Carlos V y agradecerle que fortificara la ciudad; se la conoce como la puerta de Nápoles porque de ahí salía el camino a esa capital del reino', fuente: 'wikivoyage:en:Lecce' },
      { dato: 'Sant\'Irene dei Teatini es una iglesia barroca majestuosa, con un exterior elegante y bastante sobrio que esconde un interior ricamente decorado', fuente: 'wikivoyage:en:Lecce' },
      { dato: 'El castillo de Carlos V es una fortaleza medieval majestuosa, reconstruida en la primera mitad del siglo XVI; hoy alberga exposiciones, eventos y conferencias', fuente: 'wikivoyage:en:Lecce' },
      { dato: 'En el sótano del castillo hay un pequeño museo dedicado al papel maché artístico, un arte único de Apulia: la mayoría de las estatuas de las iglesias de Lecce están hechas con ese material', fuente: 'wikivoyage:en:Lecce' },
    ],
    refs: ['Wikivoyage'],
  },
];
