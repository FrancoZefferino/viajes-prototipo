// Paseos a pie de Siena. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/siena.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/siena.json.
export const PASEOS = [
  {
    id: "w-siena-banchi-campo-duomo",
    name: "De la Piazza Salimbeni al Duomo por la Piazza del Campo",
    wiki: "Piazza_del_Campo",
    km: 0.94,
    visit: 30,
    desc: "El eje peatonal de la Siena medieval: parte de la Piazza Salimbeni, baja por Banchi di Sopra y Banchi di Sotto hasta la Piazza del Campo y sigue por la Via di Città hasta el Duomo, pasando por palacios góticos.",
    tip: "En la Piazza del Campo está la Fonte Gaia, una fuente esculpida en 1419 por Jacopo della Quercia: vale la pena rodearla con calma.",
    desde: "Piazza Salimbeni",
    hasta: "Duomo de Siena",
    fuentes: ["Wikivoyage"],
    path: [[43.32127,11.33064],[43.32113,11.33045],[43.31964,11.33136],[43.31964,11.33176],[43.31922,11.3318],[43.31918,11.33242],[43.31914,11.33125],[43.31875,11.33072],[43.31844,11.33058],[43.31719,11.33081],[43.3163,11.32985],[43.3172,11.32856]],
    traza: [[43.32127,11.33064],[43.32118,11.33044],[43.32113,11.33045],[43.32033,11.33109],[43.31964,11.33136],[43.31964,11.33176],[43.31922,11.3318],[43.31918,11.33242],[43.31922,11.3318],[43.31914,11.33125],[43.31875,11.33072],[43.31844,11.33058],[43.31742,11.33084],[43.31719,11.33081],[43.3163,11.32985],[43.31697,11.32904],[43.3172,11.32856]],
  },
  {
    id: "w-siena-san-domenico-fontebranda",
    name: "De San Domenico a la Fontebranda y Santa Maria della Scala",
    wiki: "Basilica_of_San_Domenico,_Siena",
    km: 1.03,
    visit: 30,
    desc: "La Siena de Santa Catalina: parte de la basílica de San Domenico, pasa por la casa donde nació la santa, baja hasta la Fontebranda, la fuente más antigua de la ciudad, y termina frente al Duomo, en el antiguo hospital de Santa Maria della Scala.",
    tip: "La Fontebranda se terminó con su forma actual en 1246; es la fuente original, no una réplica, y está algo gastada y cubierta de verde en algunos rincones.",
    desde: "San Domenico",
    hasta: "Santa Maria della Scala",
    fuentes: ["Wikivoyage"],
    path: [[43.32027,11.32664],[43.31994,11.32737],[43.3201,11.3289],[43.31995,11.32899],[43.31953,11.32775],[43.31926,11.32789],[43.31874,11.32655],[43.31909,11.32759],[43.31909,11.32837],[43.31863,11.32968],[43.31878,11.32977],[43.31702,11.32897]],
    traza: [[43.32027,11.32664],[43.32034,11.32687],[43.32022,11.32688],[43.31994,11.32737],[43.32006,11.32766],[43.32014,11.32809],[43.32006,11.32832],[43.3201,11.3289],[43.31995,11.32899],[43.31977,11.32828],[43.31984,11.32823],[43.31977,11.32827],[43.31953,11.32775],[43.31926,11.32789],[43.31909,11.32759],[43.31874,11.32655],[43.31909,11.32759],[43.31909,11.32837],[43.31863,11.32968],[43.31878,11.32977],[43.31831,11.32964],[43.3183,11.32955],[43.31794,11.32944],[43.3178,11.32948],[43.31755,11.32925],[43.3175,11.32935],[43.31704,11.32891],[43.31702,11.32897]],
  },
];
