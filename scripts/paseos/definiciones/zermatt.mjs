// Paseos a pie de Zermatt. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Un solo paseo: el pueblo es chico y casi todo lo que se cuenta está entre la estación, la iglesia y la zona peatonal que sigue.
// Candidatos descartados:
//  · Solo la Bahnhofstrasse, de la estación a la iglesia: mide 0,57 km, por debajo de los 0,8 km mínimos; por eso el paseo sigue por la Oberdorfstrasse.
//  · Un segundo paseo hacia la Kapelle der Heiligen Familie y la Gornerschlucht: no se probó. Los datos bajados solo dan la capilla (OpenStreetMap) y el
//    desfiladero (Wikidata, sin artículo de Wikipedia); además saldría de la misma iglesia y probablemente se pisaría con el primero en la Oberdorfstrasse.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-zermatt-bahnhofstrasse-matterhorn-museum',
    nombre: 'Zermatt: de la estación a la Oberdorfstrasse por la Bahnhofstrasse',
    wiki: 'Matterhorn Museum',
    anclas: ['wd:Q8069422', 'osm:w22327700@0.5', 'osm:w631955743@0.5', 'osm:w1442258659@0.5', 'osm:w153168131@0.5', 'osm:w153168131@1'],
    desde: 'Bahnhof Zermatt', hasta: 'Oberdorfstrasse',
    desc: 'Entre el Bahnhof Zermatt y la Oberdorfstrasse, el paseo recorre la Bahnhofstrasse, la calle peatonal principal del pueblo, y pasa por el Matterhorn Museum, la Kirche St. Mauritius, la fuente Murmeli-Brunnen y la obra Bronze Alphorn.',
    tip: 'Casi todos los vehículos de Zermatt son eléctricos y casi no hacen ruido: conviene mirar antes de cruzar.',
    nombra: ['wd:Q8069422', 'osm:w22327700@0.5', 'b:wd-Q15251785', 'osm:w30952471', 'osm:n5727976699', 'osm:n5477800604', 'osm:w153168131@0.5'],
    hechos: [
      { dato: 'La Bahnhofstrasse es la calle principal del pueblo y va de la estación a la iglesia', fuente: 'wikivoyage:en:Zermatt' },
      { dato: 'La Bahnhofstrasse es una calle peatonal adoquinada (highway=pedestrian, surface=sett)', fuente: 'osm:w22327700' },
      { dato: 'El Matterhorn Museum es un museo de Zermatt', fuente: 'wikidata:Q15251785' },
      { dato: 'La Kirche St. Mauritius es una iglesia (amenity=place_of_worship, building=church)', fuente: 'osm:w30952471' },
      { dato: 'El Murmeli-Brunnen es una fuente (amenity=fountain)', fuente: 'osm:n5727976699' },
      { dato: 'Bronze Alphorn es una obra de arte (tourism=artwork)', fuente: 'osm:n5477800604' },
      { dato: 'Casi todos los vehículos de Zermatt van con batería y son casi silenciosos; los taxistas suelen dar por hecho que el peatón los ve venir', fuente: 'wikivoyage:en:Zermatt' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
