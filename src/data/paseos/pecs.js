// Paseos a pie de Pécs. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/pecs.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/pecs.json.
export const PASEOS = [
  {
    id: "w-pecs-catedral-szechenyi-kiraly",
    name: "De la catedral de Pécs a la peatonal Király utca",
    wiki: "Pécs_Cathedral",
    km: 0.95,
    visit: 25,
    desc: "Entre la catedral y el extremo de Király utca: la plaza Széchenyi, con la mezquita de Gazi Kasim, y la peatonal que pasa frente al Teatro Nacional.",
    tip: "La mezquita de la plaza Széchenyi se levantó con las piedras de una iglesia gótica que había en el lugar y hoy es una iglesia católica.",
    desde: "Catedral de Pécs",
    hasta: "Király utca",
    fuentes: ["Wikivoyage"],
    path: [[46.07841,18.22363],[46.07843,18.2241],[46.0781,18.22413],[46.07814,18.22439],[46.07766,18.22516],[46.07754,18.22647],[46.07726,18.22753],[46.07641,18.2277],[46.07605,18.22823],[46.077,18.23348]],
    traza: [[46.07841,18.22363],[46.07843,18.2241],[46.0781,18.22413],[46.07814,18.22439],[46.07794,18.22457],[46.07777,18.22504],[46.07766,18.22516],[46.07754,18.22647],[46.07726,18.22753],[46.07641,18.2277],[46.07607,18.22822],[46.0761,18.2283],[46.07605,18.22823],[46.07659,18.23084],[46.077,18.23348]],
  },
  {
    id: "w-pecs-jakovali-ferencesek-szechenyi",
    name: "Las dos mezquitas otomanas y la peatonal Ferencesek",
    wiki: "Yakovalı_Hasan_Paşa_Mosque",
    km: 0.86,
    visit: 20,
    desc: "Entre la mezquita de Jakováli Hasán y el Teatro Nacional: la peatonal Ferencesek utcája y la plaza Széchenyi, donde está la otra mezquita turca de la ciudad.",
    tip: "La mezquita de Jakováli Hasán, en Kórház tér, marca el extremo oeste de la peatonal principal y todavía se usa para el culto musulmán.",
    desde: "Mezquita de Jakováli Hasán",
    hasta: "Teatro Nacional",
    fuentes: ["Wikivoyage"],
    path: [[46.07421,18.22146],[46.07511,18.22127],[46.07558,18.2269],[46.0761,18.2283],[46.07653,18.23051]],
    traza: [[46.07421,18.22146],[46.07511,18.22127],[46.07521,18.22205],[46.07525,18.22343],[46.07556,18.22581],[46.07558,18.2269],[46.07572,18.22746],[46.07597,18.22782],[46.0761,18.2283],[46.07605,18.22823],[46.07653,18.23051]],
  },
];
