// Paseos a pie de Grindelwald. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-grindelwald-first-bachalpsee',
    nombre: 'Grindelwald: de First al Bachalpsee',
    wiki: 'Bachalpsee',
    anclas: ['b:wd-Q154898', 'osm:w1464925133@0.6', 'osm:w348248476@0.9', 'osm:w27544720@0.5', 'osm:w833202176@0.5', 'osm:w1236297274@0.5', 'osm:w1207859972@0.77'],
    desde: 'First', hasta: 'Bachalpsee',
    desc: 'El paseo une First, la montaña de Grindelwald donde está el First Cliff Walk, una pasarela mirador, con el Bachalpsee, un lago de montaña entre prados alpinos, en una caminata popular de la zona.',
    tip: 'La góndola de First tiene su estación en la Dorfstrasse, la calle principal de Grindelwald.',
    nombra: ['b:wd-Q154898', 'osm:w510863430', 'b:wd-osmr2192945'],
    hechos: [
      { dato: 'First es una montaña de Grindelwald', fuente: 'wikidata:Q154898' },
      { dato: 'Una caminata popular lleva desde First, 3 km al oeste, hasta el Bachsee, un lago rodeado de prados alpinos; el mismo artículo nombra al Bachalpsee entre First y el Faulhorn en el circuito del Eiger Ultra Trail', fuente: 'wikivoyage:en:Grindelwald' },
      { dato: 'La góndola a First tiene su estación sobre la Dorfstrasse', fuente: 'wikivoyage:en:Grindelwald' },
      { dato: 'La Dorfstrasse es la calle principal: un hotel de esa calle se describe como ubicado en la calle principal', fuente: 'wikivoyage:en:Grindelwald' },
      { dato: 'El First Cliff Walk by Tissot es un camino peatonal con puente (highway=footway, bridge=yes)', fuente: 'osm:w510863430' },
      { dato: 'Un punto del mapa con el mismo nombre, First Cliff Walk by Tissot, está marcado como mirador (tourism=viewpoint)', fuente: 'osm:n4361655612' },
      { dato: 'El Bachalpsee es un lago (natural=water, water=lake)', fuente: 'osm:r2192945' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
  {
    id: 'w-grindelwald-dorfstrasse',
    nombre: 'Grindelwald: de la estación al Heimatmuseum por la Dorfstrasse',
    wiki: 'Grindelwald',
    anclas: ['wd:Q5609423', 'osm:w962015895@0.5', 'osm:w288801309@0.5', 'osm:w962015897@0.5', 'osm:w252050551@0.5', 'osm:w125926380@0.5', 'b:wd-osmw262676505'],
    desde: 'Estación de Grindelwald', hasta: 'Heimatmuseum',
    desc: 'Entre la estación de Grindelwald y el Heimatmuseum, el paseo recorre la Dorfstrasse, la calle principal del pueblo, con la plaza Bärplatz y la Bruderklausenkirche; sobre esta misma calle hay tiendas y varios hoteles.',
    tip: 'El Heimatmuseum es un museo pequeño dedicado a la región y tiene al lado una iglesia reformada.',
    nombra: ['wd:Q5609423', 'osm:n10614960135', 'osm:w320340554', 'b:wd-osmw262676505'],
    hechos: [
      { dato: 'Las tiendas del pueblo están sobre la Dorfstrasse, al este de la estación, y varios hoteles tienen su dirección en esa calle', fuente: 'wikivoyage:en:Grindelwald' },
      { dato: 'Un hotel de la Dorfstrasse se describe como ubicado en la calle principal', fuente: 'wikivoyage:en:Grindelwald' },
      { dato: 'La Bruderklausenkirche es una iglesia (amenity=place_of_worship, building=church)', fuente: 'osm:w320340554' },
      { dato: 'El Bärplatz es una plaza (place=square)', fuente: 'osm:n10614960135' },
      { dato: 'El Heimatmuseum es un museo pequeño dedicado a la región, en la Dorfstrasse', fuente: 'wikivoyage:en:Grindelwald' },
      { dato: 'Una iglesia reformada queda junto al museo', fuente: 'wikivoyage:en:Grindelwald' },
    ],
    refs: ['Wikivoyage'],
  },
];
