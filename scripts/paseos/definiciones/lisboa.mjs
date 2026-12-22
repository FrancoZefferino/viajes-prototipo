// Paseos a pie de Lisboa (v58.37): los 5 de siempre, revisados con el método de la v58.21. Conservan su id (deSiempre) y su orden.
// Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-li-alfama', deSiempre: true,
    nombre: 'Alfama: de la Sé al Castillo',
    wiki: 'Alfama',
    anclas: ['osm:w41552557@0', 'osm:w444428190@0.877', 'osm:w98323044@0.206', 'osm:w238560035@0.791', 'osm:w362618856@0.318'],
    desde: 'La Sé', hasta: 'Castillo de San Jorge',
    desc: 'Por Alfama, el barrio más antiguo de Lisboa, entre la catedral y el Castillo de San Jorge, con los miradores de Santa Luzia y Portas do Sol sobre los tejados y el río.',
    tip: 'El mirador de Santa Luzia es una buena parada: desde ahí se ven los tejados de Alfama y el Tajo.',
    nombra: ['b:li-se', 'b:li-luzia', 'osm:w98323044@0.206', 'b:li-castillo'],
    hechos: [
      { dato: 'Alfama es el barrio más antiguo de Lisboa, de origen árabe, y en él están el castillo y la catedral', fuente: 'wikivoyage:es:Lisboa' },
      { dato: 'El mirador de Santa Luzia tiene vistas sobre los tejados y el río', fuente: 'wikivoyage:en:Lisbon/Alfama' },
      { dato: 'La catedral se levantó en 1147 y sobrevivió a varios terremotos', fuente: 'wikivoyage:en:Lisbon/Alfama' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-li-baixa', deSiempre: true,
    nombre: 'Baixa y Chiado: del Comercio al Carmo',
    wiki: 'Lisbon Baixa',
    anclas: ['b:wd-Q18476235', 'osm:w689384704@0.797', 'osm:w1313428454@0.01', 'osm:w27175698@0', 'osm:w19744960@0.437'],
    desde: 'Plaza del Comercio', hasta: 'Rua Garrett',
    desc: 'La Baixa y el Chiado, entre la Plaza del Comercio y la Rua Garrett: el arco de la Rua Augusta, el Rossio, el elevador de Santa Justa y las ruinas del convento do Carmo.',
    tip: 'En la puerta de A Brasileira, en la Rua Garrett, está la estatua de Fernando Pessoa: era uno de sus cafés preferidos.',
    nombra: ['b:li-comercio', 'b:li-augusta', 'b:li-justa', 'osm:w1313428454@0.01', 'wd:Q1146790', 'osm:w19744960@0.437'],
    hechos: [
      { dato: 'La Plaza del Comercio mira al río y es el comienzo del centro, con la estatua ecuestre del rey José I en el medio', fuente: 'wikivoyage:en:Lisbon/Baixa' },
      { dato: 'El elevador de Santa Justa da una vista vertical de las calles de la Baixa, junto al Carmo', fuente: 'wikivoyage:en:Lisbon/Baixa' },
      { dato: 'La iglesia del convento do Carmo es un monumento del terremoto de 1755, que derribó su techo y dejó los arcos góticos', fuente: 'wikivoyage:en:Lisbon/Bairro Alto' },
      { dato: 'A Brasileira es un café clásico que era el lugar preferido de Fernando Pessoa, cuya estatua está en la puerta', fuente: 'wikivoyage:en:Lisbon/Bairro Alto' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-li-belem', deSiempre: true,
    nombre: 'Belém: de los Jerónimos a la Torre',
    wiki: 'Belém Tower',
    anclas: ['osm:w675669998@0.381', 'osm:w160541103@0.075', 'osm:w50824719@0.618', 'b:wd-Q1133712', 'osm:w181368967@0.394'],
    desde: 'Monasterio de los Jerónimos', hasta: 'Torre de Belém',
    desc: 'Por Belém, entre el Monasterio de los Jerónimos y la Torre de Belém, pasando por los jardines frente al monasterio y el Monumento a los Descubrimientos, a orillas del Tajo.',
    tip: 'El Monumento a los Descubrimientos tiene un ascensor hasta la cima, con una gran vista de Belém.',
    nombra: ['b:li-jeronimos', 'b:wd-Q1133712', 'b:li-belem'],
    hechos: [
      { dato: 'El monasterio de los Jerónimos, del siglo XVI, es un gran ejemplo del gótico manuelino', fuente: 'wikivoyage:en:Lisbon/Belém' },
      { dato: 'El Monumento a los Descubrimientos está en la ribera del Tajo y tiene un ascensor a la cima con vista de Belém', fuente: 'wikivoyage:en:Lisbon/Belém' },
      { dato: 'La Torre de Belém es una torre fortificada de comienzos del siglo XVI, lo último que veían los navegantes al partir', fuente: 'wikivoyage:en:Lisbon/Belém' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-li-bairro', deSiempre: true,
    nombre: 'Bairro Alto y sus miradores',
    wiki: 'Bairro Alto',
    anclas: ['osm:w97306162@0.5', 'osm:w97306179@0.862', 'osm:w149309274@0.794', 'osm:w242888804@0.476', 'b:li-alcantara'],
    desde: 'Largo do Chiado', hasta: 'São Pedro de Alcântara',
    desc: 'Entre el Largo do Chiado y el mirador de São Pedro de Alcântara, por las calles del Bairro Alto, un barrio de arquitectura antigua, restaurantes y casas de fado.',
    tip: 'El mirador de São Pedro de Alcântara es un jardín en terraza sobre el Elevador da Glória: un buen lugar para mirar la ciudad.',
    nombra: ['b:wd-Q10064', 'b:wd-Q1370629', 'b:li-alcantara'],
    hechos: [
      { dato: 'El Bairro Alto es uno de los barrios que mejor conserva su arquitectura, con muchos restaurantes y casas de fado', fuente: 'wikivoyage:es:Lisboa' },
      { dato: 'El jardín de São Pedro de Alcântara es un mirador en terraza sobre el Elevador da Glória', fuente: 'wikivoyage:en:Lisbon/Bairro Alto' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-li-tejo', deSiempre: true,
    nombre: 'Junto al Tajo: de Cais do Sodré al Campo das Cebolas',
    wiki: 'Praça do Comércio',
    anclas: ['osm:w483190530@0.822', 'osm:w599419209@0', 'osm:w189781497@0.022', 'osm:w23658447@0.502'],
    desde: 'Cais do Sodré', hasta: 'Campo das Cebolas',
    desc: 'Junto al Tajo, entre Cais do Sodré y el Campo das Cebolas, por la Ribeira das Naus y la Plaza del Comercio, con el muelle de las columnas sobre el agua y la Casa dos Bicos al lado del Campo das Cebolas.',
    tip: 'La Plaza del Comercio se conoce también como Terreiro do Paço: antes del terremoto de 1755 allí estaba el palacio.',
    nombra: ['osm:w1270762940@0.489', 'b:li-comercio', 'osm:w189781497@0.022', 'osm:w96628628'],
    hechos: [
      { dato: 'La Plaza del Comercio mira al río y se conoce como Terreiro do Paço porque antes del terremoto de 1755 allí estaba el palacio', fuente: 'wikivoyage:en:Lisbon/Baixa' },
      { dato: 'El Cais das Colunas es un muelle peatonal junto al agua, frente a la Plaza del Comercio', fuente: 'osm:w189781497' },
      { dato: 'La Casa dos Bicos es un edificio histórico de Lisboa junto al Campo das Cebolas', fuente: 'wikidata:Q2700618' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
