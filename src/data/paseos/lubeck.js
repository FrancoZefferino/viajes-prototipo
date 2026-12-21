// Paseos a pie de Lübeck. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/lubeck.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/lubeck.json.
export const PASEOS = [
  {
    id: "w-lubeck-holstentor-marienkirche-dom",
    name: "Lübeck: del Holstentor a la Marienkirche y al Dom",
    wiki: "Holsten_Gate",
    km: 1.47,
    visit: 40,
    desc: "El paseo sale del Holstentor, la puerta que es símbolo de la ciudad, junto a los antiguos almacenes de sal, pasa por la Petrikirche y llega a la plaza del Rathaus y a la Marienkirche, y de ahí sigue hasta el Dom, en el extremo sur de la isla del casco antiguo.",
    tip: "La torre de la Petrikirche tiene ascensor y ofrece una buena vista de la ciudad.",
    desde: "Holstentor",
    hasta: "Dom de Lübeck",
    fuentes: ["Wikivoyage"],
    path: [[53.86626,10.6797],[53.86642,10.68084],[53.86634,10.68392],[53.86756,10.68406],[53.86728,10.68589],[53.86491,10.68522],[53.86256,10.68704],[53.86155,10.6862],[53.86095,10.68701],[53.86057,10.68667],[53.86056,10.68579],[53.86073,10.68571]],
    traza: [[53.86626,10.6797],[53.86626,10.68],[53.86639,10.68011],[53.86635,10.68039],[53.86642,10.68084],[53.86642,10.68099],[53.86631,10.68106],[53.86642,10.68253],[53.86634,10.68392],[53.86756,10.68406],[53.86743,10.68553],[53.86728,10.68589],[53.86599,10.68529],[53.86595,10.68546],[53.8654,10.68523],[53.86491,10.68522],[53.86444,10.68555],[53.86439,10.68541],[53.86256,10.68704],[53.86155,10.6862],[53.86095,10.68701],[53.86057,10.68667],[53.86056,10.68579],[53.86073,10.68571]],
  },
  {
    id: "w-lubeck-burgtor-katharinenkirche-buddenbrookhaus",
    name: "Lübeck: del Burgtor a la Katharinenkirche y la Buddenbrookhaus",
    wiki: "St._Catherine's_Church,_Lübeck",
    km: 1.1,
    visit: 30,
    desc: "El paseo sale del Burgtor, la puerta norte del casco antiguo, sigue por la Königstraße con la Jakobikirche, la iglesia de los marinos, a un paso, pasa por la Katharinenkirche, la antigua iglesia del convento franciscano, y termina en la Buddenbrookhaus, junto a la Marienkirche.",
    tip: "Fuera de la Katharinenkirche hay esculturas de Ernst Barlach y Gerhard Marcks.",
    desde: "Burgtor",
    hasta: "Buddenbrookhaus",
    fuentes: ["Wikivoyage"],
    path: [[53.87401,10.69108],[53.8743,10.69121],[53.87424,10.6902],[53.87384,10.68977],[53.87208,10.68878],[53.87179,10.68874],[53.87154,10.68987],[53.86944,10.68908],[53.86938,10.68952],[53.86963,10.68771],[53.86813,10.68632],[53.86821,10.68576]],
    traza: [[53.87401,10.69108],[53.87427,10.69128],[53.8743,10.69121],[53.87432,10.69046],[53.87424,10.6902],[53.87384,10.68977],[53.8732,10.68956],[53.87208,10.68878],[53.87179,10.68874],[53.87154,10.68987],[53.87138,10.68967],[53.87021,10.68946],[53.86944,10.68908],[53.86938,10.68952],[53.86963,10.68771],[53.86955,10.68765],[53.86954,10.68753],[53.86813,10.68632],[53.86821,10.68576]],
  },
];
