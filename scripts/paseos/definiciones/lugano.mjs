// Lugano (Suiza): dos paseos que casi no se pisan, el centro (de la catedral al MASI por la Via Nassa) y la costanera (del Parco Civico al MUSEC).
// Candidatos descartados: el Sentiero di Gandria (senda de monte de 1,4 km con una sola línea de Wikivoyage como fuente; no se probó con el servicio de rutas).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-lugano-catedral-via-nassa-masi',
    nombre: 'Lugano: de la catedral al MASI por la Via Nassa',
    wiki: 'Lugano Cathedral',
    anclas: [
      'osm:w156471740@1', 'osm:w156471740@0.605', 'osm:w156471740@0',
      'osm:w27868512@0', 'osm:w27868512@1',
      'osm:w27872951@1', 'osm:w576220383@0.18', 'osm:w383279587@1', 'osm:w383279587@0',
      'osm:w304791942@0.789', 'osm:w304791942@0.563', 'osm:w304791942@0.366', 'osm:w304791942@0.063',
      'b:wd-Q56875825',
    ],
    desde: 'Catedral de San Lorenzo', hasta: 'MASI Lugano',
    desc: 'Entre la catedral de San Lorenzo y el MASI, el paseo atraviesa el centro de Lugano por la Via Cattedrale, la Via Pessina y la Via Nassa, la calle de las tiendas de marcas del centro, y pasa cerca del Palazzo Civico, el ayuntamiento, y de la iglesia de Santa Maria degli Angioli.',
    tip: 'En Santa Maria degli Angioli hay un fresco de Bernardino Luini del siglo XVI que cubre toda una pared.',
    nombra: ['b:wd-Q672526', 'b:wd-Q29527321', 'b:wd-Q3673656', 'b:wd-Q56875825'],
    hechos: [
      { dato: 'La Via Nassa es la calle del centro de Lugano donde se concentran las tiendas de marcas', fuente: 'wikivoyage:en:Lugano' },
      { dato: 'La Via Nassa es una calle peatonal', fuente: 'osm:w304791942' },
      { dato: 'El Palazzo Civico, en la Piazza Riforma, es el ayuntamiento de Lugano', fuente: 'wikivoyage:en:Lugano' },
      { dato: 'Santa Maria degli Angioli tiene un fresco del siglo XVI de Bernardino Luini que ocupa toda una pared', fuente: 'wikivoyage:en:Lugano' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-lugano-costanera-parque-ciani-musec',
    nombre: 'Lugano: la costanera, del Parco Civico al MUSEC',
    wiki: 'Museum of Cultures (Lugano)',
    anclas: [
      'osm:w28285131', 'osm:w383279562@0', 'osm:w383279562@0.626', 'osm:w383279562@0.856', 'osm:w383279562@1',
      'osm:w122843503@0', 'osm:w122843503@0.434', 'osm:w122843503@0.785', 'osm:w122843503@1',
      'b:wd-Q665206',
    ],
    desde: 'Parco Civico', hasta: 'MUSEC',
    desc: 'Entre el Parco Civico y el MUSEC, el paseo recorre la costanera de Lugano, a orillas del lago, y pasa por la Piazza Manzoni, cerca del Palazzo Civico, el ayuntamiento de la ciudad.',
    tip: 'En el Parco Civico, con gran variedad de flores y árboles, está la Villa Ciani.',
    nombra: ['osm:w28285131', 'osm:w32750415', 'b:wd-Q29527321', 'b:wd-Q665206'],
    hechos: [
      { dato: 'El Parco Civico es un parque tranquilo con una gran variedad de flores y árboles, donde está la Villa Ciani', fuente: 'wikivoyage:en:Lugano' },
      { dato: 'El Palazzo Civico, en la Piazza Riforma, es el ayuntamiento de Lugano', fuente: 'wikivoyage:en:Lugano' },
      { dato: 'En verano conviene pasear por la costanera junto al lago, con bares y cafés al aire libre; un bar de la Piazza Manzoni está directamente a orillas del agua', fuente: 'wikivoyage:en:Lugano' },
    ],
    refs: ['Wikivoyage'],
  },
];
