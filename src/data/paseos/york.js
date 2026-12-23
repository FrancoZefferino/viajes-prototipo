// Paseos a pie de York. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/york.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/york.json.
export const PASEOS = [
  {
    id: "w-york-catedral-shambles-clifford",
    name: "La York medieval: de la catedral a Clifford's Tower",
    wiki: "York_Minster",
    km: 0.95,
    visit: 25,
    desc: "Entre la catedral de York y Clifford's Tower, por las calles medievales: Stonegate, los callejones, la famosa calle The Shambles y Coppergate, donde está el Jorvik.",
    tip: "La York Minster es una de las catedrales góticas más grandes del mundo; los callejones medievales del centro se llaman snickelways.",
    desde: "Catedral de York",
    hasta: "Clifford's Tower",
    fuentes: ["Wikivoyage"],
    path: [[53.96168,-1.08146],[53.96176,-1.08214],[53.96081,-1.08357],[53.96022,-1.08272],[53.96046,-1.08191],[53.95947,-1.08052],[53.95958,-1.08015],[53.95879,-1.0797],[53.9579,-1.08072],[53.95663,-1.07958],[53.95628,-1.08045]],
    traza: [[53.96168,-1.08146],[53.96176,-1.08214],[53.96146,-1.08241],[53.96081,-1.08357],[53.96022,-1.08272],[53.96046,-1.08191],[53.95968,-1.08069],[53.95947,-1.08052],[53.95958,-1.08015],[53.95879,-1.0797],[53.9579,-1.08072],[53.95734,-1.0801],[53.95712,-1.08],[53.957,-1.07982],[53.95682,-1.07982],[53.95663,-1.07958],[53.95628,-1.08045]],
  },
  {
    id: "w-york-jardines-museo-murallas-monk-bar",
    name: "Por las murallas: de los Jardines del Museo a Monk Bar",
    wiki: "York_city_walls",
    km: 0.89,
    visit: 25,
    desc: "Entre los Jardines del Museo de York y la puerta Monk Bar, por Bootham Bar y un tramo de las murallas medievales que rodean el centro, con buenas vistas desde arriba.",
    tip: "Las murallas son medievales y se levantaron sobre cimientos romanos: desde arriba se puede imaginar a la guardia de la ciudad vigilando.",
    desde: "Jardines del Museo",
    hasta: "Monk Bar",
    fuentes: ["Wikivoyage"],
    path: [[53.96146,-1.08758],[53.96163,-1.08697],[53.96261,-1.08574],[53.96258,-1.0854],[53.9629,-1.0854],[53.96264,-1.08521],[53.96459,-1.08214],[53.96276,-1.07853]],
    traza: [[53.96146,-1.08758],[53.96141,-1.08756],[53.96147,-1.08732],[53.96163,-1.08697],[53.96261,-1.08574],[53.96258,-1.0854],[53.9629,-1.0854],[53.96277,-1.08539],[53.96271,-1.0852],[53.96264,-1.08521],[53.96459,-1.08214],[53.96459,-1.08201],[53.96276,-1.07853]],
  },
  {
    id: "w-york-micklegate-museo-del-castillo",
    name: "De Micklegate Bar al Museo del Castillo",
    wiki: "York_Castle_Museum",
    km: 1.15,
    visit: 30,
    desc: "Entre Micklegate Bar y el Museo del Castillo de York, por Micklegate, el puente sobre el río Ouse, Coppergate, donde está el Jorvik, y la torre de Clifford.",
    tip: "Micklegate Bar es desde hace siglos la entrada oficial de la realeza a York; la iglesia de Holy Trinity, en Micklegate, se fundó antes de 1066.",
    desde: "Micklegate Bar",
    hasta: "Museo del Castillo",
    fuentes: ["Wikivoyage"],
    path: [[53.95607,-1.09064],[53.95676,-1.08956],[53.9573,-1.08803],[53.95739,-1.08723],[53.95719,-1.08505],[53.95752,-1.08331],[53.95819,-1.08103],[53.95663,-1.07958],[53.95628,-1.08045],[53.9562,-1.07975],[53.95548,-1.07864]],
    traza: [[53.95607,-1.09064],[53.95676,-1.08956],[53.9573,-1.08803],[53.95739,-1.08723],[53.95723,-1.08629],[53.95724,-1.0854],[53.95719,-1.08505],[53.95724,-1.08503],[53.95732,-1.08445],[53.95736,-1.08446],[53.95752,-1.08331],[53.95756,-1.08334],[53.95759,-1.08308],[53.95784,-1.08235],[53.95782,-1.08214],[53.95819,-1.08103],[53.95746,-1.08021],[53.95712,-1.08],[53.957,-1.07982],[53.95682,-1.07982],[53.95663,-1.07958],[53.95628,-1.08045],[53.95634,-1.08033],[53.9562,-1.07975],[53.95576,-1.07919],[53.95548,-1.07864]],
  },
];
