// Paseos a pie de Inverness (v58.41). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-inverness-castillo-old-high-catedral',
    nombre: 'Del castillo de Inverness a la catedral por el centro',
    wiki: 'Inverness Castle',
    anclas: ['osm:w34835726@0.357', 'osm:w25858746@0.492', 'osm:w25842687@0.43', 'osm:w4418165@0.203', 'osm:w4399448@0.874'],
    desde: 'Castillo de Inverness', hasta: 'Catedral de Inverness',
    desc: 'Entre el castillo de Inverness y su catedral, por el casco antiguo: la casa consistorial, el mercado victoriano, la iglesia Old High, la más antigua de la ciudad, y el río Ness.',
    tip: 'La catedral, de arenisca roja y granito, quedó sin las dos agujas gigantes que se proyectaban: el dinero se acabó antes de levantarlas.',
    nombra: ['b:wd-Q6060213', 'b:wd-Q64995925', 'osm:w25842687@0.43', 'b:wd-Q7084210', 'b:wd-Q2399661'],
    hechos: [
      { dato: 'La iglesia Old High es la más antigua de Inverness y es mayormente del siglo XVIII', fuente: 'wikivoyage:en:Inverness' },
      { dato: 'La catedral de Inverness se construyó en 1869 con arenisca roja y granito y le faltan las dos agujas gigantes porque se acabó el dinero', fuente: 'wikivoyage:en:Inverness' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-inverness-catedral-ness-bught',
    nombre: 'Junto al río Ness: de la catedral a Bught Park',
    wiki: 'Inverness Cathedral',
    anclas: ['osm:w4399448@0.874', 'osm:w4399457@0.472', 'osm:w4399458@0.598'],
    desde: 'Catedral de Inverness', hasta: 'Bught Park',
    desc: 'Entre la catedral de Inverness y Bught Park, río arriba por la orilla del Ness: el teatro Eden Court y, más adelante, el parque desde donde se llega a las arboladas islas del Ness.',
    tip: 'Siguiendo cualquiera de las dos orillas del río desde el centro se llega a las islas del Ness, cubiertas de árboles.',
    nombra: ['b:wd-Q2399661', 'b:wd-Q5336838', 'b:wd-osmw31301413'],
    hechos: [
      { dato: 'Río arriba desde el centro se puede seguir cualquiera de las dos orillas del Ness hasta las arboladas islas del Ness', fuente: 'wikivoyage:en:Inverness' },
    ],
    refs: ['Wikivoyage'],
  },
];
