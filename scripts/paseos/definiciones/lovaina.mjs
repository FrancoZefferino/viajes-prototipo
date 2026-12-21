// Paseos a pie de Lovaina. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: ninguno por incumplir los límites. No se probaron la Abdij van 't Park y el castillo de Arenberg (a más de 2 km de la Grote Markt),
// ni el Hortus Botanicus ni el Sint-Donatuspark.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-lovaina-grote-markt-naamsestraat-groot-begijnhof',
    nombre: 'Lovaina: de la Grote Markt al Groot Begijnhof por la Naamsestraat',
    wiki: 'Great Beguinage, Leuven',
    anclas: ['osm:w3616407@0.1', 'osm:w13061115@0.5', 'osm:w13066183@0.5', 'osm:w95890227@0', 'osm:w24471494@1', 'osm:w722950802@0.336'],
    desde: 'Grote Markt', hasta: 'Groot Begijnhof',
    desc: 'Entre la Grote Markt, con su ayuntamiento gótico, y el Groot Begijnhof, el mayor de los dos beguinajes de la ciudad, el paseo pasa por la Lakenhal, la sede administrativa de la universidad, por la Oude Markt, llena de bares y restaurantes, y por la iglesia de San Miguel.',
    tip: 'Muchas de las casas que parecen antiguas son reconstrucciones de edificios destruidos en la Primera Guerra Mundial: llevan un letrero tallado con el escudo de la ciudad y el año 1914.',
    nombra: ['b:wd-Q4766627', 'b:wd-Q940882', 'b:wd-Q1049301', 'b:wd-Q1959442', 'b:wd-Q2792167', 'b:wd-Q1502706'],
    hechos: [
      { dato: 'El ayuntamiento de Lovaina es un edificio gótico ricamente decorado en la Grote Markt ("A richly decorated Gothic building on the Grote Markt")', fuente: 'wikivoyage:en:Leuven' },
      { dato: 'El Groot Begijnhof es el mayor de los dos beguinajes de la ciudad ("the larger of the two in the town")', fuente: 'wikivoyage:en:Leuven' },
      { dato: 'La Lakenhal es el centro administrativo de la universidad ("The administrative centre of the K.U. Leuven")', fuente: 'wikivoyage:en:Leuven' },
      { dato: 'La Oude Markt está llena de bares y restaurantes ("Old Market (Oude Markt), filled with bars and restaurants")', fuente: 'wikivoyage:en:Leuven' },
      { dato: 'La mayoría de las casas de aspecto antiguo son reconstrucciones de edificios destruidos en la Primera Guerra Mundial y llevan un letrero de piedra con el escudo de Lovaina y la indicación 1914 ("most of the common houses that look old are actually (non-faithful) reconstructions of buildings that were destroyed in the First World War; these buildings carry a stone-carved sign with the coat of arm of Leuven and the indication")', fuente: 'wikivoyage:en:Leuven' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-lovaina-ladeuzeplein-grote-markt-klein-begijnhof',
    nombre: 'Lovaina: de la Ladeuzeplein a la Grote Markt y al Klein Begijnhof',
    wiki: 'Ladeuzeplein',
    anclas: ['osm:w1383563388@0.5', 'osm:n2346968384', 'osm:w292794058@0.5', 'osm:w21550057@0.5', 'osm:w125835572@0.5', 'osm:w10269420@0.5', 'osm:w313602854@0.339'],
    desde: 'Ladeuzeplein', hasta: 'Klein Begijnhof',
    desc: 'Entre la Ladeuzeplein, con el Totem de Jan Fabre, y el Klein Begijnhof, el beguinaje pequeño, el paseo pasa por el museo M, por el Fonske, la fuente de la sabiduría, por la Grote Markt y su iglesia de San Pedro, y por la abadía de Sint-Geertrui.',
    tip: 'En la Ladeuzeplein, la biblioteca universitaria fue restaurada en parte con fondos de ayuda extranjera.',
    nombra: ['b:wd-Q6469401', 'osm:n10152565836', 'wd:Q2491406', 'b:wd-Q2362660', 'osm:n2346968384', 'b:wd-Q4766627', 'b:wd-Q17722', 'b:wd-Q1737342'],
    hechos: [
      { dato: 'El Totem, de Jan Fabre, es una escultura enorme de un escarabajo muerto sobre una aguja, frente a la biblioteca universitaria, que está en la Ladeuzeplein ("huge sculpture of a dead beetle (Totem, by Jan Fabre) on a needle in front of it"; la ficha de la biblioteca dice "Mgr. Ladeuzeplein 21")', fuente: 'wikivoyage:en:Leuven' },
      { dato: 'El Klein Begijnhof es el beguinaje pequeño ("The small beguinage")', fuente: 'wikivoyage:en:Leuven' },
      { dato: 'El M es un museo, el museo de la ciudad ("The city museum")', fuente: 'wikivoyage:en:Leuven' },
      { dato: 'El Fonske es la "fuente de la sabiduría" ("fountain of wisdom")', fuente: 'wikivoyage:en:Leuven' },
      { dato: 'La Sint-Pieterskerk (Saint Peter\'s Church) está en la Grote Markt ("on the Grote Markt")', fuente: 'wikivoyage:en:Leuven' },
      { dato: 'La biblioteca universitaria (University Library), en la Ladeuzeplein, fue restaurada en parte con fondos de ayuda extranjera ("restored, partly with foreign relief funds")', fuente: 'wikivoyage:en:Leuven' },
      { dato: 'La Sint-Geertrui-abdij es una abadía de Lovaina', fuente: 'wikidata:Q1737342' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
