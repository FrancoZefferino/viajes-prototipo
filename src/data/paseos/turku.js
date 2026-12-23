// Paseos a pie de Turku. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/turku.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/turku.json.
export const PASEOS = [
  {
    id: "w-turku-catedral-sibelius-aboa-luostarinmaki",
    name: "De la catedral a las casas de Luostarinmäki",
    wiki: "Turku_Cathedral",
    km: 1.15,
    visit: 30,
    desc: "Entre la catedral y Luostarinmäki: el museo Sibelius, el museo Aboa Vetus Ars Nova junto al río Aura y el barrio que se salvó del gran incendio, hoy museo de oficios.",
    tip: "La catedral puede estar cerrada por obras. En 1827 un incendio arrasó casi toda Turku; Luostarinmäki fue la única zona grande que se salvó.",
    desde: "Catedral de Turku",
    hasta: "Luostarinmäki",
    fuentes: ["Wikivoyage"],
    path: [[60.4529,22.27891],[60.45308,22.27804],[60.45346,22.27814],[60.45258,22.27707],[60.45165,22.27486],[60.44928,22.27264],[60.44835,22.27409],[60.44841,22.27637],[60.44826,22.27704],[60.44783,22.27803],[60.44731,22.27853],[60.44705,22.27846]],
    traza: [[60.4529,22.27891],[60.45308,22.27804],[60.45338,22.2782],[60.4534,22.27809],[60.45346,22.27814],[60.45332,22.27801],[60.45334,22.27789],[60.45258,22.27707],[60.45228,22.27607],[60.4521,22.27613],[60.45165,22.27486],[60.44928,22.27264],[60.44919,22.27273],[60.44895,22.27339],[60.44835,22.27409],[60.44841,22.27637],[60.44826,22.27704],[60.44808,22.27718],[60.448,22.2777],[60.44783,22.27803],[60.44757,22.27816],[60.44731,22.27853],[60.44718,22.2786],[60.44705,22.27846]],
  },
  {
    id: "w-turku-rio-aura-forum-marinum-castillo",
    name: "Del centro al castillo de Turku por el río Aura",
    wiki: "Turku_Castle",
    km: 2.74,
    visit: 70,
    desc: "Entre el centro y el castillo de Turku, por la orilla del río Aura: la ribera, el Forum Marinum, con sus museos marítimos, y el gran castillo.",
    tip: "El castillo de Turku es el más grande de Finlandia y empezó a construirse a fines del siglo XIII.",
    desde: "Río Aura, en el centro",
    hasta: "Castillo de Turku",
    fuentes: ["Wikivoyage"],
    path: [[60.44836,22.26772],[60.44823,22.26765],[60.44435,22.25348],[60.44162,22.24779],[60.44139,22.24691],[60.4417,22.24635],[60.43881,22.23991],[60.43762,22.23642],[60.43715,22.23471],[60.43725,22.23458],[60.43589,22.23042],[60.43573,22.22762]],
    traza: [[60.44836,22.26772],[60.44832,22.26755],[60.44823,22.26765],[60.44732,22.26415],[60.44734,22.26395],[60.44725,22.2639],[60.44562,22.25777],[60.44435,22.25348],[60.44367,22.25184],[60.44339,22.2513],[60.44334,22.25135],[60.44162,22.24779],[60.44141,22.24724],[60.44144,22.24701],[60.44139,22.24691],[60.4417,22.24635],[60.43881,22.23991],[60.43762,22.23642],[60.43769,22.23633],[60.43715,22.23471],[60.43725,22.23458],[60.43589,22.23042],[60.43584,22.22952],[60.43576,22.22952],[60.43573,22.22762]],
  },
];
