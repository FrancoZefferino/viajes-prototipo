// Paseos a pie de Kutná Hora. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/kutnahora.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/kutnahora.json.
export const PASEOS = [
  {
    id: "w-kutnahora-santa-barbara-patio-italiano",
    name: "De Santa Bárbara al Patio Italiano por el casco antiguo",
    wiki: "St._Barbara's_Church,_Kutná_Hora",
    km: 0.9,
    visit: 25,
    desc: "Entre la iglesia de Santa Bárbara y el Patio Italiano: la calle Barborská, la galería GASK, el museo de la plata, la fuente de piedra y las calles del casco antiguo.",
    tip: "En Hrádek, el museo checo de la plata, empiezan las visitas a las antiguas minas, inundadas en la Edad Media.",
    desde: "Santa Bárbara",
    hasta: "Patio Italiano",
    fuentes: ["Wikivoyage"],
    path: [[49.94543,15.2639],[49.94721,15.26471],[49.94755,15.26338],[49.94879,15.26368],[49.94851,15.26481],[49.94866,15.26638],[49.9483,15.26643],[49.94808,15.26678],[49.94817,15.26763],[49.94817,15.2672],[49.9485,15.26726],[49.9485,15.2675]],
    traza: [[49.94543,15.2639],[49.94721,15.26471],[49.94742,15.26363],[49.94755,15.26338],[49.94758,15.26346],[49.94839,15.26348],[49.94844,15.26357],[49.94879,15.26368],[49.94875,15.26398],[49.9488,15.26399],[49.94875,15.26398],[49.94855,15.26482],[49.94851,15.26481],[49.94861,15.26513],[49.94857,15.26585],[49.94866,15.26638],[49.9483,15.26643],[49.94822,15.26665],[49.94808,15.26678],[49.94817,15.26714],[49.94817,15.26763],[49.94817,15.2672],[49.9485,15.26726],[49.94854,15.26731],[49.9485,15.2675]],
  },
];
