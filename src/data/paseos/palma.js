// Paseos a pie de Palma de Mallorca. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/palma.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/palma.json.
export const PASEOS = [
  {
    id: "w-palma-baluard-catedral-san-francisco",
    name: "La Palma antigua: de Es Baluard a la Catedral y San Francisco",
    wiki: "Palma_Cathedral",
    km: 1.52,
    visit: 40,
    desc: "De Es Baluard, el museo de arte contemporáneo, por el Consulado del Mar hasta la Catedral y el Palacio de la Almudaina. Siguen los Baños Árabes, el Museo de Mallorca y la Basílica de San Francisco, ya dentro del casco antiguo.",
    tip: "El Palacio de la Almudaina está en el lado oeste de la catedral, así que los dos edificios se ven en una misma parada del paseo.",
    desde: "Es Baluard",
    hasta: "Basílica de San Francisco",
    fuentes: ["Wikivoyage"],
    path: [[39.57,2.64139],[39.56965,2.64159],[39.56934,2.64354],[39.56793,2.64622],[39.56717,2.6464],[39.56738,2.64745],[39.56696,2.64905],[39.56769,2.64962],[39.5674,2.65139],[39.56696,2.65107],[39.56814,2.65149],[39.56906,2.6529]],
    traza: [[39.57,2.64139],[39.56975,2.64142],[39.56965,2.64159],[39.56972,2.64206],[39.56959,2.64238],[39.56934,2.64354],[39.56923,2.64346],[39.56896,2.64372],[39.56835,2.64473],[39.56802,2.64545],[39.56814,2.64554],[39.56793,2.64622],[39.56778,2.64614],[39.56768,2.64645],[39.56724,2.64621],[39.56717,2.6464],[39.56717,2.64734],[39.56738,2.64745],[39.56711,2.64821],[39.56696,2.64905],[39.56737,2.64944],[39.56769,2.64962],[39.56754,2.6501],[39.5676,2.65013],[39.56759,2.65033],[39.5674,2.65139],[39.56696,2.65107],[39.5674,2.65139],[39.56794,2.65132],[39.56814,2.65149],[39.56858,2.65197],[39.56853,2.65209],[39.5686,2.65223],[39.56879,2.65258],[39.56906,2.6529]],
  },
];
