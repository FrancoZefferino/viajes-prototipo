// Paseos a pie de Génova. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/genova.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/genova.json.
export const PASEOS = [
  {
    id: "w-genova-san-lorenzo-colon",
    name: "Del Palazzo San Giorgio a la Casa de Colón por la catedral",
    wiki: "Genoa_Cathedral",
    km: 0.86,
    visit: 25,
    desc: "Del borde del puerto viejo al corazón de la ciudad: sigue por la Via San Lorenzo hasta la catedral, pasa por el Palazzo Ducale y la Piazza De Ferrari, y llega a la Porta Soprana y a la casa donde vivió Colón de chico.",
    tip: "La Piazza De Ferrari es el punto de encuentro de la ciudad: queda junto al Palazzo Ducale y en la plaza suele haber taxis esperando.",
    desde: "Palazzo San Giorgio",
    hasta: "Casa de Colón",
    fuentes: ["Wikivoyage"],
    path: [[44.40914,8.92891],[44.40912,8.92914],[44.40843,8.92898],[44.40695,8.93248],[44.40753,8.93307],[44.40733,8.9335],[44.40665,8.93292],[44.40557,8.93444],[44.40556,8.93511]],
    traza: [[44.40914,8.92891],[44.40912,8.92914],[44.40843,8.92898],[44.4072,8.93203],[44.40695,8.93248],[44.40753,8.93307],[44.40733,8.9335],[44.40728,8.93358],[44.40665,8.93292],[44.40635,8.93337],[44.40623,8.93337],[44.40557,8.93444],[44.40556,8.93511]],
  },
  {
    id: "w-genova-strada-nuova-palazzo-reale",
    name: "De la Via Garibaldi al Palazzo Reale por Via Cairoli y Via Balbi",
    wiki: "Via_Giuseppe_Garibaldi_(Genoa)",
    km: 1.01,
    visit: 30,
    desc: "La Génova de los palacios de los banqueros: recorre la Via Garibaldi, la Strada Nuova, con sus palacios barrocos y los museos Bianco y Rosso, y sigue por la Via Cairoli y la Via Balbi hasta el Palazzo Reale.",
    tip: "Los palacios Bianco y Rosso, juntos, son el museo de bellas artes de la Strada Nuova: si querés ver uno solo, el recorrido pasa por la puerta de los dos.",
    desde: "Via Garibaldi",
    hasta: "Palazzo Reale",
    fuentes: ["Wikivoyage"],
    path: [[44.41075,8.9345],[44.41139,8.93174],[44.41134,8.93196],[44.41119,8.9319],[44.4113,8.93146],[44.41146,8.93155],[44.4123,8.93027],[44.41322,8.93002],[44.41372,8.92796],[44.41402,8.92799],[44.41512,8.92593],[44.41495,8.9262]],
    traza: [[44.41075,8.9345],[44.41139,8.93174],[44.41134,8.93196],[44.41119,8.9319],[44.4113,8.93146],[44.41146,8.93155],[44.41169,8.93104],[44.4123,8.93027],[44.41283,8.93002],[44.41322,8.93002],[44.41372,8.92796],[44.41387,8.92786],[44.41402,8.92799],[44.41512,8.92593],[44.41495,8.9262]],
  },
];
