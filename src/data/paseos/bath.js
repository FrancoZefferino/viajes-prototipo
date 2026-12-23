// Paseos a pie de Bath. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/bath.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/bath.json.
export const PASEOS = [
  {
    id: "w-bath-termas-puente-pulteney-holburne",
    name: "De las Termas Romanas al Museo Holburne",
    wiki: "Pulteney_Bridge",
    km: 0.83,
    visit: 25,
    desc: "Entre las Termas Romanas y el Museo Holburne, por la abadía, el puente Pulteney, con tiendas a los dos lados, y la elegante calle georgiana Great Pulteney Street.",
    tip: "El puente Pulteney, de Robert Adam, se terminó en 1773 y es uno de los cuatro del mundo con tiendas a todo lo largo de los dos lados.",
    desde: "Termas Romanas",
    hasta: "Museo Holburne",
    fuentes: ["Wikivoyage"],
    path: [[51.38128,-2.35959],[51.3812,-2.35931],[51.38149,-2.3594],[51.3817,-2.35909],[51.38235,-2.35923],[51.3827,-2.35907],[51.38526,-2.35217],[51.38559,-2.35175]],
    traza: [[51.38128,-2.35959],[51.38129,-2.35942],[51.3812,-2.35931],[51.38149,-2.3594],[51.38154,-2.35919],[51.38168,-2.35923],[51.3817,-2.35909],[51.38235,-2.35923],[51.3824,-2.35918],[51.38236,-2.3591],[51.3827,-2.35907],[51.38312,-2.35766],[51.3835,-2.3567],[51.38371,-2.3564],[51.38404,-2.35532],[51.38526,-2.35217],[51.38559,-2.35175]],
  },
  {
    id: "w-bath-theatre-royal-circus-royal-crescent",
    name: "La Bath georgiana: del Theatre Royal al Royal Crescent",
    wiki: "Royal_Crescent",
    km: 0.98,
    visit: 30,
    desc: "Entre el Theatre Royal y el Royal Crescent, por la arquitectura georgiana: Queen Square, el Centro Jane Austen, el círculo de casas de The Circus y la gran medialuna.",
    tip: "El Royal Crescent se terminó en 1774 y fue la primera de las ocho medialunas de Bath; The Circus lo diseñó John Wood padre y lo acabó su hijo.",
    desde: "Theatre Royal",
    hasta: "Royal Crescent",
    fuentes: ["Wikivoyage"],
    path: [[51.38202,-2.36244],[51.38565,-2.36394],[51.38582,-2.3636],[51.38617,-2.3637],[51.38626,-2.36418],[51.38604,-2.36454],[51.38653,-2.36739],[51.38699,-2.36751],[51.38726,-2.36813],[51.38724,-2.36901],[51.38696,-2.36933]],
    traza: [[51.38202,-2.36244],[51.3822,-2.36244],[51.38312,-2.36288],[51.38318,-2.3628],[51.38325,-2.36298],[51.38565,-2.36394],[51.38582,-2.3636],[51.38601,-2.36356],[51.38617,-2.3637],[51.38624,-2.36384],[51.38626,-2.36418],[51.38614,-2.36447],[51.38604,-2.36454],[51.38653,-2.36739],[51.38699,-2.36751],[51.38726,-2.36813],[51.3873,-2.3686],[51.38724,-2.36901],[51.38714,-2.3692],[51.38696,-2.36933]],
  },
];
