// Paseos a pie de Roskilde. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/roskilde.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/roskilde.json.
export const PASEOS = [
  {
    id: "w-roskilde-catedral-parque-barcos-vikingos",
    name: "De la catedral de Roskilde al museo de barcos vikingos",
    wiki: "Viking_Ship_Museum_(Roskilde)",
    km: 0.92,
    visit: 25,
    desc: "Entre la catedral de Roskilde y el museo de barcos vikingos, junto al fiordo: Byparken, el parque de la ciudad, y el puerto con las réplicas vikingas.",
    tip: "La catedral, Patrimonio de la Humanidad, es donde se entierra a los reyes y reinas de Dinamarca; muchos descansan en sus capillas reales.",
    desde: "Catedral de Roskilde",
    hasta: "Museo de barcos vikingos",
    fuentes: ["Wikivoyage"],
    path: [[55.64299,12.0806],[55.64307,12.08034],[55.64371,12.08031],[55.64372,12.07971],[55.6441,12.07959],[55.64707,12.07976],[55.64777,12.07938],[55.64798,12.07884],[55.64817,12.07909],[55.64981,12.07852],[55.64986,12.07902],[55.65014,12.07896]],
    traza: [[55.64299,12.0806],[55.64307,12.08034],[55.64371,12.08031],[55.64372,12.07971],[55.6441,12.07959],[55.64583,12.0795],[55.64586,12.07964],[55.646,12.07974],[55.64627,12.07959],[55.64707,12.07976],[55.64743,12.07939],[55.64777,12.07938],[55.64773,12.07924],[55.6478,12.07897],[55.64798,12.07884],[55.64811,12.07891],[55.64817,12.07909],[55.64849,12.07885],[55.64981,12.07852],[55.64986,12.07902],[55.65014,12.07896]],
  },
  {
    id: "w-roskilde-plaza-museo-claustro-frue",
    name: "Por el centro: de Stændertorvet a la vieja iglesia de María",
    wiki: "Roskilde_Museum",
    km: 0.98,
    visit: 25,
    desc: "Entre la plaza Stændertorvet y la antigua iglesia de Nuestra Señora: el museo de Roskilde, con hallazgos vikingos, y los alrededores del viejo claustro.",
    tip: "El museo de Roskilde guarda una buena colección de hallazgos vikingos, algunos ligados a las sagas del legendario Beowulf.",
    desde: "Stændertorvet",
    hasta: "Gammel Vor Frue Kirke",
    fuentes: ["Wikivoyage"],
    path: [[55.64169,12.08155],[55.64179,12.08301],[55.64236,12.08314],[55.64178,12.0866],[55.64103,12.08638],[55.64111,12.08459],[55.63996,12.0847],[55.63934,12.08505],[55.6391,12.08347],[55.6384,12.08315]],
    traza: [[55.64169,12.08155],[55.64179,12.08301],[55.64236,12.08314],[55.64178,12.0866],[55.64147,12.08651],[55.64149,12.08641],[55.64147,12.08651],[55.64103,12.08638],[55.64111,12.08459],[55.63996,12.0847],[55.63934,12.08505],[55.63911,12.08396],[55.6391,12.08347],[55.6384,12.08315]],
  },
];
