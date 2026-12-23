// Paseos a pie de Maribor. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/maribor.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/maribor.json.
export const PASEOS = [
  {
    id: "w-maribor-castillo-catedral-plaza-lent",
    name: "Del castillo de Maribor a la vid más antigua del mundo",
    wiki: "Maribor_Castle",
    km: 0.97,
    visit: 25,
    desc: "Entre el castillo y el barrio de Lent, junto al río Drava: la plaza Slomšek con la catedral, la plaza principal con la columna de la peste y la vieja vid.",
    tip: "La vid que trepa por la fachada de la casa de Lent tiene unos 450 años: el libro Guinness la certificó como la más antigua del mundo.",
    desde: "Castillo de Maribor",
    hasta: "La vid de Lent",
    fuentes: ["Wikivoyage"],
    path: [[46.56079,15.64847],[46.56035,15.64826],[46.56034,15.64611],[46.55955,15.64605],[46.55947,15.64461],[46.55924,15.64555],[46.55782,15.64511],[46.55775,15.64553],[46.55748,15.64548],[46.55751,15.64502],[46.55653,15.64478],[46.55658,15.6437]],
    traza: [[46.56079,15.64847],[46.5608,15.64837],[46.56035,15.64826],[46.56034,15.64611],[46.55955,15.64605],[46.55955,15.64517],[46.55954,15.64501],[46.55945,15.645],[46.55947,15.64461],[46.55942,15.64522],[46.55924,15.64555],[46.559,15.64548],[46.55888,15.64523],[46.55782,15.64511],[46.55777,15.64513],[46.55775,15.64553],[46.55748,15.64548],[46.55751,15.64502],[46.55709,15.64486],[46.55653,15.64478],[46.55658,15.6437]],
  },
];
