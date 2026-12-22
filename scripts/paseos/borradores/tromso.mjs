// Paseos a pie de Tromsø (v58.42). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-tromso-polaria-storgata-museo-polar',
    nombre: 'Del Polaria al Museo Polar por la calle principal',
    wiki: 'Tromsø Cathedral',
    anclas: ['osm:w330212518@0.398', 'osm:w10529695@0.293', 'osm:w213236734@0.159', 'osm:w22968003@0.672'],
    desde: 'Polaria', hasta: 'Museo Polar',
    desc: 'Entre Polaria y el Museo Polar, por el centro de Tromsø: la catedral de madera, la peatonal Storgata, el Perspektivet Museum y los almacenes del puerto.',
    tip: 'La catedral luterana, de 1861, es la catedral protestante más al norte del mundo y una de las grandes iglesias de madera de Noruega.',
    nombra: ['b:wd-Q28888', 'b:wd-Q2296475', 'b:wd-Q11995381', 'b:wd-Q1727268'],
    hechos: [
      { dato: 'La catedral luterana, construida en 1861, es la catedral protestante más al norte del mundo y una de las principales iglesias de madera de Noruega', fuente: 'wikivoyage:en:Tromsø' },
      { dato: 'El Museo Polar está en un almacén de 1830 y muestra la caza ártica y las expediciones al Ártico', fuente: 'wikivoyage:en:Tromsø' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-tromso-centro-puente-catedral-artico',
    nombre: 'Cruzar el puente hasta la Catedral del Ártico',
    wiki: 'Arctic Cathedral',
    anclas: ['osm:w22812854@0.441', 'osm:w38705387@0.401', 'osm:w38705104@0.255'],
    desde: 'Storgata', hasta: 'Catedral del Ártico',
    desc: 'Entre el centro de Tromsø y la Catedral del Ártico, en tierra firme, cruzando el puente sobre el estrecho con la ciudad y las montañas alrededor.',
    tip: 'La Catedral del Ártico, de 1965, es el edificio más fotografiado de la ciudad y tiene uno de los vitrales más grandes del norte de Europa.',
    nombra: ['osm:w22812854@0.441', 'b:wd-Q945944', 'b:wd-Q1319441'],
    hechos: [
      { dato: 'La Ishavskatedralen, de 1965, es el edificio más fotografiado de Tromsø y tiene uno de los vitrales más grandes del norte de Europa', fuente: 'wikivoyage:en:Tromsø' },
    ],
    refs: ['Wikivoyage'],
  },
];
