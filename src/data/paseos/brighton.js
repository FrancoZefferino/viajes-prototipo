// Paseos a pie de Brighton. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/brighton.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/brighton.json.
export const PASEOS = [
  {
    id: "w-brighton-costanera-i360-brighton-pier",
    name: "La costanera: de la torre i360 al Brighton Pier",
    wiki: "Brighton_Palace_Pier",
    km: 1.03,
    visit: 25,
    desc: "Entre la torre i360 y el Brighton Pier, por la costanera: la playa de guijarros, el Museo de la Pesca y, al final, el famoso muelle con sus juegos sobre el mar.",
    tip: "La cápsula cerrada del i360 ofrece una vista de 360 grados sobre Brighton, los South Downs y el canal de la Mancha.",
    desde: "Brighton i360",
    hasta: "Brighton Pier",
    fuentes: ["Wikivoyage"],
    path: [[50.82112,-0.15094],[50.82083,-0.14838],[50.82049,-0.14673],[50.82051,-0.14596],[50.82014,-0.1451],[50.82028,-0.14409],[50.82,-0.142],[50.81924,-0.139],[50.81932,-0.137]],
    traza: [[50.82112,-0.15094],[50.82102,-0.14976],[50.8208,-0.14858],[50.82083,-0.14838],[50.82049,-0.14673],[50.82046,-0.14641],[50.82051,-0.14596],[50.82014,-0.1451],[50.82023,-0.1441],[50.82028,-0.14409],[50.82,-0.142],[50.81977,-0.1408],[50.81924,-0.139],[50.81932,-0.137]],
  },
  {
    id: "w-brighton-old-steine-lanes-north-laine",
    name: "De Old Steine a North Laine, pasando por The Lanes",
    wiki: "Royal_Pavilion",
    km: 1.25,
    visit: 35,
    desc: "Entre Old Steine y North Laine: las callecitas de The Lanes, el Royal Pavilion, el museo de la ciudad y Jubilee Square, hasta las tiendas alternativas de Kensington Gardens.",
    tip: "John Nash transformó el Royal Pavilion entre 1815 y 1823 para el futuro Jorge IV; The Lanes conserva el trazado de la vieja aldea de pescadores.",
    desde: "Old Steine",
    hasta: "North Laine",
    fuentes: ["Wikivoyage"],
    path: [[50.82033,-0.13763],[50.82109,-0.14074],[50.82145,-0.14114],[50.82182,-0.14087],[50.82144,-0.14001],[50.82173,-0.13855],[50.82236,-0.13815],[50.82303,-0.13847],[50.82339,-0.13944],[50.82555,-0.13836],[50.82564,-0.13894],[50.82689,-0.13843]],
    traza: [[50.82033,-0.13763],[50.82046,-0.13798],[50.8206,-0.13808],[50.8206,-0.1382],[50.82047,-0.13815],[50.82039,-0.13825],[50.82051,-0.13852],[50.82065,-0.1385],[50.82067,-0.13857],[50.82109,-0.14074],[50.82145,-0.14114],[50.82182,-0.14087],[50.8216,-0.14008],[50.82144,-0.14001],[50.82173,-0.13938],[50.82175,-0.13911],[50.82168,-0.13872],[50.82173,-0.13855],[50.82183,-0.13863],[50.82236,-0.13815],[50.82243,-0.1382],[50.82254,-0.13813],[50.82276,-0.1384],[50.82303,-0.13847],[50.82322,-0.13911],[50.82339,-0.13944],[50.82555,-0.13836],[50.82564,-0.13894],[50.82689,-0.13843]],
  },
];
