// Paseos a pie de Trondheim (v58.42). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-trondheim-stiftsgarden-nidaros-bakklandet',
    nombre: 'De Stiftsgården a Bakklandet por la catedral de Nidaros',
    wiki: 'Nidaros Cathedral',
    anclas: ['osm:w249388667@0.701', 'osm:w5079679@0', 'osm:w4973787@0', 'osm:w5105781@0.775', 'osm:w302507420@0.256'],
    desde: 'Stiftsgården', hasta: 'Bakklandet',
    desc: 'Entre Stiftsgården y Bakklandet: la plaza Torvet, Munkegata hasta la catedral gótica de Nidaros, el puente viejo Gamle Bybro y las casas de madera del barrio.',
    tip: 'Según la leyenda, la catedral de Nidaros se levantó sobre la tumba de san Olaf; es la única gran catedral gótica de Noruega.',
    nombra: ['b:wd-Q1536981', 'osm:w5079679@0', 'b:wd-Q215023', 'b:wd-Q2018531', 'b:wd-Q4849480'],
    hechos: [
      { dato: 'La catedral de Nidaros es la única catedral gótica de Noruega y, según la leyenda, se construyó sobre la tumba de san Olaf', fuente: 'wikivoyage:en:Trondheim' },
      { dato: 'Torvet es la plaza central de la ciudad, rodeada de tiendas y cafés', fuente: 'wikivoyage:en:Trondheim' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-trondheim-torvet-rockheim',
    nombre: 'De la plaza Torvet al museo de música Rockheim',
    wiki: 'Rockheim',
    anclas: ['osm:w5079679@0', 'osm:w249388667@0.701', 'osm:w965614944@0.688'],
    desde: 'Plaza Torvet', hasta: 'Rockheim',
    desc: 'Entre la plaza Torvet y el museo Rockheim, en los muelles de Brattøra: Stiftsgården, las calles del centro y el paso sobre las vías hacia la orilla del fiordo.',
    tip: 'Rockheim recorre la historia de la música moderna de Noruega con muchas instalaciones interactivas y tiene un café panorámico.',
    nombra: ['osm:w5079679@0', 'b:wd-Q1536981', 'b:wd-Q15689742'],
    hechos: [
      { dato: 'Rockheim cuenta la historia de la música moderna noruega con instalaciones interactivas y tiene un café panorámico', fuente: 'wikivoyage:en:Trondheim' },
    ],
    refs: ['Wikivoyage'],
  },
];
