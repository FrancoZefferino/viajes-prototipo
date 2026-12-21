// Paseos a pie de La Haya. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/lahaya.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/lahaya.json.
export const PASEOS = [
  {
    id: "w-lahaya-plein-noordeinde-zeestraat",
    name: "La Haya: del Plein al Vredespaleis por Noordeinde y Zeestraat",
    wiki: "Binnenhof",
    km: 2.01,
    visit: 50,
    desc: "Entre el Plein, donde está el Mauritshuis, un palacio del siglo XVII con una pinacoteca, y el Vredespaleis, sede de la Corte Internacional de Justicia, el paseo pasa por el Binnenhof, un castillo del siglo XIII, la Gevangenpoort, una puerta medieval convertida en prisión, el Paleis Noordeinde y el Panorama Mesdag, una pintura cilíndrica del siglo XIX.",
    tip: "Desde la calle Noordeinde se ve la fachada del siglo XVII del Paleis Noordeinde, y la calle reúne además muchas galerías de arte.",
    desde: "Plein",
    hasta: "Vredespaleis",
    fuentes: ["Wikivoyage"],
    path: [[52.08023,4.31519],[52.07931,4.31581],[52.07841,4.31381],[52.07849,4.31211],[52.07925,4.31063],[52.07976,4.31018],[52.07952,4.30861],[52.08153,4.30667],[52.08678,4.30085],[52.08709,4.29945],[52.08707,4.29792],[52.08748,4.29667]],
    traza: [[52.08023,4.31519],[52.07973,4.31565],[52.07966,4.31548],[52.07931,4.31581],[52.07926,4.31566],[52.07921,4.31569],[52.07841,4.31381],[52.07855,4.31233],[52.07847,4.31224],[52.07849,4.31211],[52.07898,4.31139],[52.07901,4.31113],[52.07927,4.31069],[52.07925,4.31063],[52.07976,4.31018],[52.07971,4.31005],[52.07965,4.30894],[52.07952,4.30861],[52.08153,4.30667],[52.08678,4.30085],[52.08698,4.30022],[52.08709,4.29945],[52.08715,4.29878],[52.0871,4.29856],[52.08712,4.29812],[52.08716,4.29805],[52.08707,4.29792],[52.0873,4.29709],[52.08748,4.29667]],
  },
  {
    id: "w-lahaya-scheveningen-boulevard",
    name: "La Haya: del Pierplein al faro de Scheveningen por el Strandweg",
    wiki: "Kurhaus_of_Scheveningen",
    km: 1.69,
    visit: 45,
    desc: "Entre el Pierplein y la Vuurtoren van Scheveningen, el paseo pasa por el hotel Kurhaus, el Middenboulevard, la escultura De kikkerprins, el museo Beelden aan Zee, la estatua de la mujer del pescador de Scheveningen y el obelisco Gedenknaald.",
    tip: "En los días de calor mucha gente va en coche a la playa de Scheveningen y se forman grandes atascos: conviene ir en transporte público.",
    desde: "Pierplein",
    hasta: "Vuurtoren van Scheveningen",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[52.11527,4.28347],[52.11073,4.27642],[52.10839,4.27362],[52.10773,4.27182],[52.10692,4.27049],[52.10661,4.27009],[52.10649,4.27032],[52.10597,4.27013],[52.10512,4.2689],[52.10437,4.26816],[52.10423,4.26839]],
    traza: [[52.11527,4.28347],[52.11501,4.2831],[52.11483,4.28262],[52.11428,4.28179],[52.11408,4.28168],[52.11382,4.28133],[52.11317,4.28012],[52.11308,4.28027],[52.11287,4.27981],[52.1121,4.2787],[52.11215,4.27861],[52.11187,4.27811],[52.11073,4.27642],[52.10939,4.27469],[52.10872,4.27406],[52.10839,4.27362],[52.10816,4.27314],[52.10773,4.27182],[52.10692,4.27049],[52.10661,4.27009],[52.10649,4.27032],[52.10638,4.27018],[52.10597,4.27013],[52.10541,4.26924],[52.10512,4.2689],[52.10478,4.26873],[52.10437,4.26816],[52.10423,4.26839]],
  },
];
