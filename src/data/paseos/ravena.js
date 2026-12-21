// Paseos a pie de Rávena. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/ravena.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/ravena.json.
export const PASEOS = [
  {
    id: "w-ravena-san-vital-dante",
    name: "De San Vital a la tumba de Dante, entre mosaicos",
    wiki: "Basilica_of_San_Vitale",
    km: 1.43,
    visit: 35,
    desc: "Un paseo por la Rávena bizantina: de la basílica de San Vital y el Mausoleo de Gala Placidia a la Domus dei Tappeti di Pietra, el Baptisterio Neoniano y la capilla arzobispal, hasta la tumba de Dante junto a la basílica de San Francesco.",
    tip: "Los monumentos de San Vital, Gala Placidia, el baptisterio y la capilla arzobispal son pequeños y están muy cerca unos de otros: conviene mirarlos con calma, uno por uno.",
    desde: "Basílica de San Vital",
    hasta: "Tumba de Dante",
    fuentes: ["Wikivoyage"],
    path: [[44.42057,12.19655],[44.42105,12.19709],[44.4192,12.19605],[44.4195,12.19497],[44.41841,12.19388],[44.41639,12.19763],[44.41576,12.19703],[44.41531,12.19771],[44.41536,12.1993],[44.41559,12.2001],[44.41602,12.19992],[44.41622,12.2009]],
    traza: [[44.42057,12.19655],[44.42069,12.19646],[44.42092,12.19677],[44.42105,12.19709],[44.42105,12.19703],[44.42045,12.19667],[44.42012,12.19633],[44.4192,12.19605],[44.4195,12.19497],[44.41841,12.19388],[44.41639,12.19763],[44.41576,12.19703],[44.41563,12.19707],[44.41566,12.19722],[44.41557,12.19724],[44.41531,12.19771],[44.4154,12.19808],[44.41537,12.1984],[44.41531,12.19849],[44.41553,12.19906],[44.41536,12.1993],[44.41549,12.19946],[44.41559,12.2001],[44.41602,12.19992],[44.41622,12.2009]],
  },
  {
    id: "w-ravena-apolinar-teodorico",
    name: "Los mosaicos arrianos y San Apolinar Nuovo",
    wiki: "Basilica_of_Sant'Apollinare_Nuovo",
    km: 0.96,
    visit: 25,
    desc: "El lado este del centro de Rávena, donde reinó Teodorico: del Baptisterio Arriano y la iglesia del Espíritu Santo a San Juan Evangelista, la basílica de San Apolinar Nuovo, las ruinas del Palacio de Teodorico y la barroca Santa María in Porto.",
    tip: "La basílica de San Apolinar Nuovo es la parada más importante de este lado de la ciudad: sus mosaicos justifican quedarse un buen rato.",
    desde: "Baptisterio Arriano",
    hasta: "Santa María in Porto",
    fuentes: ["Wikivoyage"],
    path: [[44.41874,12.20235],[44.41873,12.2027],[44.41909,12.20268],[44.4191,12.20322],[44.41809,12.20371],[44.41832,12.20534],[44.41829,12.20501],[44.4178,12.20512],[44.41763,12.20381],[44.41434,12.20541]],
    traza: [[44.41874,12.20235],[44.41873,12.2027],[44.41909,12.20268],[44.4191,12.20322],[44.41848,12.20342],[44.41833,12.20355],[44.41839,12.20357],[44.41833,12.20355],[44.41834,12.20362],[44.41809,12.20371],[44.41832,12.20534],[44.41829,12.20501],[44.4178,12.20512],[44.41763,12.20381],[44.41604,12.2046],[44.41595,12.20456],[44.41434,12.20541]],
  },
];
