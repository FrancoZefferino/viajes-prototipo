// Paseos a pie de York (v58.40). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-york-catedral-shambles-clifford',
    nombre: 'La York medieval: de la catedral a Clifford\'s Tower',
    wiki: 'York Minster',
    anclas: ['osm:w352872160@1', 'osm:w4474150@0.403', 'osm:w23693559@0.584', 'osm:w28750035@0.18', 'osm:w4469125@0.659'],
    desde: 'Catedral de York', hasta: 'Clifford\'s Tower',
    desc: 'Entre la catedral de York y Clifford\'s Tower, por las calles medievales: Stonegate, los callejones, la famosa calle The Shambles y Coppergate, donde está el Jorvik.',
    tip: 'La York Minster es una de las catedrales góticas más grandes del mundo; los callejones medievales del centro se llaman snickelways.',
    nombra: ['b:wd-Q252575', 'osm:w4474150@0.403', 'b:wd-Q7763628', 'b:wd-Q1704043', 'b:wd-osmr2755833'],
    hechos: [
      { dato: 'La York Minster es una de las catedrales góticas más grandes del mundo', fuente: 'wikivoyage:en:York' },
      { dato: 'Las snickelways son los callejones y calles angostas medievales del centro, todos peatonales', fuente: 'wikivoyage:en:York' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-york-jardines-museo-murallas-monk-bar',
    nombre: 'Por las murallas: de los Jardines del Museo a Monk Bar',
    wiki: 'York city walls',
    anclas: ['osm:w192121166@0.892', 'osm:w4015241@0.319', 'osm:w259489181@0.554', 'osm:w173550445@0.525'],
    desde: 'Jardines del Museo', hasta: 'Monk Bar',
    desc: 'Entre los Jardines del Museo de York y la puerta Monk Bar, por Bootham Bar y un tramo de las murallas medievales que rodean el centro, con buenas vistas desde arriba.',
    tip: 'Las murallas son medievales y se levantaron sobre cimientos romanos: desde arriba se puede imaginar a la guardia de la ciudad vigilando.',
    nombra: ['b:wd-Q2883914', 'osm:w28759622', 'b:wd-osmw25950009'],
    hechos: [
      { dato: 'Las murallas de York son medievales, construidas sobre cimientos romanos, y desde arriba hay grandes vistas', fuente: 'wikivoyage:en:York' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-york-micklegate-museo-del-castillo',
    nombre: 'De Micklegate Bar al Museo del Castillo',
    wiki: 'York Castle Museum',
    anclas: ['osm:w173550440@0.138', 'osm:w4434556@0.5', 'osm:w28750035@0.18', 'osm:w4469125@0.659', 'b:wd-Q2024016'],
    desde: 'Micklegate Bar', hasta: 'Museo del Castillo',
    desc: 'Entre Micklegate Bar y el Museo del Castillo de York, por Micklegate, el puente sobre el río Ouse, Coppergate, donde está el Jorvik, y la torre de Clifford.',
    tip: 'Micklegate Bar es desde hace siglos la entrada oficial de la realeza a York; la iglesia de Holy Trinity, en Micklegate, se fundó antes de 1066.',
    nombra: ['osm:w28759787', 'b:wd-Q17530596', 'b:wd-Q1704043', 'b:wd-osmr2755833', 'b:wd-Q2024016'],
    hechos: [
      { dato: 'Micklegate Bar fue durante siglos la entrada oficial de la realeza a la ciudad de York', fuente: 'wikivoyage:en:York' },
      { dato: 'Holy Trinity, en Micklegate, se fundó antes de 1066 y es el único edificio monástico anterior a la Reforma en uso', fuente: 'wikivoyage:en:York' },
    ],
    refs: ['Wikivoyage'],
  },
];
