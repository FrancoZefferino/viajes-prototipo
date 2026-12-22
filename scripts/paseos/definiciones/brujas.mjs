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
    desc: 'Entre la Markt, con su campanario, y el Begijnhof, el paseo pasa por la Burg, con la Basílica de la Santa Sangre, que guarda una reliquia atribuida a la sangre de Jesús; por la Rozenhoedkaai; por el Museo Groeninge, centrado sobre todo en pintores que trabajaron en Brujas, y por la iglesia de Nuestra Señora, la Onze-Lieve-Vrouwekerk, con las tumbas de Carlos el Temerario y de su hija María de Borgoña.',
    tip: 'Para visitar el Begijnhof conviene evitar los grupos: es un lugar tranquilo para caminar.',
    nombra: ['b:wd-Q1108938', 'b:wd-Q2441211', 'b:wd-Q1108945', 'b:wd-Q522604', 'wd:Q2670532', 'b:wd-Q1948674', 'b:wd-Q917183', 'osm:w243594039'],
    hechos: [
      { dato: 'El campanario de la ciudad está en la Grote Markt ("on its southern edge is the city belfry")', fuente: 'wikivoyage:en:Bruges' },
      { dato: 'La Basílica de la Santa Sangre, en la Burg, guarda una reliquia: un frasco con lo que se dice que es sangre de Jesús ("a vial of blood that is said to be that of Jesus")', fuente: 'wikivoyage:en:Bruges' },
      { dato: 'El Museo Groeninge se centra sobre todo en obras de pintores que vivieron y trabajaron en Brujas ("focusing mainly on works by painters who lived and worked in Bruges")', fuente: 'wikivoyage:en:Bruges' },
      { dato: 'La Onze-Lieve-Vrouwekerk (la iglesia de Nuestra Señora) tiene las tumbas de Carlos el Temerario y de su hija María de Borgoña ("tombs of Charles the Bold and his daughter Mary of Burgundy")', fuente: 'wikivoyage:en:Bruges' },
      { dato: 'El Begijnhof es un lugar tranquilo para caminar, y se desaconsejan los grupos ("is a quiet place to walk; groups are discouraged")', fuente: 'wikivoyage:en:Bruges' },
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
    desc: 'Entre la Jan van Eyckplein y los molinos de viento Sint-Janshuismolen y Bonne-Chièremolen, el paseo pasa por la Spiegelrei, por la Sint-Annarei, por la Jeruzalemkerk, una iglesia con torre octogonal, y por la Kruisvest.',
    tip: 'Para buscar tranquilidad conviene recorrer las callejuelas empedradas alejadas de las plazas principales.',
    nombra: ['b:wd-Q2519486', 'osm:w100771852', 'osm:w28262276', 'b:wd-Q240807', 'osm:w146175087', 'wd:Q2789120', 'wd:Q5842793'],
    hechos: [
      { dato: 'La Jan van Eyckplein es una plaza de Brujas', fuente: 'wikidata:Q2519486' },
      { dato: 'Quien busque tranquilidad puede explorar las callejuelas empedradas alejadas de las plazas principales ("if you want some peace and quiet you should explore the many small cobbled streets away from the main squares")', fuente: 'wikivoyage:en:Bruges' },
      { dato: 'La Jeruzalemkerk es una iglesia con una torre octogonal ("a highly unusual church with octagonal tower")', fuente: 'wikivoyage:en:Bruges' },
      { dato: 'El Sint-Janshuismolen es un molino de viento de Brujas', fuente: 'wikidata:Q2789120' },
      { dato: 'El Bonne-Chièremolen es un molino de viento de Brujas', fuente: 'wikidata:Q5842793' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
