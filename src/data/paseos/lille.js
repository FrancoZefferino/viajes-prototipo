// Paseos a pie de Lille. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/lille.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/lille.json.
export const PASEOS = [
  {
    id: "w-lille-campanario-grand-place-hospice-comtesse",
    name: "Lille: del campanario a la Grand Place y al Hospice Comtesse",
    wiki: "Place_du_Général-de-Gaulle_(Lille)",
    km: 1.58,
    visit: 40,
    desc: "El paseo sale del campanario del ayuntamiento de Lille, llega a la Grand Place, o Place du Général-de-Gaulle, la plaza principal, junto a la Vieille Bourse, y termina en el Hospice Comtesse, a pasos de la catedral de Notre-Dame de la Treille.",
    tip: "La Grand Place está rodeada de restaurantes, bares y centros comerciales.",
    desde: "Campanario de Lille",
    hasta: "Hospice Comtesse",
    fuentes: ["Wikivoyage"],
    path: [[50.63059,3.07004],[50.63081,3.06994],[50.63067,3.06949],[50.63191,3.06884],[50.63212,3.06825],[50.63447,3.06774],[50.63461,3.06649],[50.63593,3.06523],[50.63661,3.06393],[50.63846,3.06273],[50.63951,3.06148],[50.6411,3.06316]],
    traza: [[50.63059,3.07004],[50.63081,3.06994],[50.63067,3.06949],[50.63191,3.06884],[50.63187,3.06862],[50.63193,3.06849],[50.63213,3.06836],[50.63212,3.06825],[50.63263,3.06811],[50.63368,3.068],[50.63447,3.06774],[50.63444,3.06767],[50.63464,3.06754],[50.63455,3.06715],[50.63461,3.06649],[50.63549,3.06574],[50.63593,3.06523],[50.63616,3.06481],[50.63619,3.06449],[50.63661,3.06393],[50.6367,3.06409],[50.63675,3.06392],[50.63729,3.06325],[50.63743,3.06329],[50.63829,3.06276],[50.63846,3.06273],[50.63875,3.06221],[50.63897,3.06207],[50.63951,3.06148],[50.63978,3.06167],[50.63986,3.06184],[50.63999,3.0617],[50.64012,3.06177],[50.64054,3.06253],[50.64066,3.06293],[50.64089,3.06311],[50.64102,3.0629],[50.64115,3.06303],[50.6411,3.06316]],
  },
  {
    id: "w-lille-hospice-comtesse-monnaie-de-gaulle",
    name: "Lille: del Hospice Comtesse a Saint-André, por la casa de De Gaulle",
    wiki: "Birthplace_of_Charles_de_Gaulle",
    km: 1.18,
    visit: 30,
    desc: "El paseo sale del Hospice Comtesse, en el Vieux-Lille, el barrio histórico, sigue hasta la casa natal de Charles de Gaulle y termina en la iglesia de Saint-André.",
    tip: "La casa natal de Charles de Gaulle hoy es un museo.",
    desde: "Hospice Comtesse",
    hasta: "Église Saint-André",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[50.6411,3.06316],[50.64111,3.06267],[50.6432,3.05954],[50.64346,3.06023],[50.6443,3.05945],[50.64448,3.05995],[50.64621,3.05927],[50.6446,3.054]],
    traza: [[50.6411,3.06316],[50.64115,3.06303],[50.64102,3.0629],[50.64111,3.06267],[50.6432,3.05954],[50.64346,3.06023],[50.6443,3.05945],[50.64448,3.05995],[50.64621,3.05927],[50.6446,3.054]],
  },
];
