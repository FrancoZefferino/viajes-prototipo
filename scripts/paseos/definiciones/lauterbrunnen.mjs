// Paseos a pie de Lauterbrunnen. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-lauterbrunnen-mirador-trummelbach',
    nombre: 'Lauterbrunnen: del mirador de Staubbach a las Trümmelbachfälle',
    wiki: 'Trümmelbach Falls',
    anclas: ['osm:n9817940017', 'osm:w25076326@0.5', 'osm:w117905369@0.5', 'osm:w56676549@0.5', 'osm:w498753160@0.5', 'osm:w899483961@0.5', 'osm:w1313065254@0.5', 'osm:w316669298@0.0', 'osm:n260938019'],
    desde: 'Mirador de Staubbach', hasta: 'Trümmelbachfälle',
    desc: 'Entre el Staubbachfall Viewpoint, un mirador con vista a la cascada de Staubbach, y las Trümmelbachfälle, diez cascadas dentro de la montaña, el paseo pasa por la Alte Stechelbergstrasse, una calle local del valle que corre por el lado más tranquilo.',
    tip: 'Un puente peatonal une el camino lateral con la carretera principal, donde está la entrada de las Trümmelbachfälle.',
    nombra: ['osm:n9817940017', 'osm:n260938019'],
    hechos: [
      { dato: 'Las Staubbachfälle (Staubbach Falls) entran en el campo de visión al sur de la estación de Lauterbrunnen', fuente: 'wikivoyage:en:Lauterbrunnen' },
      { dato: 'El Staubbachfall Viewpoint es un mirador (tourism=viewpoint) y su nombre en el mapa lo vincula con la cascada de Staubbach', fuente: 'osm:n9817940017' },
      { dato: 'Las Trümmelbachfälle son diez cascadas subterráneas', fuente: 'wikivoyage:en:Lauterbrunnen' },
      { dato: 'Wikivoyage describe la caminata a las Trümmelbachfälle por un camino lateral más tranquilo desde las Staubbachfälle, con un puente peatonal hacia la carretera principal y la entrada de las cascadas', fuente: 'wikivoyage:en:Lauterbrunnen' },
      { dato: 'La Alte Stechelbergstrasse es una calle local del valle (highway=unclassified)', fuente: 'osm:w117905369' },
    ],
    refs: ['Wikivoyage'],
  },
];
