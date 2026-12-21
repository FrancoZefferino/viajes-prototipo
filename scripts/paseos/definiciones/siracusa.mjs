// Paseos a pie de Siracusa (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: la zona arqueológica de Neapolis (Teatro Griego, Latomia del Paradiso, Altar de Hierón y anfiteatro): los accesos del parque son por calles distintas y a pie
// el servicio da rodeos de 2 a 2,8 veces la línea recta entre un monumento y el siguiente; la alternativa por las calles del entorno repite tramos (retroceso de 17 %).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-siracusa-ortigia-maniace',
    nombre: 'De Ortigia al Castello Maniace, pasando por la catedral',
    wiki: 'Cathedral of Syracuse',
    anclas: ['b:wd-Q619477', 'b:wd-Q1736222', 'b:wd-Q3673134', 'b:wd-Q3747483', 'osm:n9134445617'],
    desde: 'Templo de Apolo', hasta: 'Castello Maniace',
    desc: 'Por la isla de Ortigia, de las ruinas del Templo de Apolo, junto al puente, a la Piazza Duomo, con la catedral levantada sobre un templo griego, y de ahí por la iglesia de Santa Lucia alla Badia hasta la Fuente Aretusa y el Castello Maniace, en la punta de la isla.',
    tip: 'La Fuente Aretusa es un estanque de agua dulce rodeado de papiros: un lugar tranquilo para hacer una pausa.',
    nombra: ['b:wd-Q619477', 'b:wd-Q1736222', 'b:wd-Q3673134', 'b:wd-Q3747483', 'b:wd-Q587949'],
    hechos: [
      { dato: 'Del templo de Apolo quedan dos columnas y parte del muro; no se puede entrar, solo mirar por encima de las rejas', fuente: 'wikivoyage:en:Syracuse (Italy)' },
      { dato: 'La catedral se construyó como templo griego de Atenea en el siglo V a. C., sobre cimientos más antiguos; en el siglo VII la convirtieron en iglesia, aprovechando casi toda su construcción, incluidas las columnas dóricas; en el siglo IX fue mezquita y en el XI los normandos la volvieron iglesia, con un techo nuevo y mosaicos en los ábsides; después del terremoto de 1693 la reconstruyeron en estilo barroco', fuente: 'wikivoyage:en:Syracuse (Italy)' },
      { dato: 'En el ábside de Santa Lucia alla Badia había un gran cuadro de Caravaggio, el «Entierro de santa Lucía», que se devolvió a otra iglesia de la ciudad', fuente: 'wikivoyage:en:Syracuse (Italy)' },
      { dato: 'La Fuente Aretusa es un estanque con una fuente de agua dulce rodeado de papiros, que inspiró a muchos poetas y escritores; según la leyenda, Alfeo se enamoró de la ninfa Aretusa y Artemisa la convirtió en fuente para salvarla', fuente: 'wikivoyage:en:Syracuse (Italy)' },
      { dato: 'El Castello Maniace es la fortaleza más chica y más tardía de las dos que custodiaban Ortigia, y sigue en pie en el extremo sur; tiene bastiones de estilo Vauban y un foso seco entre el fuerte y la ciudad', fuente: 'wikivoyage:en:Syracuse (Italy)' },
    ],
    refs: ['Wikivoyage'],
  },
];
