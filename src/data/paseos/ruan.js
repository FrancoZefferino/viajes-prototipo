// Paseos a pie de Ruan. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/ruan.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/ruan.json.
export const PASEOS = [
  {
    id: "w-ruan-vieux-marche-catedral-maclou",
    name: "Ruan: del Vieux-Marché al Aître Saint-Maclou",
    wiki: "Rouen_Cathedral",
    km: 1.05,
    visit: 25,
    desc: "El paseo va de la Place du Vieux-Marché, donde fue quemada Juana de Arco, hasta la catedral de Ruán, pasando por el Gros-Horloge, el reloj medieval, y termina en el Aître Saint-Maclou, un antiguo osario junto a la iglesia de Saint-Maclou.",
    tip: "La fachada de la catedral es la que pintó Claude Monet una y otra vez, con distintas luces; vale la pena mirarla con calma desde la plaza.",
    desde: "Place du Vieux-Marché",
    hasta: "Aître Saint-Maclou",
    fuentes: ["Wikivoyage"],
    path: [[49.44327,1.0884],[49.44282,1.0889],[49.44266,1.08874],[49.44203,1.09002],[49.44078,1.0938],[49.4411,1.09413],[49.43989,1.09772],[49.43997,1.09805],[49.4398,1.09941],[49.44018,1.09958],[49.44028,1.09987]],
    traza: [[49.44327,1.0884],[49.44321,1.08855],[49.44282,1.0889],[49.44266,1.08874],[49.44203,1.09002],[49.44143,1.09154],[49.44078,1.0938],[49.44076,1.09388],[49.4411,1.09413],[49.44082,1.09523],[49.44029,1.09638],[49.43989,1.09772],[49.43997,1.09805],[49.43986,1.09927],[49.4398,1.09929],[49.4398,1.09941],[49.44018,1.09958],[49.44017,1.09965],[49.44031,1.09974],[49.44028,1.09987]],
  },
  {
    id: "w-ruan-pont-jeanne-darc-beaux-arts-torre",
    name: "Ruan: del Pont Jeanne d'Arc a los museos y a la torre",
    wiki: "Rouen_Cathedral",
    km: 1.36,
    visit: 35,
    desc: "El paseo sale del Pont Jeanne d'Arc, sobre el Sena, y sigue hacia el norte por la calle del mismo nombre hasta el Musée des Beaux-Arts y el Musée Le Secq des Tournelles, y termina en la Tour Jeanne d'Arc, un resto del antiguo castillo de Ruán.",
    tip: "El Musée Le Secq des Tournelles está en una iglesia del siglo XI y reúne piezas de herrería.",
    desde: "Pont Jeanne d'Arc",
    hasta: "Tour Jeanne d'Arc",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[49.438,1.08813],[49.44285,1.09115],[49.44279,1.09164],[49.44444,1.093],[49.44425,1.09479],[49.44458,1.09531],[49.44458,1.0951],[49.44506,1.09512],[49.44539,1.09451],[49.44603,1.09495],[49.44652,1.09415],[49.44655,1.09441]],
    traza: [[49.438,1.08813],[49.43887,1.08862],[49.43882,1.0888],[49.43892,1.08887],[49.44285,1.09115],[49.44279,1.09164],[49.44444,1.093],[49.44433,1.09371],[49.44444,1.09376],[49.44425,1.09479],[49.44458,1.0951],[49.44458,1.09531],[49.44458,1.0951],[49.44477,1.09517],[49.44506,1.09512],[49.44523,1.09494],[49.44539,1.09451],[49.44562,1.09474],[49.44568,1.09465],[49.44603,1.09495],[49.44613,1.09476],[49.4462,1.09482],[49.4464,1.09428],[49.44652,1.09415],[49.44655,1.09441]],
  },
];
