// Paseos a pie de Sintra. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados (no se aflojó ningún límite):
//  · Estación → Palácio Nacional → Quinta da Regaleira → Miradouro de Seteais: dos tramos daban rodeo 1,56 y 1,57 (máximo 1,5) y el mirador (osm:n10263204510) queda a 123 m de cualquier camino; el paseo se acortó y termina en la Regaleira.
//  · Palácio Nacional → Castelo dos Mouros → Palácio da Pena: el último tramo hasta el palacio va por senderos del parque sin nombre (no hay anclas bajadas) y el rodeo da entre 2,2 y 3,15 (máximo 1,5).
//  · Regaleira → Palácio de Monserrate: un solo tramo de unos 2,5 km por la Rua Barbosa du Bocage con rodeo 1,47, casi en la falla; no se siguió (el encargo es de 1 a 2 paseos y ya hay dos).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-sintra-estacion-palacio-nacional-regaleira',
    nombre: 'Sintra: de la estación al Palácio Nacional y la Quinta da Regaleira',
    wiki: 'Sintra National Palace',
    anclas: ['wd:Q801446', 'osm:w49867009@0.604', 'osm:w50464110@0.231', 'osm:w173080995@0.699', 'osm:w37831395@0.548', 'osm:w60099543@0.942', 'osm:w96516394@0.322', 'osm:w169733101@0.5', 'osm:w96516358@0.534', 'osm:w169148286@0.435', 'osm:w169148286@0.072', 'osm:w169736522@0.2', 'osm:w169736522@0.497', 'osm:w169736522@0.769', 'osm:w60099540@0.5'],
    desde: 'Estação de Sintra', hasta: 'Quinta da Regaleira',
    desc: 'Entre la Estação de Sintra y la Quinta da Regaleira, el paseo pasa por el Palácio Nacional, con sus dos altas chimeneas de cocina, y por la Rua das Padarias. La Regaleira es una finca con muchos símbolos masónicos y un pozo iniciático en forma de torre invertida.',
    tip: 'Los azulejos cubren la mayoría del Palácio Nacional, también en la fachada.',
    nombra: ['wd:Q801446', 'b:wd-Q532399', 'osm:w169733101', 'b:wd-Q2630165'],
    hechos: [
      { dato: 'Lo más llamativo del exterior del Palácio Nacional son las dos altas chimeneas de cocina', fuente: 'wikivoyage:es:Sintra' },
      { dato: 'La mayoría del Palácio Nacional está cubierta de azulejos, tanto por dentro como en la fachada', fuente: 'wikivoyage:es:Sintra' },
      { dato: 'La Quinta da Regaleira tiene muchos símbolos masónicos y un Poço Iniciático que parece una torre al revés', fuente: 'wikivoyage:es:Sintra' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-sintra-palacio-nacional-castelo-dos-mouros',
    nombre: 'Sintra: del Palácio Nacional al Castelo dos Mouros',
    wiki: 'Castle of the Moors',
    anclas: ['osm:w96516394@0.911', 'osm:w50464096@0.5', 'osm:w169733099@0.5', 'osm:w30798922@0.4', 'osm:w30798922@0.85', 'osm:w1530987354@0.5', 'osm:w170825493@0.618', 'osm:w170825493@0.238', 'osm:w169733105@0.778', 'osm:w169733105@0.192', 'osm:w169733107@0.504', 'osm:w169733107@0.77'],
    desde: 'Palácio Nacional', hasta: 'Castelo dos Mouros',
    desc: 'Entre el Palácio Nacional y el Castelo dos Mouros, el paseo pasa por la Rua da Ferraria, la Calçada dos Clérigos, la Rampa do Castelo y el Caminho de Santa Maria. El Castelo dos Mouros, construido por los moros y hoy en ruinas, vale más por sus vistas que por lo que hay dentro.',
    tip: 'Conviene llevar un mapa del sendero del castillo, aunque está bastante bien señalizado; las murallas son angostas en varios tramos y no tienen barandas.',
    nombra: ['b:wd-Q532399', 'osm:w50464096', 'osm:w30798922', 'osm:w1530987354', 'osm:w169733107', 'osm:r10347729'],
    hechos: [
      { dato: 'El Castelo dos Mouros lo crearon los nuevos gobernantes musulmanes de Al-Ándalus al fortificar una de las cimas de la sierra, y hoy quedan sus ruinas ("The new rulers fortified one of the mountain tops, creating what is today called The Castle of the Moors"; "the remains of the Moorish Castle")', fuente: 'wikivoyage:en:Sintra' },
      { dato: 'Dentro del Castelo dos Mouros no hay mucho que ver, pero las vistas son impresionantes', fuente: 'wikivoyage:es:Sintra' },
      { dato: 'El sendero al castillo está razonablemente bien señalizado, pero es mejor obtener un mapa', fuente: 'wikivoyage:es:Sintra' },
      { dato: 'Las murallas del Castelo dos Mouros son muy estrechas en algunos lugares y carecen de barandillas de seguridad', fuente: 'wikivoyage:es:Sintra' },
    ],
    refs: ['Wikivoyage'],
  },
];
