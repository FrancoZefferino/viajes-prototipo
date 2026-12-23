// Paseos a pie de Mónaco. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/monaco.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/monaco.json.
export const PASEOS = [
  {
    id: "w-monaco-rampe-roca-oceanografico",
    name: "La Roca: de la Place d'Armes al Museo Oceanográfico",
    wiki: "Prince's_Palace_of_Monaco",
    km: 1.1,
    visit: 35,
    desc: "Entre la Place d'Armes y el Museo Oceanográfico: las escaleras de la Rampe Major, la Roca, el palacio del príncipe, la catedral y los jardines Saint-Martin.",
    tip: "Desde el palacio del príncipe hay una vista amplísima sobre el puerto y Montecarlo.",
    desde: "Place d'Armes",
    hasta: "Museo Oceanográfico",
    fuentes: ["Wikivoyage"],
    path: [[43.73218,7.41984],[43.73166,7.42151],[43.73163,7.42083],[43.73148,7.42117],[43.73115,7.42066],[43.73109,7.4235],[43.73085,7.42298],[43.7302,7.42326],[43.7298,7.42282],[43.73013,7.42378],[43.72968,7.4241],[43.73081,7.4253]],
    traza: [[43.73218,7.41984],[43.73197,7.42062],[43.73169,7.42126],[43.73166,7.42151],[43.73161,7.4215],[43.73167,7.42105],[43.73163,7.42083],[43.73156,7.42086],[43.73148,7.42117],[43.73137,7.42112],[43.73129,7.42096],[43.73132,7.42088],[43.73115,7.42066],[43.73132,7.42088],[43.73116,7.42097],[43.73125,7.42143],[43.73109,7.42248],[43.73109,7.4235],[43.73099,7.42354],[43.73085,7.42298],[43.73054,7.42306],[43.7302,7.42326],[43.7301,7.42287],[43.73001,7.4228],[43.7298,7.42282],[43.73013,7.42378],[43.73004,7.42375],[43.73006,7.4239],[43.72996,7.42417],[43.72982,7.42424],[43.72968,7.4241],[43.72966,7.42401],[43.72971,7.42417],[43.73032,7.42462],[43.73081,7.4253]],
  },
  {
    id: "w-monaco-santa-devota-casino-jardin-japones",
    name: "De Santa Devota al casino y el jardín japonés",
    wiki: "Japanese_Garden,_Monaco",
    km: 1.31,
    visit: 40,
    desc: "Entre la capilla de Santa Devota y el jardín japonés, por Montecarlo: la plaza del Casino, con la ópera, y el borde de la costa.",
    tip: "El Casino de Montecarlo comparte edificio con la Ópera de Mónaco y las oficinas de los Ballets de Montecarlo.",
    desde: "Santa Devota",
    hasta: "Jardín japonés",
    fuentes: ["Wikivoyage"],
    path: [[43.73733,7.42081],[43.73705,7.42187],[43.73796,7.42739],[43.73841,7.42794],[43.73933,7.42796],[43.74009,7.42896],[43.74019,7.42976],[43.74053,7.43024],[43.74097,7.43028],[43.74095,7.43065],[43.74203,7.43114],[43.74235,7.43097]],
    traza: [[43.73733,7.42081],[43.73714,7.42108],[43.73726,7.42133],[43.73703,7.42162],[43.73705,7.42187],[43.73716,7.42279],[43.73758,7.42516],[43.73748,7.42521],[43.73773,7.42592],[43.73786,7.42701],[43.73796,7.42739],[43.73814,7.4277],[43.73841,7.42794],[43.73878,7.42791],[43.73912,7.42774],[43.73933,7.42796],[43.73934,7.42809],[43.74009,7.42896],[43.74009,7.42919],[43.74003,7.4293],[43.74011,7.42927],[43.74013,7.42938],[43.74007,7.42944],[43.74021,7.4294],[43.74012,7.42947],[43.74019,7.42976],[43.74047,7.4298],[43.74055,7.42998],[43.74053,7.43024],[43.74097,7.43028],[43.74095,7.43065],[43.74203,7.43114],[43.74209,7.43095],[43.74231,7.43114],[43.74235,7.43097]],
  },
];
