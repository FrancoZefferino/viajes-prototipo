// Paseos a pie de Núremberg. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/nuremberg.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/nuremberg.json.
export const PASEOS = [
  {
    id: "w-nuremberg-weisser-turm-lorenz-hauptmarkt-kaiserburg",
    name: "Núremberg: de la Weißer Turm al Hauptmarkt y al castillo imperial",
    wiki: "Nuremberg_Castle",
    km: 1.58,
    visit: 40,
    desc: "El paseo sale de la Weißer Turm, una de las torres de la antigua muralla, pasa por la Lorenzkirche, en el sur del casco antiguo, sigue hasta el Hauptmarkt, la plaza del mercado, con la Frauenkirche, y termina en la Kaiserburg, el castillo imperial.",
    tip: "La Lorenzkirche es el centro del sur del casco antiguo; la Sebalduskirche, en cambio, es el centro del norte.",
    desde: "Weißer Turm",
    hasta: "Kaiserburg",
    fuentes: ["Wikivoyage"],
    path: [[49.45042,11.07068],[49.45102,11.07325],[49.45096,11.07763],[49.45118,11.07785],[49.45122,11.07867],[49.45118,11.07785],[49.45226,11.07765],[49.45242,11.07682],[49.45373,11.07674],[49.45739,11.07756],[49.45767,11.07615],[49.4579,11.0759]],
    traza: [[49.45042,11.07068],[49.45051,11.07086],[49.45047,11.07095],[49.45073,11.07147],[49.45102,11.07325],[49.45105,11.07513],[49.45096,11.07763],[49.45097,11.07788],[49.45118,11.07785],[49.45122,11.07867],[49.45118,11.07785],[49.45205,11.07758],[49.45226,11.07765],[49.45242,11.07682],[49.45373,11.07674],[49.4549,11.07698],[49.45666,11.0775],[49.45739,11.07756],[49.45751,11.0774],[49.45767,11.07615],[49.45784,11.07575],[49.45789,11.07576],[49.4579,11.0759]],
  },
];
