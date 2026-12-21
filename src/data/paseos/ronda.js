// Paseos a pie de Ronda. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/ronda.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/ronda.json.
export const PASEOS = [
  {
    id: "w-ronda-alameda-puente-nuevo-mondragon",
    name: "Ronda: de la Alameda al Puente Nuevo y el Palacio de Mondragón",
    wiki: "Puente_Nuevo",
    km: 0.95,
    visit: 25,
    desc: "De los jardines de la Alameda del Tajo a la plaza de toros y, por el Puente Nuevo, al barrio de La Ciudad: la iglesia de Santa María la Mayor y el Palacio de Mondragón, con su terraza sobre el Tajo.",
    tip: "Desde el Puente Nuevo hay buenas vistas de la sierra de Grazalema, hacia el oeste.",
    desde: "Alameda del Tajo",
    hasta: "Palacio de Mondragón",
    fuentes: ["Wikivoyage"],
    path: [[36.74342,-5.16779],[36.74361,-5.1674],[36.74347,-5.1673],[36.74356,-5.16706],[36.74095,-5.16605],[36.74049,-5.16571],[36.73836,-5.16504],[36.73788,-5.1654],[36.73783,-5.16567],[36.73759,-5.16557],[36.73791,-5.16617],[36.7378,-5.1668]],
    traza: [[36.74342,-5.16779],[36.74361,-5.1674],[36.74347,-5.1673],[36.74356,-5.16706],[36.74139,-5.1662],[36.74126,-5.16609],[36.74119,-5.16613],[36.74095,-5.16605],[36.74049,-5.16571],[36.73983,-5.16555],[36.73896,-5.16517],[36.73836,-5.16504],[36.73823,-5.16524],[36.73788,-5.1654],[36.73783,-5.16567],[36.73768,-5.16568],[36.73759,-5.16557],[36.73768,-5.16563],[36.73765,-5.16587],[36.73782,-5.16592],[36.7378,-5.16606],[36.73791,-5.16617],[36.73792,-5.16665],[36.7378,-5.1668]],
  },
  {
    id: "w-ronda-puente-romano-banos-arabes-almocabar",
    name: "Ronda: Puente Romano, Baños Árabes, Puente Viejo y Almocábar",
    wiki: "Puente_Viejo",
    km: 0.89,
    visit: 25,
    desc: "Une el Puente Romano y los Baños Árabes con el Puente Viejo, el palacio del Marqués de Salvatierra y el arco de Felipe V, y sigue por La Ciudad hasta la iglesia del Espíritu Santo y la puerta de Almocábar.",
    tip: "La puerta de Almocábar tiene escaleras que suben a la muralla y a las torres de vigilancia, con vistas de los alrededores.",
    desde: "Puente Romano",
    hasta: "Puerta de Almocábar",
    fuentes: ["Wikivoyage"],
    path: [[36.73941,-5.163],[36.73888,-5.16294],[36.73927,-5.16337],[36.73973,-5.16332],[36.73927,-5.16337],[36.73869,-5.16382],[36.73785,-5.16342],[36.73635,-5.16411],[36.73541,-5.16401],[36.73477,-5.16453],[36.73485,-5.16405],[36.73458,-5.16462]],
    traza: [[36.73941,-5.163],[36.73934,-5.16311],[36.73926,-5.16312],[36.73889,-5.16303],[36.73888,-5.16294],[36.73889,-5.16303],[36.73927,-5.16337],[36.73973,-5.16332],[36.73927,-5.16337],[36.73869,-5.16382],[36.7381,-5.16341],[36.73785,-5.16342],[36.73712,-5.16362],[36.73696,-5.16376],[36.73665,-5.16386],[36.73635,-5.16411],[36.73579,-5.16413],[36.73541,-5.16401],[36.73477,-5.16453],[36.73467,-5.16438],[36.73485,-5.16405],[36.73463,-5.16438],[36.73458,-5.16462]],
  },
];
