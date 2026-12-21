// Paseos a pie de Melk. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/melk.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/melk.json.
export const PASEOS = [
  {
    id: "w-melk-altstadt-abadia",
    name: "De la Brauhausturm a la abadía por el casco antiguo",
    wiki: "Melk_Abbey",
    km: 1,
    visit: 30,
    desc: "Del casco antiguo a la gran abadía barroca: sale junto a la Brauhausturm, pasa cerca de la Postturm y de la iglesia parroquial, atraviesa la Hauptplatz, sigue por la Sterngasse y la Rathausplatz y llega por el Stiftsweg a la abadía de Melk.",
    tip: "Desde las calles del casco antiguo se ve la abadía arriba, sobre su peñasco.",
    desde: "Brauhausturm",
    hasta: "Abadía de Melk (Prälatenhof)",
    fuentes: ["Wikivoyage"],
    path: [[48.22559,15.32741],[48.22602,15.32694],[48.22683,15.3286],[48.22702,15.32925],[48.22701,15.32992],[48.2274,15.33017],[48.22742,15.33328],[48.22785,15.33311],[48.22833,15.33387],[48.22844,15.3335],[48.22826,15.33136],[48.22842,15.33133]],
    traza: [[48.22559,15.32741],[48.22559,15.32731],[48.22602,15.32694],[48.22683,15.3286],[48.22702,15.32925],[48.22701,15.32992],[48.22722,15.32992],[48.22729,15.33022],[48.22737,15.33019],[48.22736,15.3301],[48.2274,15.33017],[48.22748,15.33157],[48.22745,15.33179],[48.22747,15.33156],[48.22737,15.33188],[48.22732,15.33284],[48.22742,15.33328],[48.22785,15.33311],[48.2281,15.33365],[48.22833,15.33387],[48.22844,15.3335],[48.22832,15.33205],[48.22825,15.33194],[48.2283,15.33182],[48.22826,15.33136],[48.22842,15.33133]],
  },
];
