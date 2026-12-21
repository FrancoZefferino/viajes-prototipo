// Paseos a pie de Carcasona. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/carcasona.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/carcasona.json.
export const PASEOS = [
  {
    id: "w-carcasona-carnot-pont-vieux-cite",
    name: "Carcasona: de la Place Carnot a la Cité por el Pont Vieux",
    wiki: "Cité_de_Carcassonne",
    km: 1.83,
    visit: 55,
    desc: "El paseo sale de la Place Carnot, en el centro de la ciudad baja, cruza el Pont Vieux y entra en la Cité por la Porte Narbonnaise hasta el Château Comtal.",
    tip: "Para fotografiar la Cité, la mejor vista es desde el Pont Neuf y no desde el Pont Vieux.",
    desde: "Place Carnot",
    hasta: "Château Comtal",
    fuentes: ["Wikivoyage"],
    path: [[43.21295,2.35224],[43.21224,2.35238],[43.21189,2.35344],[43.21187,2.35531],[43.21053,2.35793],[43.20991,2.36087],[43.20919,2.36156],[43.20922,2.36344],[43.20885,2.36501],[43.20808,2.36603],[43.20658,2.36596],[43.2072,2.36312]],
    traza: [[43.21295,2.35224],[43.21292,2.35232],[43.21224,2.35238],[43.21223,2.35341],[43.21189,2.35344],[43.21187,2.35531],[43.21097,2.35704],[43.2109,2.35701],[43.21053,2.35793],[43.21041,2.35831],[43.20991,2.36087],[43.20919,2.36156],[43.20909,2.36193],[43.20905,2.36276],[43.20922,2.36344],[43.20895,2.3637],[43.20885,2.36501],[43.20868,2.36545],[43.20845,2.36574],[43.20808,2.36603],[43.20731,2.36625],[43.20707,2.36623],[43.20658,2.36596],[43.20665,2.3658],[43.20683,2.36566],[43.2069,2.36542],[43.20694,2.36483],[43.20677,2.36427],[43.20692,2.36393],[43.20709,2.36309],[43.2072,2.36312]],
  },
];
