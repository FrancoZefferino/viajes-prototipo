// Paseos a pie de Girona. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/girona.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/girona.json.
export const PASEOS = [
  {
    id: "w-girona-barri-vell-catedral-galligants",
    name: "Girona: del Barri Vell a la Catedral y Sant Pere de Galligants",
    wiki: "Girona_Cathedral",
    km: 0.83,
    visit: 25,
    desc: "Del casco antiguo hacia el norte: la plaza del Vino, la plaza dels Raïms y la judería, hasta la Catedral, los Baños Árabes y el monasterio de Sant Pere de Galligants.",
    tip: "La entrada principal de la Catedral es por una larga y ancha escalinata; quien quiera evitarla puede acercarse por las calles laterales.",
    desde: "Plaza del Vino",
    hasta: "Monasterio de Sant Pere de Galligants",
    fuentes: ["Wikivoyage"],
    path: [[41.98311,2.8246],[41.98393,2.82498],[41.984,2.82475],[41.98481,2.82504],[41.98533,2.82497],[41.9855,2.82562],[41.98608,2.82582],[41.98719,2.82575],[41.98721,2.8252],[41.9877,2.8252],[41.98788,2.82574],[41.98891,2.82638]],
    traza: [[41.98311,2.8246],[41.9833,2.82471],[41.98334,2.82465],[41.98393,2.82498],[41.984,2.82475],[41.98442,2.82495],[41.98458,2.82493],[41.98462,2.8248],[41.98458,2.82493],[41.98481,2.82504],[41.98533,2.82497],[41.9855,2.82562],[41.98571,2.8256],[41.98571,2.82569],[41.98607,2.82574],[41.98608,2.82582],[41.98719,2.82575],[41.98721,2.8252],[41.9877,2.8252],[41.98788,2.82574],[41.98863,2.82624],[41.98886,2.82628],[41.98891,2.82638]],
  },
  {
    id: "w-girona-onyar-cine-puentes-sant-feliu",
    name: "Girona: del Museo del Cine a los puentes del Onyar y Sant Feliu",
    wiki: "Cinema_Museum_(Girona)",
    km: 0.9,
    visit: 25,
    desc: "Una caminata junto al río Onyar: del Museo del Cine al puente de las Peixateries Velles, el de Eiffel, y a la pasarela de Sant Feliu, para terminar en la Basílica de San Félix.",
    tip: "El puente de las Peixateries Velles da una buena vista de las casas apiñadas sobre el río.",
    desde: "Museo del Cine",
    hasta: "Basílica de San Félix",
    fuentes: ["Wikivoyage"],
    path: [[41.98373,2.82234],[41.98388,2.8232],[41.98466,2.82345],[41.98455,2.8239],[41.98466,2.82345],[41.98611,2.82325],[41.98624,2.8238],[41.98801,2.82303],[41.98817,2.82393],[41.98808,2.82423],[41.98834,2.82514],[41.98803,2.82491]],
    traza: [[41.98373,2.82234],[41.98388,2.8232],[41.98466,2.82345],[41.98455,2.8239],[41.98466,2.82345],[41.98543,2.82348],[41.98611,2.82325],[41.98624,2.8238],[41.98657,2.82367],[41.98658,2.82373],[41.98783,2.82318],[41.98801,2.82303],[41.98811,2.82384],[41.98817,2.82393],[41.98808,2.82423],[41.98821,2.82444],[41.98816,2.82463],[41.98838,2.82495],[41.98834,2.82514],[41.98803,2.82491]],
  },
];
