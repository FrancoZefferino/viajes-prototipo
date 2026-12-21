// Paseos a pie de San Sebastián. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/sansebastian.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/sansebastian.json.
export const PASEOS = [
  {
    id: "w-sansebastian-kursaal-parte-vieja-san-telmo",
    name: "De la Zurriola a la Parte Vieja: Boulevard, San Vicente y San Telmo",
    wiki: "San_Telmo_Museoa",
    km: 0.96,
    visit: 25,
    desc: "Del puente del Kursaal, sobre el río Urumea, al Boulevard y a la Parte Vieja: la Plaza de la Constitución, la iglesia de San Vicente, el Museo San Telmo, en un antiguo convento, y la basílica de Santa María del Coro.",
    tip: "La Parte Vieja es zona de bares de pintxos: conviene dejar tiempo para parar a comer algo en el camino.",
    desde: "Puente del Kursaal",
    hasta: "Basílica de Santa María del Coro",
    fuentes: ["Wikivoyage"],
    path: [[43.32352,-1.98002],[43.32249,-1.98396],[43.32362,-1.98423],[43.32349,-1.98483],[43.32373,-1.98494],[43.32392,-1.98431],[43.32453,-1.9846],[43.3247,-1.98424],[43.32464,-1.98438],[43.32486,-1.98456],[43.3242,-1.98617],[43.32418,-1.98661]],
    traza: [[43.32352,-1.98002],[43.32328,-1.98062],[43.32335,-1.98067],[43.32249,-1.98396],[43.32362,-1.98423],[43.32349,-1.98483],[43.32373,-1.98494],[43.32392,-1.98431],[43.32419,-1.98438],[43.32453,-1.9846],[43.3247,-1.98424],[43.32464,-1.98438],[43.32486,-1.98456],[43.32436,-1.98577],[43.32438,-1.98587],[43.3243,-1.98611],[43.32424,-1.98607],[43.3242,-1.98617],[43.32415,-1.98634],[43.32423,-1.98639],[43.32418,-1.98661]],
  },
  {
    id: "w-sansebastian-concha-ondarreta-miramar",
    name: "La bahía de La Concha: de Alderdi Eder al Palacio de Miramar",
    wiki: "Beach_of_La_Concha",
    km: 1.58,
    visit: 40,
    desc: "De los jardines de Alderdi Eder a la playa de La Concha y su paseo, que sigue la bahía hasta el Palacio de Miramar, al lado de la playa de Ondarreta.",
    tip: "El paseo de la bahía es para ir despacio y mirar; si hay oleaje, el Paseo Nuevo, al otro lado del Monte Urgull, también vale la pena.",
    desde: "Jardines de Alderdi Eder",
    hasta: "Palacio de Miramar",
    fuentes: ["Wikivoyage"],
    path: [[43.32066,-1.98445],[43.32008,-1.98404],[43.3197,-1.98496],[43.3188,-1.98503],[43.31779,-1.98579],[43.31522,-1.98919],[43.31483,-1.99108],[43.31462,-1.99103],[43.31435,-1.99224],[43.31429,-1.99378],[43.31429,-1.99598],[43.31496,-1.9984]],
    traza: [[43.32066,-1.98445],[43.32008,-1.98404],[43.3197,-1.98496],[43.31922,-1.98488],[43.3188,-1.98503],[43.31779,-1.98579],[43.31673,-1.98695],[43.31569,-1.98842],[43.31562,-1.98844],[43.31522,-1.98919],[43.31483,-1.99108],[43.31462,-1.99103],[43.31435,-1.99224],[43.31429,-1.99378],[43.31429,-1.99598],[43.31453,-1.99732],[43.31496,-1.9984]],
  },
];
