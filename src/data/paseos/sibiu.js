// Paseos a pie de Sibiu. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/sibiu.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/sibiu.json.
export const PASEOS = [
  {
    id: "w-sibiu-plaza-unirii-plaza-huet",
    name: "Centro de Sibiu: de la plaza Unirii a la plaza Huet",
    wiki: "Sibiu_Lutheran_Cathedral",
    km: 0.95,
    visit: 25,
    desc: "Entre la plaza Unirii y la catedral luterana, por el casco antiguo: la peatonal Nicolae Bălcescu, la plaza Grande con el museo Brukenthal y la plaza Huet.",
    tip: "El museo Brukenthal lleva el nombre de Samuel Brukenthal, gobernador de Transilvania en el siglo XVIII, y muestra su colección de pintura.",
    desde: "Plaza Unirii",
    hasta: "Catedral luterana",
    fuentes: ["Wikivoyage"],
    path: [[45.79312,24.14842],[45.79305,24.1489],[45.79414,24.15008],[45.79541,24.15054],[45.79604,24.15139],[45.7965,24.1509],[45.79604,24.15139],[45.79666,24.1519],[45.79694,24.15005],[45.79718,24.15027],[45.79749,24.14953],[45.7978,24.14958]],
    traza: [[45.79312,24.14842],[45.79298,24.14868],[45.79306,24.14877],[45.79301,24.14881],[45.79305,24.1489],[45.79349,24.14947],[45.79414,24.15008],[45.79466,24.15034],[45.79541,24.15054],[45.79603,24.15125],[45.79598,24.15131],[45.79604,24.15139],[45.7965,24.1509],[45.79604,24.15139],[45.79613,24.1516],[45.79666,24.1519],[45.79678,24.15123],[45.7967,24.15098],[45.7967,24.15074],[45.79694,24.15005],[45.79718,24.15027],[45.79727,24.15005],[45.79732,24.15007],[45.79749,24.14953],[45.7978,24.14958]],
  },
];
