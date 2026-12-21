// Paseos a pie de Zell am See (v58.24). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: la Elisabeth-Promenade hacia el sur (un camino para bicicletas pegado a la ruta y a la vía del tren, sin nada que nombrar en lo bajado) y la Schmittenhöhe (es una montaña lejos del casco antiguo).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-zellamsee-altstadt-esplanade',
    nombre: 'Del Schloss Rosenberg por el casco antiguo y la Esplanade del lago',
    wiki: 'Zell am See',
    anclas: ['osm:w29873857@1', 'osm:w51814298@0.5', 'osm:w29873766@0.5', 'osm:w29874595@0.5', 'osm:w1280177233@0', 'osm:w29874018@0', 'osm:w174458247@0'],
    desde: 'Schloss Rosenberg', hasta: 'Esplanade (extremo norte)',
    desc: 'Del castillo de Rosenberg al lago: sale junto al Rosengarten, cruza el casco antiguo por la Schloßplatz y la Stadtplatz, pasa cerca de la iglesia parroquial de San Hipólito y del Vogtturm, sigue por la Seegasse hasta el agua y recorre la Esplanade, junto al Stadtpark, hasta su extremo norte.',
    tip: 'Hacia el año 740 unos monjes fundaron en el Pinzgau una aldea llamada «Cella», palabra que alude a la celda de un monje.',
    nombra: ['b:wd-Q2243219', 'osm:w197267872', 'osm:w51814298', 'osm:w29874575', 'b:wd-Q17566011', 'b:wd-Q15853081', 'osm:w29874595', 'osm:w29874018', 'osm:w29873567'],
    hechos: [
      { dato: 'Hacia el año 740 unos monjes fundaron en el Pinzgau una aldea llamada «Cella», palabra que alude a la celda de un monje en un monasterio', fuente: 'wikivoyage:en:Zell am See' },
      { dato: 'Schloss Rosenberg es un castillo histórico del centro de Zell am See', fuente: 'osm:w197151595' },
      { dato: 'En la torre del Vogtturm funciona un museo', fuente: 'osm:n2580189904' },
      { dato: 'La Stadtplatz es una plaza peatonal de adoquines', fuente: 'osm:w29874575' },
      { dato: 'La Stadtpfarrkirche zum Heiligen Hippolyt es la iglesia parroquial del casco antiguo de Zell am See', fuente: 'wikidata:Q17566011' },
      { dato: 'La Esplanade es un camino peatonal que sigue la orilla del lago', fuente: 'osm:w29874018' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
