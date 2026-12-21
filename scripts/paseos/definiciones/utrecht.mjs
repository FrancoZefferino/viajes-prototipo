// Paseos a pie de Utrecht. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: ninguno. No se exploró un tercer paseo (Maliebaan, Wilhelminapark y la Rietveld Schröderhuis).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-utrecht-oudegracht',
    nombre: 'Utrecht: el Oudegracht, del Jacobibrug al Geertebrug',
    wiki: 'Oudegracht',
    anclas: ['osm:w35383407@0.44', 'osm:w35383407@1', 'osm:w34882407@0.275', 'osm:w34882407@0.597', 'osm:w34882407@0.834', 'osm:w34882407@1', 'osm:w7057260@0.5', 'osm:w7010423@0.5', 'osm:w7010666@0.993', 'osm:w37411189@0.307', 'osm:w37411189@0.488'],
    desde: 'Jacobibrug', hasta: 'Geertebrug',
    desc: 'El paseo une el Jacobibrug, cerca de la Jacobikerk, con el Geertebrug a lo largo del Oudegracht, un canal importante que cruza el centro de Utrecht, y pasa por el Winkel van Sinkel y la Buurkerk.',
    tip: 'Muchos sótanos del canal están a nivel del agua: antes servían para almacenar y comerciar y hoy alojan restaurantes y bares. La Stadhuisbrug es quizá el puente más famoso del Oudegracht.',
    nombra: ['osm:w1433617209', 'osm:w7010260', 'osm:w34882407', 'b:wd-Q1878995', 'wd:Q2496077', 'b:wd-Q2150534', 'osm:w293157886'],
    hechos: [
      { dato: 'El Oudegracht es un canal importante que cruza el centro de Utrecht', fuente: 'wikivoyage:en:Utrecht' },
      { dato: 'Muchos sótanos del Oudegracht están a nivel del agua; antes se usaban para almacenar y comerciar y hoy alojan restaurantes y bares', fuente: 'wikivoyage:en:Utrecht' },
      { dato: 'La Stadhuisbrug es quizá el puente más famoso del Oudegracht', fuente: 'wikivoyage:en:Utrecht' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-utrecht-pieterskerk-domtoren-centraal-museum',
    nombre: 'Utrecht: de la Pieterskerk a la Domtoren y el Centraal Museum',
    wiki: 'Dom Tower of Utrecht',
    anclas: ['osm:w7010355@1', 'osm:w35380434@0', 'osm:w33690949@0.5', 'osm:w7010312@0.5', 'osm:w7010430@0.517', 'osm:w7010419@0.693', 'osm:w373551063@0'],
    desde: 'Pieterskerk', hasta: 'Centraal Museum',
    desc: 'Entre la Pieterskerk y el Centraal Museum, el paseo pasa por el Paushuize, que mandó construir Adriano VI, el único papa neerlandés; por la catedral de San Martín y la Domtoren; y por el museo Catharijneconvent, con una gran colección de objetos cristianos históricos.',
    tip: 'La nave de la iglesia se derrumbó en 1674 por una tormenta; por eso la Domtoren quedó separada de ella por la Domplein.',
    nombra: ['b:wd-Q2094317', 'osm:n1904356158', 'b:wd-Q936545', 'b:wd-Q3368242', 'b:wd-Q1954426', 'b:wd-Q260913', 'b:wd-Q2724638'],
    hechos: [
      { dato: 'El Paushuize lo hizo construir Adriano VI, nacido en Utrecht, el único papa neerlandés', fuente: 'wikivoyage:en:Utrecht' },
      { dato: 'El huracán de 1674 derrumbó la nave de la iglesia Dom, y por eso la Domtoren y la iglesia están separadas por la Domplein', fuente: 'wikivoyage:en:Utrecht' },
      { dato: 'El museo Catharijneconvent tiene una gran colección de objetos cristianos históricos', fuente: 'wikivoyage:en:Utrecht' },
    ],
    refs: ['Wikivoyage'],
  },
];
