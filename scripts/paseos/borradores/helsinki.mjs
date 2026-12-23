// Paseos a pie de Helsinki (v58.43). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-helsinki-catedral-uspenski-mercado-esplanadi',
    nombre: 'De la catedral blanca a Uspenski y Esplanadi',
    wiki: 'Uspenski Cathedral',
    anclas: ['osm:w75384662@0.134', 'osm:w181011173@0.525', 'osm:w457948795@0.756', 'osm:w28322148@0.302', 'osm:w123949248@0', 'osm:w37264258@0.579'],
    desde: 'Catedral de Helsinki', hasta: 'Esplanadi',
    desc: 'Entre la catedral de Helsinki y el extremo de Esplanadi: la catedral ortodoxa de Uspenski, la Plaza del Mercado con la fuente Havis Amanda y el parque de la avenida.',
    tip: 'Uspenski, sobre una roca cerca de la Plaza del Mercado, es la iglesia de la pequeña minoría ortodoxa de Finlandia.',
    nombra: ['b:wd-Q738015', 'b:wd-Q1355001', 'osm:w457948795@0.756', 'b:wd-Q523268', 'b:wd-Q1368319'],
    hechos: [
      { dato: 'La catedral de Uspenski, cerca de la Plaza del Mercado, es la iglesia de la pequeña minoría ortodoxa de Finlandia', fuente: 'wikivoyage:es:Helsinki' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-helsinki-ateneum-kamppi-mannerheim-oodi',
    nombre: 'Del Ateneum a la biblioteca Oodi por Kamppi',
    wiki: 'Ateneum',
    anclas: ['osm:w1266718911@0.812', 'osm:w14601899@0.653', 'osm:w4369051@0.916', 'osm:w1268444342@0.333'],
    desde: 'Ateneum', hasta: 'Biblioteca Oodi',
    desc: 'Entre el museo Ateneum y la biblioteca Oodi: la estatua de los Tres Herreros, la capilla de madera de Kamppi y la estatua ecuestre del mariscal Mannerheim.',
    tip: 'El Ateneum es el museo de arte más importante del país y tiene la mayor colección de pintura y escultura de Finlandia.',
    nombra: ['b:wd-Q754507', 'b:wd-Q7797830', 'b:wd-Q322921', 'b:wd-Q2511913'],
    hechos: [
      { dato: 'El Ateneum es el museo de arte más significativo del país y tiene la mayor colección de pinturas y esculturas de Finlandia', fuente: 'wikivoyage:es:Helsinki' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-helsinki-temppeliaukio-parque-sibelius',
    nombre: 'De la iglesia en la roca al monumento a Sibelius',
    wiki: 'Sibelius Monument',
    anclas: ['osm:w211448173@0.725', 'osm:w38831152@0.63', 'osm:w73068808@0.366'],
    desde: 'Iglesia de Temppeliaukio', hasta: 'Monumento a Sibelius',
    desc: 'Entre la iglesia de Temppeliaukio, excavada en la roca, y el monumento a Sibelius, en su parque: un cruce por las calles tranquilas del barrio de Töölö.',
    tip: 'El monumento a Sibelius, de 1967, es obra de Eila Hiltunen: seiscientos tubos soldados entre sí que recuerdan a los de un órgano.',
    nombra: ['b:wd-Q1132809', 'b:wd-Q2584017'],
    hechos: [
      { dato: 'La iglesia de Temppeliaukio, llamada iglesia de la Roca, está excavada directamente en la roca', fuente: 'wikivoyage:en:Helsinki' },
      { dato: 'El monumento a Sibelius se inauguró en 1967, lo diseñó la escultora Eila Hiltunen y está formado por 600 tubos soldados, parecidos a tubos de órgano', fuente: 'wikivoyage:es:Helsinki' },
    ],
    refs: ['Wikivoyage'],
  },
];
