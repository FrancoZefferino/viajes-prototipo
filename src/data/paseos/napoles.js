// Paseos a pie de Nápoles. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/napoles.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/napoles.json.
export const PASEOS = [
  {
    id: "w-napoles-spaccanapoli",
    name: "Spaccanapoli: de la Piazza del Gesù Nuovo a San Lorenzo Maggiore",
    wiki: "Gesù_Nuovo",
    km: 0.96,
    visit: 30,
    desc: "Por Spaccanapoli, la calle del casco antiguo llena de vendedores y tiendas curiosas: sale de la plaza del Gesù Nuovo, sigue por la Via Benedetto Croce cerca de Santa Chiara y de la plaza de Santo Domingo Mayor, continúa por la Via San Biagio dei Librai y sube por la Via San Gregorio Armeno hasta San Lorenzo Maggiore.",
    tip: "La Cappella Sansevero, junto a la plaza de Santo Domingo Mayor, es chica y suele haber cola: conviene tenerla en cuenta al pasar.",
    desde: "Piazza del Gesù Nuovo",
    hasta: "San Lorenzo Maggiore",
    fuentes: ["Wikivoyage"],
    path: [[40.84697,14.2519],[40.84727,14.25195],[40.8484,14.25531],[40.84865,14.25498],[40.8484,14.25531],[40.84938,14.25822],[40.85099,14.2573],[40.85127,14.25814]],
    traza: [[40.84697,14.2519],[40.84706,14.25201],[40.84727,14.25195],[40.8484,14.25531],[40.84865,14.25498],[40.8484,14.25531],[40.84938,14.25822],[40.85099,14.2573],[40.85127,14.25814]],
  },
  {
    id: "w-napoles-tribunali-duomo",
    name: "De la Piazza Dante a la catedral por la Via dei Tribunali",
    wiki: "Naples_Cathedral",
    km: 1.04,
    visit: 30,
    desc: "Por el trazado más antiguo del centro histórico: sale de la Piazza Dante, cruza la Port’Alba y la Piazza Bellini y sigue por la Via dei Tribunali, junto a San Paolo Maggiore y los Girolamini, hasta la Via Duomo y la catedral.",
    tip: "La Via Port’Alba, a la salida de la Piazza Dante, es la calle de las librerías: buen lugar para mirar vidrieras antes de meterse en la Via dei Tribunali.",
    desde: "Piazza Dante",
    hasta: "Catedral de Nápoles",
    fuentes: ["Wikivoyage"],
    path: [[40.84903,14.24996],[40.84948,14.25],[40.84941,14.252],[40.8496,14.25204],[40.84941,14.252],[40.8498,14.25313],[40.84974,14.25351],[40.85169,14.25936],[40.85242,14.25894]],
    traza: [[40.84903,14.24996],[40.84948,14.25],[40.84939,14.25109],[40.84941,14.252],[40.84946,14.25206],[40.8496,14.25204],[40.84946,14.25206],[40.84941,14.252],[40.8498,14.25313],[40.84974,14.25351],[40.85006,14.25435],[40.85001,14.25436],[40.85012,14.25473],[40.85169,14.25936],[40.85242,14.25894]],
  },
  {
    id: "w-napoles-toledo-castel-ovo",
    name: "De la Via Toledo al Castel dell’Ovo por la Piazza del Plebiscito",
    wiki: "Castel_dell'Ovo",
    km: 2.7,
    visit: 75,
    desc: "De la ciudad antigua al mar por la gran calle comercial: sale de la Piazza Dante, baja por la Via Toledo hasta la Galleria Umberto I, pasa por el Teatro San Carlo y la Piazza del Plebiscito y baja por la Via Cesario Console hasta el Castel dell’Ovo, sobre el mar.",
    tip: "La Via Cesario Console es un balcón sobre el puerto y el golfo: desde ahí se ven el Palacio Real, el Vesubio y la península de Sorrento.",
    desde: "Piazza Dante",
    hasta: "Castel dell’Ovo",
    fuentes: ["Wikivoyage"],
    path: [[40.84903,14.24996],[40.84815,14.24951],[40.83849,14.24838],[40.83845,14.24949],[40.8371,14.24963],[40.83608,14.24922],[40.83415,14.25092],[40.83229,14.24896],[40.82986,14.2487],[40.82989,14.24791],[40.82878,14.24763],[40.82834,14.24806]],
    traza: [[40.84903,14.24996],[40.84868,14.2499],[40.84814,14.2496],[40.84815,14.24951],[40.84281,14.24891],[40.83925,14.24839],[40.83849,14.24838],[40.83845,14.24949],[40.83791,14.24947],[40.83776,14.24957],[40.83761,14.24923],[40.83753,14.2492],[40.8376,14.24923],[40.8371,14.24963],[40.83696,14.24938],[40.83675,14.24956],[40.8366,14.2492],[40.83622,14.24949],[40.83608,14.24922],[40.83535,14.24976],[40.83415,14.25092],[40.83404,14.25077],[40.834,14.25082],[40.8329,14.24944],[40.83259,14.24912],[40.83229,14.24896],[40.83162,14.24882],[40.83043,14.24881],[40.83043,14.24872],[40.83035,14.24868],[40.82986,14.2487],[40.82989,14.24791],[40.82878,14.24763],[40.82864,14.24791],[40.82834,14.24806]],
  },
];
