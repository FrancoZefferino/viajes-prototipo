// Paseos a pie de Marsella. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/marsella.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/marsella.json.
export const PASEOS = [
  {
    id: "w-marsella-panier-charite-major",
    name: "Marsella: del Vieux-Port al Panier y la Vieille Charité",
    wiki: "Vieille_Charité",
    km: 0.99,
    visit: 30,
    desc: "El paseo sale del Hôtel de Ville, sobre el Vieux-Port, recorre las calles del Panier, el barrio más antiguo de la ciudad, pasa por la Vieille Charité y termina en la plaza de la catedral de la Major.",
    tip: "Las calles del Panier son angostas y empinadas; conviene ir con calzado cómodo.",
    desde: "Hôtel de Ville",
    hasta: "Place de la Major",
    fuentes: ["Wikivoyage"],
    path: [[43.29608,5.37],[43.29605,5.36966],[43.29771,5.36941],[43.29781,5.36968],[43.29863,5.36906],[43.29925,5.36945],[43.29938,5.36771],[43.30019,5.36781],[43.29984,5.36775],[43.29952,5.3667],[43.29868,5.36641],[43.29889,5.36539]],
    traza: [[43.29608,5.37],[43.29605,5.36966],[43.29697,5.3695],[43.29701,5.36969],[43.29712,5.36968],[43.29771,5.36941],[43.29781,5.36968],[43.298,5.36956],[43.29818,5.36922],[43.29863,5.36906],[43.29925,5.36945],[43.29938,5.36771],[43.29982,5.36771],[43.30019,5.36781],[43.29984,5.36775],[43.29952,5.3667],[43.29868,5.36641],[43.29882,5.36536],[43.29889,5.36539]],
  },
  {
    id: "w-marsella-vieux-port-saint-victor-pharo",
    name: "Marsella: del Vieux-Port a Saint-Victor y al Palais du Pharo",
    wiki: "Palais_du_Pharo",
    km: 2.03,
    visit: 60,
    desc: "El paseo sale del Quai des Belges, en el Vieux-Port, pasa por la abadía de Saint-Victor y llega al Palais du Pharo, con su vista sobre el puerto.",
    tip: "Desde el Palais du Pharo hay una linda vista del puerto.",
    desde: "Quai des Belges",
    hasta: "Palais du Pharo",
    fuentes: ["Wikivoyage"],
    path: [[43.29497,5.3743],[43.29414,5.37397],[43.29284,5.36879],[43.29213,5.36898],[43.29152,5.36695],[43.29019,5.36637],[43.29003,5.36517],[43.29049,5.36505],[43.29042,5.36377],[43.29218,5.36304],[43.29208,5.35898],[43.29407,5.35779]],
    traza: [[43.29497,5.3743],[43.2944,5.37442],[43.29414,5.37397],[43.29335,5.37095],[43.29325,5.371],[43.29308,5.3703],[43.29284,5.36879],[43.29213,5.36898],[43.2918,5.36772],[43.29152,5.36695],[43.29049,5.36639],[43.29019,5.36637],[43.29003,5.36517],[43.29049,5.36505],[43.29037,5.36383],[43.29042,5.36377],[43.29209,5.36315],[43.29209,5.36307],[43.29218,5.36304],[43.29218,5.36086],[43.29205,5.35961],[43.29215,5.35959],[43.29208,5.35898],[43.29262,5.3589],[43.29306,5.35839],[43.29377,5.35803],[43.29407,5.35779]],
  },
  {
    id: "w-marsella-canebiere-longchamp",
    name: "Marsella: de la Canebière al Palais Longchamp",
    wiki: "Palais_Longchamp",
    km: 2.11,
    visit: 60,
    desc: "Del Quai des Belges, en el Vieux-Port, por la Canebière y el Boulevard Longchamp, hasta el Palais Longchamp, con sus museos y el parque que lo rodea.",
    tip: "Alrededor del Palais Longchamp hay un parque catalogado como uno de los jardines notables de Francia.",
    desde: "Quai des Belges",
    hasta: "Palais Longchamp",
    fuentes: ["Wikivoyage"],
    path: [[43.29497,5.3743],[43.29529,5.37447],[43.29895,5.3849],[43.29938,5.38531],[43.29964,5.38509],[43.30052,5.38707],[43.30073,5.38689],[43.30352,5.39289],[43.30361,5.394],[43.30394,5.39419],[43.30404,5.39458],[43.30431,5.39452]],
    traza: [[43.29497,5.3743],[43.29516,5.37429],[43.29518,5.37449],[43.29529,5.37447],[43.2967,5.3787],[43.29761,5.3811],[43.29856,5.38395],[43.29861,5.38392],[43.29895,5.3849],[43.2991,5.38493],[43.29913,5.38515],[43.29926,5.38507],[43.29938,5.38531],[43.29964,5.38509],[43.30052,5.38707],[43.30073,5.38689],[43.30352,5.39289],[43.30344,5.39313],[43.30348,5.3933],[43.30361,5.39337],[43.30359,5.39345],[43.30367,5.39352],[43.30361,5.394],[43.30379,5.39418],[43.30394,5.39419],[43.30395,5.39438],[43.30404,5.39458],[43.30421,5.39461],[43.30431,5.39452]],
  },
];
