// Paseos a pie de Stavanger (v58.43). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-stavanger-fargegaten-gamle-conservas',
    nombre: 'De la calle de colores a la ciudad vieja de madera',
    wiki: 'Gamle Stavanger',
    anclas: ['osm:w31721787@0.191', 'osm:w87354190@0.9', 'osm:w32139319@0.215', 'osm:w1227674671@0.408', 'osm:w34764944@0.662'],
    desde: 'Øvre Holmegate', hasta: 'Gamle Stavanger',
    desc: 'Entre Øvre Holmegate, la calle de casas de colores, y Gamle Stavanger: la cabecera del puerto, Strandkaien, las callecitas de madera y el Museo de la Conserva.',
    tip: 'El Museo de la Conserva funciona en una auténtica fábrica de conservas activa entre 1916 y 1958; vale más la pena de lo que parece.',
    nombra: ['osm:w31721787@0.191', 'osm:w32139319@0.215', 'b:wd-Q4566860'],
    hechos: [
      { dato: 'Fargegaten es una calle de casas de colores con algunos de los mejores cafés y tiendas de la ciudad', fuente: 'wikivoyage:en:Stavanger' },
      { dato: 'El Museo de la Conserva está en una fábrica de conservas que funcionó entre 1916 y 1958 y es un muy buen museo', fuente: 'wikivoyage:en:Stavanger' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-stavanger-catedral-lago-ledaal',
    nombre: 'De la catedral a Ledaal por el lago Breiavatnet',
    wiki: 'Ledaal',
    anclas: ['osm:w1221212046@0.144', 'osm:w879055829@0.052', 'osm:w40824580@0.779'],
    desde: 'Catedral de Stavanger', hasta: 'Ledaal',
    desc: 'Entre la catedral y la casona de Ledaal, la residencia real de Stavanger, bordeando el lago Breiavatnet y por Eiganes, el barrio de casas señoriales y jardines.',
    tip: 'La catedral, románica de hacia 1125 con agregados góticos, es la catedral medieval mejor conservada de Noruega.',
    nombra: ['b:wd-Q124504', 'b:wd-Q4582474'],
    hechos: [
      { dato: 'La catedral de Stavanger, románica de hacia 1125 con agregados góticos, es la catedral medieval mejor conservada de Noruega', fuente: 'wikivoyage:en:Stavanger' },
      { dato: 'Eiganes es el barrio donde vivían los dueños de fábricas y barcos, con casas señoriales y jardines grandes', fuente: 'wikivoyage:en:Stavanger' },
      { dato: 'Ledaal, en el barrio de Eiganes, es la residencia real de Stavanger', fuente: 'wikivoyage:en:Stavanger' },
    ],
    refs: ['Wikivoyage'],
  },
];
