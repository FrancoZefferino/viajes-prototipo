// Paseos a pie de Poznań. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/poznan.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/poznan.json.
export const PASEOS = [
  {
    id: "w-poznan-castillo-imperial-mercado-fara",
    name: "Del Castillo Imperial a la iglesia Fara",
    wiki: "Old_Market_Square,_Poznań",
    km: 1.48,
    visit: 40,
    desc: "Entre el Castillo Imperial y la iglesia Fara, dedicada a San Estanislao: la calle Święty Marcin y la plaza del Mercado Viejo, con su ayuntamiento renacentista.",
    tip: "En lo alto del ayuntamiento hay unas cabritas mecánicas que salen una vez por día a chocar las cabezas, doce veces seguidas.",
    desde: "Castillo Imperial",
    hasta: "Iglesia Fara",
    fuentes: ["Wikivoyage"],
    path: [[52.4074,16.91847],[52.40722,16.92121],[52.40608,16.92752],[52.40703,16.92866],[52.40698,16.92889],[52.40785,16.92944],[52.40768,16.93234],[52.40833,16.93283],[52.40786,16.93263],[52.40773,16.93408],[52.40751,16.93441],[52.40652,16.9341]],
    traza: [[52.4074,16.91847],[52.40729,16.91972],[52.40736,16.91973],[52.40718,16.92094],[52.40724,16.92102],[52.40722,16.92121],[52.4065,16.92526],[52.40641,16.9253],[52.40608,16.92752],[52.40621,16.92781],[52.40668,16.92826],[52.40677,16.92852],[52.40703,16.92866],[52.40698,16.92889],[52.40785,16.92944],[52.40776,16.93167],[52.40768,16.93234],[52.40786,16.93263],[52.40833,16.93283],[52.40786,16.93263],[52.40773,16.93408],[52.40751,16.93441],[52.40652,16.9341]],
  },
  {
    id: "w-poznan-mercado-viejo-ostrow-tumski",
    name: "Del Mercado Viejo a la catedral",
    wiki: "Ostrów_Tumski,_Poznań",
    km: 1.31,
    visit: 35,
    desc: "Entre la plaza del Mercado Viejo y la catedral, del otro lado del río Warta: Wielka, Chwaliszewo y la isla de Ostrów Tumski, donde nació la ciudad.",
    tip: "Poznań nació como un poblado fortificado en la isla de Ostrów Tumski, donde se levantó la primera catedral de Polonia.",
    desde: "Plaza del Mercado Viejo",
    hasta: "Catedral de Poznań",
    fuentes: ["Wikivoyage"],
    path: [[52.40833,16.93283],[52.40854,16.93287],[52.40841,16.93425],[52.40878,16.93481],[52.40843,16.93892],[52.4086,16.94152],[52.40974,16.94407],[52.40977,16.94641],[52.41026,16.94636],[52.41092,16.9474],[52.41148,16.94724],[52.41159,16.94767]],
    traza: [[52.40833,16.93283],[52.40854,16.93287],[52.40846,16.93357],[52.40851,16.93364],[52.40841,16.93425],[52.40861,16.93436],[52.40878,16.93481],[52.4087,16.93542],[52.40864,16.93549],[52.40843,16.93892],[52.40843,16.93899],[52.40856,16.93901],[52.40847,16.94022],[52.4086,16.94152],[52.40919,16.94275],[52.40912,16.9428],[52.40936,16.94334],[52.40936,16.94352],[52.4096,16.94378],[52.40974,16.94407],[52.40987,16.94596],[52.40986,16.94618],[52.40977,16.94641],[52.41026,16.94636],[52.41042,16.94653],[52.41046,16.94669],[52.41051,16.94666],[52.41068,16.94715],[52.41092,16.9474],[52.41114,16.9474],[52.41148,16.94724],[52.41159,16.94767]],
  },
];
