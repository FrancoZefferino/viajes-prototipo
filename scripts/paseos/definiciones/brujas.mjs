// Paseos a pie de Brujas. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: ninguno. Pendiente, sin probar (tercer paseo posible): Minnewater y puertas de la muralla (Gentpoort a Kruispoort).
// El Begijnhof queda como final del primer paseo. En el segundo, un primer ensayo daba rodeo de 1,35 entre la Spiegelrei y la Sint-Annarei: se resolvió con un ancla en la Spinolarei.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-brujas-markt-burg-rozenhoedkaai-begijnhof',
    nombre: 'Brujas: de la Markt al Begijnhof por la Burg y la Rozenhoedkaai',
    wiki: 'Basilica of the Holy Blood',
    anclas: [
      'osm:w1188619733@0.5', 'osm:w3515276@0.5', 'osm:w125770458@0.5', 'osm:w100771328@0.5',
      'osm:w100771332@0.5', 'osm:w247349826@0.5', 'osm:w226203096@0.5', 'osm:w831369581@0.5',
      'osm:w4329219@0.5', 'osm:w4329637@0.5', 'osm:w116029941@0.5', 'osm:w243594038@0.1',
    ],
    desde: 'Markt', hasta: 'Begijnhof',
    desc: 'Entre la Markt, con su campanario, y el Begijnhof, el paseo pasa por la Burg, con la Basílica de la Santa Sangre, por la Rozenhoedkaai, por el Museo Groeninge y por la Onze-Lieve-Vrouwekerk.',
    tip: 'El Begijnhof es un lugar tranquilo, donde se desaconsejan los grupos.',
    nombra: ['b:wd-Q1108938', 'b:wd-Q2441211', 'b:wd-Q1108945', 'b:wd-Q522604', 'wd:Q2670532', 'b:wd-Q1948674', 'b:wd-Q917183', 'osm:w243594039'],
    hechos: [
      { dato: 'El campanario se levanta en el borde sur de la Grote Markt ("on its southern edge is the city belfry") y es uno de los monumentos más conocidos de la ciudad ("one of the city\'s best known landmarks")', fuente: 'wikivoyage:en:Bruges' },
      { dato: 'La Basílica de la Santa Sangre, en la Burg, guarda una reliquia que se dice que es sangre de Jesús y tiene una capilla inferior de estilo románico', fuente: 'wikivoyage:en:Bruges' },
      { dato: 'El Museo Groeninge reúne obras de entre los siglos XIV y XX, sobre todo de pintores que vivieron y trabajaron en Brujas', fuente: 'wikivoyage:en:Bruges' },
      { dato: 'La Onze-Lieve-Vrouwekerk combina arquitectura románica y gótica y tiene las tumbas de Carlos el Temerario y de su hija María de Borgoña', fuente: 'wikivoyage:en:Bruges' },
      { dato: 'El Begijnhof, con casitas pintadas de blanco y plátanos, es un lugar tranquilo para caminar, y se desaconsejan los grupos ("white painted small houses and fine plane trees, is a quiet place to walk; groups are discouraged")', fuente: 'wikivoyage:en:Bruges' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-brujas-jan-van-eyckplein-jeruzalemkerk-molinos',
    nombre: 'Brujas: de la Jan van Eyckplein a los molinos por la Jeruzalemkerk',
    wiki: 'Jan van Eyckplein',
    anclas: [
      'osm:w100771857@0.5', 'osm:w100771852@0.5', 'osm:w100669867@0.5', 'osm:w28262276@0.3',
      'osm:w4329778@0.5', 'osm:w4329779@0.5', 'osm:w829840289@0.5', 'osm:w146175087@0.5',
      'osm:w829834871@0.5', 'osm:w218084313',
    ],
    desde: 'Jan van Eyckplein', hasta: 'Sint-Janshuismolen',
    desc: 'Entre la Jan van Eyckplein y los molinos de viento de la Kruisvest, el paseo pasa por la Spiegelrei, por la Sint-Annarei y por la Jeruzalemkerk, una iglesia con torre octogonal.',
    tip: 'Para buscar tranquilidad conviene recorrer las callejuelas empedradas alejadas de las plazas principales.',
    nombra: ['b:wd-Q2519486', 'b:wd-Q240807', 'wd:Q2789120', 'wd:Q5842793'],
    hechos: [
      { dato: 'La Jan van Eyckplein es una plaza de Brujas', fuente: 'wikidata:Q2519486' },
      { dato: 'Sint-Anna es una de las zonas tranquilas de Brujas donde se puede imaginar cómo era la vida a finales de la Edad Media', fuente: 'wikivoyage:en:Bruges' },
      { dato: 'Quien busque tranquilidad puede explorar las callejuelas empedradas alejadas de las plazas principales ("if you want some peace and quiet you should explore the many small cobbled streets away from the main squares")', fuente: 'wikivoyage:en:Bruges' },
      { dato: 'La Jeruzalemkerk es una iglesia singular, con una torre octogonal construida por los hermanos Adornes, comerciantes de origen italiano', fuente: 'wikivoyage:en:Bruges' },
      { dato: 'El Sint-Janshuismolen es un molino de viento de Brujas', fuente: 'wikidata:Q2789120' },
      { dato: 'El Bonne-Chièremolen es un molino de viento de Brujas', fuente: 'wikidata:Q5842793' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
