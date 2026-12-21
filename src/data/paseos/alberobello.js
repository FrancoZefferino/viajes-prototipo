// Paseos a pie de Alberobello. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/alberobello.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/alberobello.json.
export const PASEOS = [
  {
    id: "w-alberobello-trulli-basilica",
    name: "Entre los trulli: del Trullo Sovrano al barrio de los Monti",
    wiki: "Trullo",
    km: 0.9,
    visit: 25,
    desc: "Un paseo corto por la capital de los trulli: del Trullo Sovrano a la basílica de los santos Cosme y Damián, y de ahí al conjunto de trulli, patrimonio de la humanidad, hasta la iglesia de Sant'Antonio.",
    tip: "Muchos trulli siguen habitados y sus vecinos suelen ser muy amables con los visitantes: conviene caminar con respeto.",
    desde: "Trullo Sovrano",
    hasta: "Iglesia de Sant'Antonio",
    fuentes: ["Wikivoyage"],
    path: [[40.78729,17.23537],[40.78693,17.23542],[40.78681,17.23596],[40.78639,17.23592],[40.78589,17.2363],[40.78572,17.23667],[40.7848,17.23706],[40.78306,17.23718],[40.78301,17.23743],[40.7821,17.23699],[40.78167,17.23658],[40.7812,17.23479]],
    traza: [[40.78729,17.23537],[40.78726,17.23532],[40.78693,17.23542],[40.7869,17.23574],[40.78681,17.23596],[40.78639,17.23592],[40.78589,17.2363],[40.7859,17.23639],[40.78574,17.23651],[40.78572,17.23667],[40.78532,17.23677],[40.7848,17.23706],[40.78478,17.237],[40.78445,17.23711],[40.78379,17.23707],[40.78343,17.23719],[40.78306,17.23718],[40.78301,17.23743],[40.78275,17.23737],[40.78236,17.23707],[40.7821,17.23699],[40.78167,17.23658],[40.7812,17.23479]],
  },
];
