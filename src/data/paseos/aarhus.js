// Paseos a pie de Aarhus. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/aarhus.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/aarhus.json.
export const PASEOS = [
  {
    id: "w-aarhus-catedral-canal-ayuntamiento-aros",
    name: "De la catedral al museo ARoS por el canal y el ayuntamiento",
    wiki: "ARoS_Aarhus_Kunstmuseum",
    km: 1.17,
    visit: 30,
    desc: "Entre la catedral y el museo ARoS: el canal Aarhus Å junto a Åboulevarden, el ayuntamiento de Arne Jacobsen y Erik Møller, y el museo de arte.",
    tip: "En ARoS, «Your Rainbow Panorama» es una pasarela circular en la azotea con una vista espléndida de la ciudad a través de los colores.",
    desde: "Catedral de Aarhus",
    hasta: "ARoS",
    fuentes: ["Wikivoyage"],
    path: [[56.15684,10.20977],[56.15609,10.20855],[56.15596,10.20892],[56.15609,10.20855],[56.15528,10.20749],[56.15293,10.2052],[56.15301,10.20415],[56.1524,10.20366],[56.15299,10.20392],[56.15349,10.20178],[56.15355,10.20004],[56.1541,10.19951]],
    traza: [[56.15684,10.20977],[56.15683,10.20959],[56.15609,10.20855],[56.15596,10.20892],[56.15609,10.20855],[56.15528,10.20749],[56.15306,10.20524],[56.15293,10.2052],[56.15301,10.20415],[56.15248,10.20387],[56.1525,10.2037],[56.1524,10.20366],[56.15299,10.20392],[56.15308,10.20361],[56.15317,10.20271],[56.15324,10.20274],[56.15349,10.20178],[56.1532,10.20158],[56.15363,10.20036],[56.15355,10.20004],[56.15383,10.19953],[56.1541,10.19951]],
  },
  {
    id: "w-aarhus-catedral-vor-frue-den-gamle-by",
    name: "De la catedral a Den Gamle By, el pueblo museo",
    wiki: "Den_Gamle_By",
    km: 1.59,
    visit: 40,
    desc: "Entre la catedral y Den Gamle By: la plaza Store Torv, Lille Torv, la iglesia Vor Frue con su cripta de piedra y el pueblo museo de casas antiguas.",
    tip: "Debajo de la iglesia Vor Frue hay una cripta de hacia 1060, una de las iglesias de piedra más antiguas de Escandinavia.",
    desde: "Catedral de Aarhus",
    hasta: "Den Gamle By",
    fuentes: ["Wikivoyage"],
    path: [[56.15684,10.20977],[56.1574,10.20839],[56.15761,10.20688],[56.15742,10.20016],[56.15831,10.19969],[56.15827,10.19806],[56.15966,10.19608],[56.15948,10.19389],[56.15978,10.19113],[56.15944,10.19021],[56.15874,10.19099],[56.15889,10.19167]],
    traza: [[56.15684,10.20977],[56.15694,10.2097],[56.1574,10.20839],[56.15749,10.20803],[56.15745,10.20791],[56.15756,10.20754],[56.15747,10.20744],[56.15747,10.20719],[56.15757,10.20683],[56.15761,10.20688],[56.15767,10.20556],[56.15765,10.20451],[56.15742,10.20016],[56.1579,10.19999],[56.15831,10.19969],[56.15836,10.19959],[56.15832,10.1995],[56.15844,10.19924],[56.15826,10.19825],[56.15827,10.19806],[56.15966,10.19608],[56.15948,10.19389],[56.15956,10.19365],[56.1596,10.19257],[56.15978,10.19113],[56.15964,10.19107],[56.15944,10.19021],[56.15897,10.19058],[56.15898,10.19066],[56.15874,10.19099],[56.15876,10.19113],[56.15868,10.19126],[56.15879,10.19136],[56.15889,10.19167]],
  },
];
