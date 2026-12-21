// Paseos a pie de Ginebra. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Tres líneas que no se pisan: la rada con el Jet d'Eau y el Pont du Mont-Blanc, la ciudad vieja con la catedral, y la orilla del lago hasta la Perle du Lac.
// Candidatos descartados:
//  · Ginebra internacional (Broken Chair, Place des Nations, Jardin Botanique): la traza más corta mide 0,83 km (aviso de largo, cerca del límite) y
//    deja el Palacio de las Naciones a 411 m (la zona está vallada y el recorrido sigue las avenidas): no pasaría por lo que lo hace conocido.
//  · Parques del sur del lago (Quai Gustave-Ador, Parc La Grange, Parc des Eaux-Vives): no se probó; empezaría en el muelle del Jet d'Eau y se pisaría
//    con el primer paseo.
//  · Dos anclas intermedias del primer paseo que dieron rodeo: la Promenade du Lac (espigón sin salida, 1,7 veces la línea recta) y el centro de la
//    Horloge fleurie (vuelta y 1,31 veces); se reemplazaron por puntos del Quai du Général-Guisan y el reloj se nombra desde el recorrido.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-ginebra-jet-deau-pont-mont-blanc',
    nombre: 'Ginebra: del Jet d\'Eau al Monument Brunswick por el lago',
    wiki: 'Jet d\'Eau',
    anclas: ['osm:w8029866@0.835', 'osm:w239779684@1', 'osm:w1349088583@0.005', 'osm:w1348712866@0.5', 'b:wd-Q1094083'],
    desde: 'Jet d\'Eau', hasta: 'Monument Brunswick',
    desc: 'Entre el Jet d\'Eau y el Monument Brunswick, un mausoleo, el paseo bordea el lago por la Promenade du Lac y el Quai du Général-Guisan, con el Jardin Anglais y su Horloge fleurie al lado del camino, y cruza el Pont du Mont-Blanc, que une las dos orillas.',
    tip: 'El espigón que se acerca al Jet d\'Eau recibe salpicaduras del chorro: conviene ir preparado para mojarse un poco.',
    nombra: ['b:wd-Q684661', 'osm:w80905699@0.721', 'osm:w1349088583@0.005', 'b:wd-Q926691', 'b:wd-Q1083364', 'b:wd-Q3397476', 'b:wd-Q1094083'],
    hechos: [
      { dato: 'El Jet d\'Eau es una fuente monumental que se levanta en el lago y es uno de los grandes símbolos de Ginebra', fuente: 'wikivoyage:en:Geneva' },
      { dato: 'Quien camina por el espigón que se acerca al Jet d\'Eau se moja con el agua del chorro', fuente: 'wikivoyage:en:Geneva' },
      { dato: 'El Jardin Anglais está junto al lago, justo al otro lado del Pont du Mont-Blanc, en la mitad sur de la ciudad, y tiene un reloj decorado con flores en su borde sudoeste', fuente: 'wikivoyage:en:Geneva' },
      { dato: 'La Promenade du Lac es un camino peatonal asfaltado (highway=footway, surface=asphalt)', fuente: 'osm:w80905699' },
      { dato: 'El Quai du Général-Guisan está en la orilla sur del lago: el Hotel Metropole, en el Quai Général Guisan 34, figura en la orilla sur', fuente: 'wikivoyage:en:Geneva' },
      { dato: 'El Monument Brunswick es un mausoleo levantado para Carlos II, duque de Brunswick', fuente: 'wikidata:Q1094083' },
      { dato: 'El Pont du Mont-Blanc lleva a la mitad sur de la ciudad, donde está el Jardin Anglais', fuente: 'wikivoyage:en:Geneva' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
  {
    id: 'w-ginebra-ciudad-vieja-catedral',
    nombre: 'Ginebra: de la Place Neuve a la Tour de l\'Ile por la ciudad vieja',
    wiki: 'St. Pierre Cathedral',
    anclas: ['osm:w1288077462@0.5', 'osm:w807161326@0.589', 'osm:w217374880@0.5', 'osm:w5156315@0.5', 'osm:w84095127@0.5', 'osm:w5106515@0.5', 'osm:w77626011@0.3', 'osm:w48863286@0.5', 'osm:w48916966@0.5'],
    desde: 'Place Neuve', hasta: 'Tour de l\'Ile',
    desc: 'Entre la Place Neuve y la Tour de l\'Ile, el paseo atraviesa la ciudad vieja de Ginebra y pasa por el Monumento Internacional de la Reforma, el gran muro del Parc des Bastions, la Place du Bourg-de-Four, la Catedral de Ginebra (Saint-Pierre), en el punto más alto del casco antiguo, la Rue de l\'Hôtel-de-Ville y la Grand-Rue, con la Maison Tavel cerca.',
    tip: 'El ayuntamiento tiene enfrente una plazoleta con cañones.',
    nombra: ['b:wd-Q3390017', 'b:wd-Q371872', 'b:wd-Q7200245', 'b:wd-Q666516', 'osm:w77626011@0.3', 'osm:w5070229@0.641', 'b:wd-Q18030640', 'osm:w699026092', 'osm:w118832299'],
    hechos: [
      { dato: 'El Parc des Bastions, al que se entra por la Place Neuve, guarda un gran muro, el Mur des Réformateurs, con figuras famosas de la Reforma', fuente: 'wikivoyage:en:Geneva' },
      { dato: 'La Place du Bourg-de-Four forma parte de la ciudad vieja', fuente: 'wikivoyage:en:Geneva' },
      { dato: 'La catedral de Saint-Pierre, la Catedral de Ginebra, está en el punto más alto de la ciudad vieja', fuente: 'wikivoyage:en:Geneva' },
      { dato: 'La Grand-Rue es una calle de prioridad peatonal con adoquines (living_street, sett en OpenStreetMap)', fuente: 'osm:w5070229' },
      { dato: 'La Maison Tavel está en la ciudad vieja, cerca del ayuntamiento y de la catedral, y presenta la historia de Ginebra', fuente: 'wikivoyage:en:Geneva' },
      { dato: 'El ayuntamiento tiene enfrente una pequeña plaza con cañones', fuente: 'wikivoyage:en:Geneva' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-ginebra-quai-wilson-perle-du-lac',
    nombre: 'Ginebra: del Monument Brunswick a la Perle du Lac por el Quai Wilson',
    wiki: 'Palais Wilson',
    anclas: ['b:wd-Q1094083', 'osm:w132738076@0.1', 'osm:w132738076@0.67', 'osm:w132738076@1', 'b:wd-Q1119058'],
    desde: 'Monument Brunswick', hasta: 'Parc de la Perle du Lac',
    desc: 'Entre el Monument Brunswick y el Parc de la Perle du Lac, el paseo bordea el lago por el Quai du Mont-Blanc y el Quai Wilson, con el Palais Wilson cerca. El parque tiene un museo de historia de las ciencias.',
    tip: 'El parque de la Perle du Lac es un buen lugar para hacer un picnic junto al lago.',
    nombra: ['b:wd-Q1094083', 'osm:w274758833@0.671', 'osm:w132738076@0.5', 'b:wd-Q2333715', 'b:wd-Q1119058', 'b:wd-Q19824862'],
    hechos: [
      { dato: 'El Quai du Mont-Blanc es una calle de tránsito principal (highway=primary)', fuente: 'osm:w274758833' },
      { dato: 'El Quai du Mont-Blanc está en la orilla norte del lago: el Grand Hotel Kempinski, en el Quai du Mont-Blanc 19, figura en la orilla norte', fuente: 'wikivoyage:en:Geneva' },
      { dato: 'El Quai Wilson es un camino peatonal asfaltado (highway=footway, surface=asphalt)', fuente: 'osm:w132738076' },
      { dato: 'El Quai Wilson está en la orilla norte del lago: el Hotel President Wilson, en el Quai Wilson 47, figura en la orilla norte', fuente: 'wikivoyage:en:Geneva' },
      { dato: 'El Palais Wilson es una sede internacional', fuente: 'wikidata:Q2333715' },
      { dato: 'La Perle du Lac es un parque de la orilla del lago con restaurante y un museo de ciencias, y un buen lugar para un picnic', fuente: 'wikivoyage:en:Geneva' },
      { dato: 'El museo de historia de las ciencias funciona en la Villa Bartholoni, dentro del parque de la Perle du Lac', fuente: 'wikivoyage:en:Geneva' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
