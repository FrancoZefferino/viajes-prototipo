// Paseos a pie de Inverness. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/inverness.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/inverness.json.
export const PASEOS = [
  {
    id: "w-inverness-castillo-old-high-catedral",
    name: "Del castillo de Inverness a la catedral por el centro",
    wiki: "Inverness_Castle",
    km: 1.47,
    visit: 40,
    desc: "Entre el castillo de Inverness y su catedral, por el casco antiguo: la casa consistorial, el mercado victoriano, la iglesia Old High, la más antigua de la ciudad, y el río Ness.",
    tip: "La catedral, de arenisca roja y granito, quedó sin las dos agujas gigantes que se proyectaban: el dinero se acabó antes de levantarlas.",
    desde: "Castillo de Inverness",
    hasta: "Catedral de Inverness",
    fuentes: ["Wikivoyage"],
    path: [[57.47617,-4.22463],[57.47749,-4.22534],[57.47776,-4.22445],[57.4781,-4.22469],[57.47867,-4.22528],[57.47838,-4.2263],[57.48025,-4.22838],[57.47992,-4.22799],[57.47873,-4.23059],[57.47614,-4.22795],[57.4751,-4.22798],[57.47488,-4.22934]],
    traza: [[57.47617,-4.22463],[57.47662,-4.22442],[57.47664,-4.22462],[57.47698,-4.22465],[57.47695,-4.22507],[57.47749,-4.22534],[57.47776,-4.22445],[57.4781,-4.22469],[57.47867,-4.22528],[57.47838,-4.2263],[57.48025,-4.22838],[57.47992,-4.22799],[57.47945,-4.22903],[57.47941,-4.22897],[57.47934,-4.22913],[57.47938,-4.22918],[57.47873,-4.23059],[57.47742,-4.22886],[57.4774,-4.22892],[57.47686,-4.22846],[57.47688,-4.22836],[57.47614,-4.22795],[57.47569,-4.22788],[57.4751,-4.22798],[57.47498,-4.22828],[57.47488,-4.22934]],
  },
  {
    id: "w-inverness-catedral-ness-bught",
    name: "Junto al río Ness: de la catedral a Bught Park",
    wiki: "Inverness_Cathedral",
    km: 1.33,
    visit: 35,
    desc: "Entre la catedral de Inverness y Bught Park, río arriba por la orilla del Ness: el teatro Eden Court y, más adelante, el parque desde donde se llega a las arboladas islas del Ness.",
    tip: "Siguiendo cualquiera de las dos orillas del río desde el centro se llega a las islas del Ness, cubiertas de árboles.",
    desde: "Catedral de Inverness",
    hasta: "Bught Park",
    fuentes: ["Wikivoyage"],
    path: [[57.47488,-4.22934],[57.47492,-4.22897],[57.47466,-4.22879],[57.47364,-4.22905],[57.4733,-4.23],[57.47268,-4.23024],[57.47263,-4.23062],[57.47276,-4.22933],[57.47072,-4.22987],[57.46681,-4.22963],[57.46627,-4.22991],[57.46499,-4.23151]],
    traza: [[57.47488,-4.22934],[57.47492,-4.22897],[57.47477,-4.22902],[57.47466,-4.22879],[57.47425,-4.22898],[57.47412,-4.2288],[57.47364,-4.22905],[57.47352,-4.22912],[57.4733,-4.23],[57.47281,-4.23028],[57.47268,-4.23024],[57.47263,-4.23062],[57.47274,-4.22975],[57.47284,-4.22952],[57.47276,-4.22933],[57.47176,-4.2297],[57.47072,-4.22987],[57.47029,-4.22987],[57.46874,-4.22952],[57.46873,-4.22966],[57.4681,-4.22953],[57.46681,-4.22963],[57.46627,-4.22991],[57.46554,-4.23097],[57.46499,-4.23151]],
  },
];
