// Paseos a pie de Canterbury. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/canterbury.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/canterbury.json.
export const PASEOS = [
  {
    id: "w-canterbury-westgate-catedral-san-martin",
    name: "De las torres de Westgate a la iglesia de San Martín",
    wiki: "Canterbury_Cathedral",
    km: 1.59,
    visit: 40,
    desc: "Entre las torres de Westgate y la iglesia de San Martín: High Street, la entrada de la catedral de Canterbury y las ruinas de la abadía de San Agustín, patrimonio mundial.",
    tip: "En la catedral, famosa por el asesinato de Thomas Becket en 1170, están enterrados el rey Enrique IV y el Príncipe Negro.",
    desde: "Torres de Westgate",
    hasta: "Iglesia de San Martín",
    fuentes: ["Wikivoyage"],
    path: [[51.28126,1.07605],[51.27919,1.07971],[51.27965,1.08028],[51.2792,1.08106],[51.27834,1.08357],[51.27793,1.08606],[51.27866,1.08661],[51.27769,1.08634],[51.27741,1.08904],[51.27759,1.09058],[51.27745,1.09267],[51.27797,1.09302]],
    traza: [[51.28126,1.07605],[51.28125,1.07627],[51.28098,1.0768],[51.27919,1.07971],[51.27965,1.08028],[51.27952,1.08071],[51.27953,1.08086],[51.2792,1.08106],[51.27899,1.08183],[51.27834,1.08357],[51.2781,1.08465],[51.27793,1.08606],[51.27802,1.0863],[51.27866,1.08661],[51.27791,1.08626],[51.27769,1.08634],[51.27741,1.08904],[51.27759,1.09058],[51.27745,1.09267],[51.27787,1.09304],[51.27797,1.09302]],
  },
  {
    id: "w-canterbury-castillo-dane-john-westgate",
    name: "Del castillo a Westgate por los jardines y las murallas",
    wiki: "Westgate,_Canterbury",
    km: 1.41,
    visit: 35,
    desc: "Entre el castillo de Canterbury y las torres de Westgate: los jardines de Dane John junto a las murallas, el museo romano y el Beaney, sobre High Street.",
    tip: "El Beaney es un espléndido edificio victoriano con arte decorativo y pinturas; desde la azotea de las torres de Westgate se ve toda la calle principal.",
    desde: "Castillo de Canterbury",
    hasta: "Torres de Westgate",
    fuentes: ["Wikivoyage"],
    path: [[51.27573,1.07526],[51.27506,1.07597],[51.2747,1.07767],[51.27564,1.08034],[51.27582,1.08056],[51.27672,1.07948],[51.27737,1.08056],[51.27758,1.08042],[51.27822,1.08137],[51.27871,1.08148],[51.27846,1.08114],[51.28126,1.07605]],
    traza: [[51.27573,1.07526],[51.27562,1.07513],[51.27538,1.07533],[51.27506,1.07597],[51.2747,1.07767],[51.27476,1.07804],[51.27564,1.08034],[51.27582,1.08056],[51.27605,1.08014],[51.27611,1.08019],[51.27654,1.07956],[51.27672,1.07948],[51.27737,1.08056],[51.27758,1.08042],[51.27822,1.08137],[51.27846,1.08114],[51.27871,1.08148],[51.27846,1.08114],[51.27922,1.07976],[51.27919,1.07971],[51.28117,1.07646],[51.28126,1.07605]],
  },
];
