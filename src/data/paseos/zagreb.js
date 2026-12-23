// Paseos a pie de Zagreb. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/zagreb.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/zagreb.json.
export const PASEOS = [
  {
    id: "w-zagreb-jelacic-dolac-ciudad-alta",
    name: "De la plaza Jelačić a la ciudad alta por Dolac",
    wiki: "Stone_Gate",
    km: 1.27,
    visit: 35,
    desc: "Entre la plaza Jelačić y el paseo Strossmayer: el mercado Dolac, la calle Tkalčićeva, la Puerta de Piedra, la iglesia de San Marcos y la torre Lotrščak.",
    tip: "La Puerta de Piedra es hoy un santuario de la Virgen: se pueden encender velas y, al pasar, conviene guardar silencio.",
    desde: "Plaza Ban Jelačić",
    hasta: "Paseo Strossmayer",
    fuentes: ["Wikivoyage"],
    path: [[45.81292,15.9771],[45.81448,15.97757],[45.81435,15.97792],[45.81477,15.97737],[45.81489,15.97639],[45.81732,15.9763],[45.81676,15.97646],[45.81652,15.97561],[45.81575,15.97528],[45.81596,15.97354],[45.81457,15.97331],[45.81448,15.97246]],
    traza: [[45.81292,15.9771],[45.81288,15.97734],[45.81293,15.97727],[45.81448,15.97757],[45.81435,15.97792],[45.81445,15.97767],[45.81457,15.97771],[45.81465,15.97737],[45.81477,15.97737],[45.81489,15.97639],[45.81529,15.97651],[45.81632,15.97653],[45.81732,15.9763],[45.81676,15.97646],[45.81673,15.97614],[45.81682,15.97602],[45.81663,15.97592],[45.81651,15.97573],[45.81652,15.97561],[45.8162,15.9756],[45.81612,15.97544],[45.81575,15.97528],[45.81596,15.97354],[45.81457,15.97331],[45.81461,15.97302],[45.81456,15.97303],[45.81448,15.97246]],
  },
  {
    id: "w-zagreb-catedral-zrinjevac-tomislav",
    name: "De la catedral a los parques de la ciudad baja",
    wiki: "Zagreb_Cathedral",
    km: 1.19,
    visit: 30,
    desc: "Entre la catedral y la plaza del rey Tomislav: la plaza Ban Jelačić y los parques en cadena de la ciudad baja, con Zrinjevac y la plaza Strossmayer.",
    tip: "La catedral, el monumento más conocido de Zagreb, fue dañada por el terremoto de 2020 y puede estar en obras.",
    desde: "Catedral de Zagreb",
    hasta: "Plaza Tomislav",
    fuentes: ["Wikivoyage"],
    path: [[45.81438,15.97856],[45.8139,15.97843],[45.81367,15.97744],[45.81288,15.97734],[45.81292,15.9771],[45.81266,15.97755],[45.81139,15.97735],[45.80924,15.97765],[45.80841,15.97801],[45.80538,15.97814],[45.80524,15.97873]],
    traza: [[45.81438,15.97856],[45.81438,15.9785],[45.81401,15.9785],[45.81397,15.97841],[45.8139,15.97843],[45.81365,15.97773],[45.81367,15.97744],[45.81293,15.97727],[45.81288,15.97734],[45.81292,15.9771],[45.81288,15.97734],[45.81266,15.97755],[45.81139,15.97735],[45.80924,15.97765],[45.80924,15.97776],[45.80841,15.97789],[45.80841,15.97801],[45.80538,15.97814],[45.80531,15.9782],[45.80533,15.97873],[45.80524,15.97873]],
  },
];
