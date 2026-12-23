// Paseos a pie de Reikiavik. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/reikiavik.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/reikiavik.json.
export const PASEOS = [
  {
    id: "w-reikiavik-tjornin-alpingi-hallgrimskirkja",
    name: "Del lago Tjörnin a la iglesia de Hallgrímur",
    wiki: "Hallgrímskirkja",
    km: 1.04,
    visit: 25,
    desc: "Entre el lago Tjörnin y Hallgrímskirkja: el ayuntamiento sobre el agua, la plaza Austurvöllur con el Parlamento y la catedral, y la calle Skólavörðustígur.",
    tip: "Frente a la iglesia, en lo alto de la colina, está la estatua de Leif Ericsson, el explorador nórdico que navegó hasta Norteamérica.",
    desde: "Lago Tjörnin",
    hasta: "Hallgrímskirkja",
    fuentes: ["Wikivoyage"],
    path: [[64.14633,-21.94163],[64.14639,-21.94118],[64.14702,-21.94076],[64.14668,-21.93752],[64.1472,-21.93669],[64.14647,-21.93289],[64.14631,-21.93295],[64.14257,-21.92778]],
    traza: [[64.14633,-21.94163],[64.14629,-21.94149],[64.14639,-21.94118],[64.14702,-21.94076],[64.14679,-21.93924],[64.14685,-21.93909],[64.14687,-21.93867],[64.14668,-21.93752],[64.1472,-21.93669],[64.14647,-21.93289],[64.14631,-21.93295],[64.14257,-21.92778]],
  },
  {
    id: "w-reikiavik-puerto-viejo-harpa-viajero-del-sol",
    name: "Por el puerto viejo y Harpa hasta el Viajero del Sol",
    wiki: "Harpa_(concert_hall)",
    km: 2.03,
    visit: 55,
    desc: "Entre el Museo Marítimo y la escultura Sólfar, el Viajero del Sol: el puerto viejo, el museo de arte Hafnarhús y la sala de conciertos Harpa, junto al mar.",
    tip: "Harpa es la sala de conciertos y centro de congresos de Reikiavik, y la casa de la Orquesta Sinfónica de Islandia.",
    desde: "Museo Marítimo",
    hasta: "Viajero del Sol",
    fuentes: ["Wikivoyage"],
    path: [[64.15326,-21.94948],[64.1522,-21.95108],[64.15065,-21.9442],[64.14919,-21.94147],[64.14955,-21.94081],[64.14901,-21.93779],[64.15048,-21.93475],[64.15001,-21.93268],[64.15027,-21.93169],[64.14991,-21.93151],[64.14948,-21.92759],[64.14745,-21.92245]],
    traza: [[64.15326,-21.94948],[64.15296,-21.95052],[64.15277,-21.95009],[64.15227,-21.95079],[64.15229,-21.95095],[64.1522,-21.95108],[64.15186,-21.94977],[64.15121,-21.94797],[64.15086,-21.94614],[64.15065,-21.9442],[64.15035,-21.94364],[64.15009,-21.94287],[64.14994,-21.94286],[64.14919,-21.94147],[64.14921,-21.94126],[64.14955,-21.94081],[64.1492,-21.93942],[64.14933,-21.93925],[64.14901,-21.93779],[64.14921,-21.93755],[64.14912,-21.93717],[64.14952,-21.93674],[64.14983,-21.93613],[64.14987,-21.93623],[64.15032,-21.93531],[64.15048,-21.93475],[64.15011,-21.93406],[64.15017,-21.93268],[64.15001,-21.93268],[64.15011,-21.93178],[64.15027,-21.93178],[64.15027,-21.93169],[64.14991,-21.93151],[64.14995,-21.93079],[64.14986,-21.92953],[64.14971,-21.92849],[64.14948,-21.92759],[64.14929,-21.92716],[64.14893,-21.92684],[64.14745,-21.92245]],
  },
];
