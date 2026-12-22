// Paseos a pie de Lovaina. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/lovaina.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/lovaina.json.
export const PASEOS = [
  {
    id: "w-lovaina-grote-markt-naamsestraat-groot-begijnhof",
    name: "Lovaina: de la Grote Markt al Groot Begijnhof por la Naamsestraat",
    wiki: "Great_Beguinage,_Leuven",
    km: 1,
    visit: 25,
    desc: "Entre la Grote Markt, con su ayuntamiento gótico, y el Groot Begijnhof, el mayor de los dos beguinajes de la ciudad, el paseo pasa por la Lakenhal, la sede administrativa de la universidad, por la Oude Markt, llena de bares y restaurantes, y por la iglesia de San Miguel.",
    tip: "Muchas de las casas que parecen antiguas son reconstrucciones de edificios destruidos en la Primera Guerra Mundial: llevan un letrero tallado con el escudo de la ciudad y el año 1914.",
    desde: "Grote Markt",
    hasta: "Groot Begijnhof",
    fuentes: ["Wikivoyage"],
    path: [[50.87892,4.70085],[50.87282,4.6998],[50.87289,4.69735],[50.87167,4.69699]],
    traza: [[50.87892,4.70085],[50.8781,4.70076],[50.87759,4.70056],[50.87629,4.70032],[50.87626,4.70041],[50.87551,4.70028],[50.87399,4.69991],[50.87282,4.6998],[50.87289,4.69735],[50.87269,4.69734],[50.87269,4.69721],[50.87223,4.69703],[50.87172,4.69706],[50.87167,4.69699]],
  },
  {
    id: "w-lovaina-ladeuzeplein-grote-markt-klein-begijnhof",
    name: "Lovaina: de la Ladeuzeplein a la Grote Markt y al Klein Begijnhof",
    wiki: "Ladeuzeplein",
    km: 1.2,
    visit: 30,
    desc: "Entre la Ladeuzeplein, con el Totem de Jan Fabre, y el Klein Begijnhof, el beguinaje pequeño, el paseo pasa por el museo M, por el Fonske, la fuente de la sabiduría, por la Grote Markt y su iglesia de San Pedro, y por la abadía de Sint-Geertrui.",
    tip: "En la Ladeuzeplein, la biblioteca universitaria fue restaurada en parte con fondos de ayuda extranjera.",
    desde: "Ladeuzeplein",
    hasta: "Klein Begijnhof",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[50.87883,4.70591],[50.87855,4.70552],[50.87942,4.70407],[50.87924,4.70206],[50.88014,4.70103],[50.88092,4.69939],[50.88128,4.69958],[50.88303,4.69833],[50.8841,4.69827],[50.88435,4.69939],[50.88431,4.69907],[50.885,4.69887]],
    traza: [[50.87883,4.70591],[50.87855,4.70552],[50.87942,4.70407],[50.87931,4.70346],[50.87935,4.70275],[50.87924,4.70206],[50.87958,4.70167],[50.8799,4.70098],[50.87994,4.70107],[50.88,4.70093],[50.88014,4.70103],[50.88037,4.7005],[50.88026,4.70036],[50.88031,4.70042],[50.88092,4.69939],[50.88128,4.69958],[50.88137,4.69943],[50.88148,4.69945],[50.88231,4.69875],[50.88303,4.69833],[50.8838,4.69837],[50.8841,4.69827],[50.88414,4.69873],[50.88431,4.69907],[50.88435,4.69939],[50.88431,4.69907],[50.885,4.69887]],
  },
];
