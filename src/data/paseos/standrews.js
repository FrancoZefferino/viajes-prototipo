// Paseos a pie de St Andrews. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/standrews.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/standrews.json.
export const PASEOS = [
  {
    id: "w-standrews-museo-golf-castillo-catedral",
    name: "Del museo del golf a la catedral pasando por el castillo",
    wiki: "St_Andrews_Castle",
    km: 1.01,
    visit: 25,
    desc: "Entre el museo del golf, junto a la cancha, y las ruinas de la catedral de St Andrews: el monumento a los mártires, la costa por The Scores y el castillo sobre el mar.",
    tip: "La catedral se construyó entre 1158 y 1318 y fue la principal iglesia católica de Escocia antes de la Reforma; hoy quedan las ruinas.",
    desde: "Museo del golf",
    hasta: "Catedral de St Andrews",
    fuentes: ["Wikivoyage"],
    path: [[56.34356,-2.80203],[56.34322,-2.79952],[56.34288,-2.7982],[56.34246,-2.79326],[56.34169,-2.79047],[56.34155,-2.78946],[56.34114,-2.78875],[56.34057,-2.78874],[56.34001,-2.78907]],
    traza: [[56.34356,-2.80203],[56.34359,-2.80194],[56.34333,-2.80056],[56.34322,-2.79952],[56.34308,-2.799],[56.34298,-2.7989],[56.34288,-2.7982],[56.34246,-2.79326],[56.34169,-2.79047],[56.34155,-2.78946],[56.34114,-2.78875],[56.34057,-2.78874],[56.34035,-2.78895],[56.34001,-2.78907]],
  },
  {
    id: "w-standrews-capilla-san-salvator-puerto",
    name: "De la capilla de St Salvator al puerto de St Andrews",
    wiki: "St_Andrews_Cathedral",
    km: 1.02,
    visit: 25,
    desc: "Entre la capilla de St Salvator, en la universidad, y el puerto de St Andrews: North Street, la calle The Pends y el costado de las ruinas de la catedral, hasta llegar al puerto.",
    tip: "El patio de St Salvator's, de origen medieval, se reconstruyó en el siglo XIX en estilo jacobino; hoy lo ocupan varios departamentos de la universidad.",
    desde: "Capilla de St Salvator",
    hasta: "Puerto de St Andrews",
    fuentes: ["Wikivoyage"],
    path: [[56.34118,-2.79444],[56.34094,-2.79393],[56.34033,-2.794],[56.34018,-2.79109],[56.33965,-2.79119],[56.33972,-2.78919],[56.34059,-2.78868],[56.34049,-2.78724],[56.33967,-2.78499],[56.33932,-2.78452],[56.33901,-2.78459],[56.33868,-2.78332]],
    traza: [[56.34118,-2.79444],[56.34114,-2.79406],[56.34094,-2.79413],[56.34094,-2.79393],[56.34033,-2.794],[56.34018,-2.79109],[56.33965,-2.79119],[56.33976,-2.78922],[56.33972,-2.78919],[56.34035,-2.78895],[56.34059,-2.78868],[56.34049,-2.78724],[56.33967,-2.78499],[56.33932,-2.78452],[56.33912,-2.78465],[56.33901,-2.78459],[56.33902,-2.78422],[56.33868,-2.78332]],
  },
];
