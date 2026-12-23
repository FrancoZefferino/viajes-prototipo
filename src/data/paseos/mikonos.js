// Paseos a pie de Míkonos (Chora). Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/mikonos.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/mikonos.json.
export const PASEOS = [
  {
    id: "w-mikonos-museo-arqueologico-molinos",
    name: "Chora: del museo a los molinos de viento",
    wiki: "Church_of_Panagia_Paraportiani",
    km: 0.98,
    visit: 30,
    desc: "Entre el museo arqueológico y los molinos de viento, por Chora: el puerto, la iglesia de Panagia Paraportiani y las casas de la Pequeña Venecia sobre el mar.",
    tip: "La Paraportiani, iglesia encalada empezada en 1425 y terminada recién en el siglo XVII, es la más fotografiada de la isla.",
    desde: "Museo Arqueológico",
    hasta: "Molinos de viento",
    fuentes: ["Wikivoyage"],
    path: [[37.44983,25.32988],[37.44969,25.32958],[37.44948,25.33001],[37.44886,25.33012],[37.44788,25.32963],[37.44796,25.32941],[37.44725,25.32811],[37.44734,25.32725],[37.44705,25.32564],[37.4465,25.32638],[37.44513,25.326],[37.44475,25.32617]],
    traza: [[37.44983,25.32988],[37.44969,25.32958],[37.44949,25.3297],[37.44944,25.3298],[37.44948,25.33001],[37.44886,25.33012],[37.44788,25.32963],[37.44796,25.32941],[37.44761,25.32911],[37.44725,25.32811],[37.44723,25.32749],[37.44734,25.32725],[37.44715,25.32696],[37.44711,25.32681],[37.44716,25.32672],[37.44702,25.32633],[37.44709,25.32627],[37.44708,25.32615],[37.44695,25.3259],[37.44706,25.32582],[37.44701,25.3257],[37.44705,25.32564],[37.44671,25.32598],[37.4465,25.32638],[37.44634,25.32626],[37.44622,25.32631],[37.44513,25.326],[37.44475,25.32617]],
  },
];
