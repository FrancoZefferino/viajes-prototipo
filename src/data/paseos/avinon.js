// Paseos a pie de Aviñón. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/avinon.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/avinon.json.
export const PASEOS = [
  {
    id: "w-avinon-lambert-calvet-papas-puente",
    name: "Aviñón: de la Collection Lambert al Pont Saint-Bénezet",
    wiki: "Pont_Saint-Bénézet",
    km: 1.43,
    visit: 35,
    desc: "El paseo cruza el casco antiguo de Aviñón: de la Collection Lambert y el Musée Calvet a la Place de l'Horloge, el Palais des Papes y el Pont Saint-Bénezet, junto al Ródano.",
    tip: "La canción «Sur le pont d'Avignon» habla de este puente, que es demasiado angosto para bailar.",
    desde: "Collection Lambert",
    hasta: "Pont Saint-Bénezet",
    fuentes: ["Wikivoyage"],
    path: [[43.94498,4.8044],[43.94518,4.80353],[43.94792,4.80328],[43.94889,4.80358],[43.94884,4.80619],[43.94985,4.80623],[43.95099,4.80691],[43.95097,4.80724],[43.95164,4.80638],[43.95233,4.80609],[43.9529,4.80481],[43.95325,4.80544]],
    traza: [[43.94498,4.8044],[43.94518,4.80353],[43.94596,4.80358],[43.94658,4.80331],[43.94659,4.80336],[43.94747,4.8033],[43.94751,4.80338],[43.94792,4.80328],[43.94889,4.80358],[43.94868,4.80587],[43.94884,4.80619],[43.94985,4.80623],[43.94988,4.80634],[43.95025,4.80666],[43.95023,4.80671],[43.95082,4.80694],[43.95085,4.80688],[43.95099,4.80691],[43.9509,4.80717],[43.95097,4.80724],[43.95131,4.80724],[43.95142,4.80709],[43.95141,4.80692],[43.95167,4.80679],[43.95164,4.80638],[43.95233,4.80609],[43.95229,4.80583],[43.95243,4.80581],[43.95248,4.80549],[43.95256,4.80552],[43.95277,4.80497],[43.9529,4.80481],[43.95325,4.80544]],
  },
];
