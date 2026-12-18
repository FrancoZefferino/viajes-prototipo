// Paseos a pie de Sevilla. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/sevilla.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/sevilla.json.
export const PASEOS = [
  {
    id: "w-sevilla-catedral-plaza-de-espana",
    name: "Sevilla monumental: de la Plaza Nueva a la Plaza de España",
    wiki: "Santa_Cruz,_Seville",
    km: 2.39,
    visit: 60,
    desc: "El centro monumental de punta a punta: la avenida de la Constitución lleva a la Catedral, la gótica más grande del mundo, y a la Giralda, el antiguo minarete que hoy es su campanario. A la plaza del Triunfo dan el Archivo de Indias y los Reales Alcázares; después, las callejuelas del barrio de Santa Cruz, la antigua judería, salen a los Jardines de Murillo, camino de la Plaza de España.",
    tip: "En la Plaza de España se pueden subir las escaleras para verla desde arriba; el semicírculo tiene mapas de cerámica de las regiones del país.",
    desde: "Plaza Nueva",
    hasta: "Plaza de España",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[37.38847,-5.99556],[37.38813,-5.99442],[37.38665,-5.99416],[37.38671,-5.99252],[37.38496,-5.9921],[37.38421,-5.99054],[37.38498,-5.98995],[37.38482,-5.98876],[37.38403,-5.9879],[37.37935,-5.99013],[37.37682,-5.98792],[37.37698,-5.98684]],
    traza: [[37.38847,-5.99556],[37.38839,-5.99555],[37.38843,-5.99491],[37.38813,-5.99442],[37.38806,-5.9945],[37.38785,-5.99432],[37.38665,-5.99416],[37.38678,-5.99272],[37.38671,-5.99252],[37.38639,-5.9925],[37.3863,-5.99236],[37.38528,-5.99216],[37.38532,-5.99203],[37.38511,-5.99181],[37.38496,-5.9921],[37.38511,-5.99181],[37.3845,-5.99125],[37.38466,-5.99088],[37.38421,-5.99054],[37.3843,-5.99039],[37.38468,-5.99057],[37.38498,-5.98995],[37.38503,-5.98979],[37.38495,-5.98984],[37.38448,-5.98953],[37.38482,-5.98876],[37.38403,-5.9879],[37.38148,-5.98935],[37.38146,-5.98928],[37.38129,-5.9893],[37.38119,-5.98907],[37.38087,-5.9892],[37.38086,-5.98912],[37.37979,-5.98959],[37.37956,-5.98978],[37.37954,-5.99004],[37.37935,-5.99013],[37.37893,-5.98986],[37.37884,-5.9895],[37.37889,-5.98913],[37.37682,-5.98792],[37.37689,-5.98774],[37.37678,-5.98767],[37.37694,-5.98728],[37.37684,-5.98721],[37.37698,-5.98684]],
  },
  {
    id: "w-sevilla-arenal-triana",
    name: "El Arenal y Triana: del Archivo de Indias a la calle Betis",
    wiki: "Triana,_Seville",
    km: 2.43,
    visit: 65,
    desc: "Las dos orillas del Guadalquivir: por el Postigo del Aceite se entra al Arenal, el barrio de las Atarazanas, los antiguos astilleros, el Hospital de la Caridad y la Torre de la Plata. Desde la Torre del Oro, el paseo junto al río pasa frente a la plaza de toros de la Maestranza; el puente de Isabel II cruza a Triana, junto al Castillo de San Jorge, y la calle Betis vuelve por la otra orilla.",
    tip: "Desde la orilla de Triana se ven juntas la Torre del Oro, la Giralda y la plaza de toros. La calle Betis está llena de bares y restaurantes para sentarse junto al río.",
    desde: "Archivo de Indias (av. Constitución)",
    hasta: "Calle Betis (Puente de San Telmo)",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[37.38519,-5.99396],[37.38521,-5.99511],[37.38479,-5.99624],[37.38307,-5.99542],[37.38209,-5.99592],[37.38697,-6.00131],[37.3869,-6.0018],[37.38523,-6.00328],[37.38538,-6.00253],[37.38367,-6.00007],[37.38089,-5.99764],[37.38027,-5.9977]],
    traza: [[37.38519,-5.99396],[37.38506,-5.9946],[37.3852,-5.99467],[37.38523,-5.99476],[37.38521,-5.99511],[37.38488,-5.99611],[37.38479,-5.99624],[37.38335,-5.9955],[37.38329,-5.99553],[37.38307,-5.99542],[37.38288,-5.9955],[37.38269,-5.99581],[37.38247,-5.99555],[37.38228,-5.99556],[37.38209,-5.99592],[37.38277,-5.99648],[37.38336,-5.9971],[37.38679,-6.00093],[37.38672,-6.00105],[37.38697,-6.00131],[37.38688,-6.00141],[37.38699,-6.00164],[37.3869,-6.0018],[37.38523,-6.00328],[37.38511,-6.00324],[37.38513,-6.00307],[37.38508,-6.00303],[37.3854,-6.00277],[37.38538,-6.00253],[37.38428,-6.00085],[37.38367,-6.00007],[37.38331,-5.9997],[37.38089,-5.99764],[37.38073,-5.99761],[37.38027,-5.9977]],
  },
  {
    id: "w-sevilla-sierpes-macarena",
    name: "Sierpes y la Macarena: de la Plaza de San Francisco a la Basílica",
    wiki: "Macarena_Gate",
    km: 2.21,
    visit: 60,
    desc: "La Sevilla de todos los días: desde la plaza de San Francisco, la peatonal Sierpes, una de las grandes calles comerciales, lleva a la plaza del Salvador y sus bares de tapas; la calle Cuna pasa por el Palacio de Lebrija hasta las Setas de la Encarnación. Después, el Palacio de las Dueñas y la calle San Luis, con su iglesia barroca, llegan al Arco y a la Basílica de la Macarena.",
    tip: "Desde lo alto de las Setas se tienen de las mejores vistas de la ciudad. Junto al Arco de la Macarena queda el tramo mejor conservado de la antigua muralla.",
    desde: "Plaza de San Francisco",
    hasta: "Basílica de la Macarena",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[37.38854,-5.99395],[37.39007,-5.99432],[37.39021,-5.99324],[37.39282,-5.99365],[37.39284,-5.99206],[37.39338,-5.99154],[37.39459,-5.99157],[37.39447,-5.99035],[37.39487,-5.99027],[37.39483,-5.98798],[37.39788,-5.9879],[37.40263,-5.98928]],
    traza: [[37.38854,-5.99395],[37.38911,-5.99411],[37.38911,-5.99417],[37.39007,-5.99432],[37.39021,-5.99324],[37.39139,-5.99349],[37.39282,-5.99365],[37.39279,-5.99226],[37.39286,-5.99226],[37.39284,-5.99206],[37.3931,-5.99203],[37.39308,-5.99185],[37.3931,-5.9919],[37.39326,-5.99176],[37.39338,-5.99154],[37.39432,-5.99167],[37.39438,-5.99158],[37.39459,-5.99157],[37.39447,-5.99035],[37.39487,-5.99027],[37.39474,-5.98944],[37.3946,-5.98895],[37.39487,-5.98849],[37.39483,-5.98798],[37.39508,-5.98793],[37.39554,-5.98797],[37.39623,-5.98782],[37.39689,-5.98779],[37.39788,-5.9879],[37.40167,-5.9889],[37.4023,-5.98914],[37.40266,-5.98914],[37.40263,-5.98928]],
  },
];
