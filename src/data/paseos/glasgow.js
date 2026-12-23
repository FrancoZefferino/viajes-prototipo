// Paseos a pie de Glasgow. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/glasgow.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/glasgow.json.
export const PASEOS = [
  {
    id: "w-glasgow-buchanan-george-square-necropolis",
    name: "El centro: de Buchanan Street a la Necrópolis",
    wiki: "Glasgow_Cathedral",
    km: 1.77,
    visit: 45,
    desc: "Entre Buchanan Street y la Necrópolis, por el centro: Royal Exchange Square y la Galería de Arte Moderno, George Square, la catedral medieval y el puente peatonal de la colina.",
    tip: "La catedral está dedicada a San Mungo, patrono de la ciudad, que está enterrado en la cripta; el ayuntamiento de 1888 es de estilo renacentista italiano.",
    desde: "Buchanan Street",
    hasta: "Necrópolis",
    fuentes: ["Wikivoyage"],
    path: [[55.85902,-4.25468],[55.86021,-4.25424],[55.86009,-4.25325],[55.8618,-4.25195],[55.86101,-4.24545],[55.86152,-4.2451],[55.86111,-4.24067],[55.86135,-4.24069],[55.86154,-4.23856],[55.86141,-4.23681],[55.86234,-4.23475],[55.8622,-4.23329]],
    traza: [[55.85902,-4.25468],[55.86021,-4.25424],[55.86009,-4.25325],[55.86036,-4.25318],[55.86042,-4.25304],[55.8604,-4.25284],[55.86101,-4.25253],[55.86097,-4.25222],[55.8618,-4.25195],[55.86101,-4.24545],[55.86109,-4.24542],[55.86108,-4.24531],[55.86152,-4.2451],[55.86129,-4.24323],[55.86139,-4.24305],[55.86111,-4.24067],[55.86135,-4.24069],[55.86124,-4.23953],[55.8613,-4.23868],[55.86154,-4.23856],[55.86141,-4.23681],[55.86207,-4.23521],[55.86203,-4.23498],[55.8623,-4.23487],[55.86229,-4.23476],[55.86234,-4.23475],[55.8622,-4.23329]],
  },
  {
    id: "w-glasgow-kelvingrove-universidad-jardin-botanico",
    name: "West End: del Museo Kelvingrove al Jardín Botánico",
    wiki: "Kelvingrove_Art_Gallery_and_Museum",
    km: 2.24,
    visit: 60,
    desc: "Entre el Museo Kelvingrove y el Jardín Botánico, por el West End: el parque Kelvingrove junto al río Kelvin, la Universidad de Glasgow, Byres Road y los invernaderos del jardín.",
    tip: "El museo Kelvingrove, de arenisca roja, abrió en 1901; la Universidad de Glasgow se fundó en 1451 y es la cuarta más antigua del Reino Unido.",
    desde: "Museo Kelvingrove",
    hasta: "Jardín Botánico",
    fuentes: ["Wikivoyage"],
    path: [[55.86778,-4.29138],[55.86741,-4.29048],[55.86829,-4.28923],[55.86788,-4.2878],[55.87194,-4.28505],[55.87257,-4.2897],[55.87427,-4.29327],[55.87488,-4.29287],[55.87514,-4.29402],[55.87861,-4.28915],[55.87901,-4.28922],[55.87929,-4.29065]],
    traza: [[55.86778,-4.29138],[55.86764,-4.29121],[55.86741,-4.29048],[55.86765,-4.29031],[55.86784,-4.29042],[55.86829,-4.28923],[55.86788,-4.2878],[55.87194,-4.28505],[55.87199,-4.28505],[55.8723,-4.28799],[55.87257,-4.2897],[55.87266,-4.28971],[55.87289,-4.29055],[55.87327,-4.29104],[55.87318,-4.29129],[55.87407,-4.29251],[55.87433,-4.29266],[55.87439,-4.29285],[55.87427,-4.29327],[55.87447,-4.29325],[55.87488,-4.29287],[55.87503,-4.29336],[55.87514,-4.29402],[55.87696,-4.29207],[55.87696,-4.29197],[55.87768,-4.29061],[55.87789,-4.2904],[55.87792,-4.29018],[55.87803,-4.29007],[55.878,-4.28989],[55.87806,-4.2897],[55.87835,-4.28963],[55.87844,-4.28937],[55.87861,-4.28915],[55.87883,-4.28912],[55.87901,-4.28922],[55.87929,-4.29065]],
  },
  {
    id: "w-glasgow-riverside-science-centre",
    name: "El río Clyde: del Museo Riverside al Centro de Ciencias",
    wiki: "Riverside_Museum",
    km: 1.49,
    visit: 40,
    desc: "Entre el Museo Riverside y el Centro de Ciencias de Glasgow, por la orilla del río Clyde: el velero Glenlee, los edificios del recinto de eventos y un puente peatonal sobre el río.",
    tip: "El Glenlee, junto al museo Riverside, es un velero de carga de 1896 que fue buque escuela en España; cuando iban a desguazarlo, lo remolcaron a Glasgow.",
    desde: "Museo Riverside",
    hasta: "Centro de Ciencias",
    fuentes: ["Wikivoyage"],
    path: [[55.86543,-4.30716],[55.86586,-4.30627],[55.86532,-4.30447],[55.86574,-4.30367],[55.86534,-4.30292],[55.86544,-4.30251],[55.86448,-4.30129],[55.8622,-4.29572],[55.86147,-4.29586],[55.86073,-4.29534],[55.85988,-4.29189],[55.85878,-4.29269]],
    traza: [[55.86543,-4.30716],[55.86586,-4.30627],[55.86557,-4.30573],[55.86575,-4.30541],[55.86532,-4.30447],[55.86574,-4.30367],[55.86534,-4.30292],[55.86544,-4.30251],[55.86502,-4.30206],[55.86448,-4.30129],[55.86342,-4.29905],[55.86298,-4.29755],[55.86271,-4.297],[55.86261,-4.29654],[55.8622,-4.29572],[55.86207,-4.29565],[55.86174,-4.29584],[55.86147,-4.29586],[55.86109,-4.29563],[55.86086,-4.29524],[55.86073,-4.29534],[55.85988,-4.29189],[55.85878,-4.29269]],
  },
];
