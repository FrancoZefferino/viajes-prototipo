// Paseos a pie de Montpellier. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/montpellier.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/montpellier.json.
export const PASEOS = [
  {
    id: "w-montpellier-comedia-catedral-peyrou",
    name: "Montpellier: de la Comédie a la catedral y al arco del Peyrou",
    wiki: "Montpellier_Cathedral",
    km: 1.37,
    visit: 35,
    desc: "El paseo sale de la Place de la Comédie, el centro de la ciudad, entra en el casco antiguo, el Écusson, pasa por la catedral y termina en la Porte du Peyrou, el arco de triunfo que da acceso a la gran explanada del Peyrou.",
    tip: "El arco de triunfo del Peyrou se puede subir solo en las visitas guiadas, y desde arriba la vista es muy buena.",
    desde: "Place de la Comédie",
    hasta: "Porte du Peyrou",
    fuentes: ["Wikivoyage"],
    path: [[43.60866,3.8799],[43.60903,3.88053],[43.61123,3.88064],[43.61111,3.87904],[43.61203,3.87752],[43.61268,3.87707],[43.61296,3.87449],[43.61335,3.8743],[43.61244,3.87476],[43.61248,3.87431],[43.61107,3.87344],[43.61113,3.87241]],
    traza: [[43.60866,3.8799],[43.60903,3.88053],[43.60924,3.8803],[43.60957,3.88036],[43.60969,3.8803],[43.61123,3.88064],[43.61111,3.87904],[43.61137,3.87865],[43.61146,3.87874],[43.61203,3.87752],[43.61246,3.87713],[43.61259,3.87726],[43.61268,3.87707],[43.61298,3.87531],[43.61301,3.87476],[43.61296,3.87449],[43.61335,3.8743],[43.61244,3.87476],[43.61248,3.87431],[43.6118,3.87392],[43.61145,3.8736],[43.61107,3.87344],[43.61113,3.87241]],
  },
  {
    id: "w-montpellier-comedia-antigone",
    name: "Montpellier: de la Place de la Comédie al barrio de Antigone",
    wiki: "Antigone,_Montpellier",
    km: 1.61,
    visit: 40,
    desc: "El paseo sale de la Place de la Comédie, el centro de Montpellier, y va hacia el este hasta Antigone, un barrio de arquitectura neoclásica, que se recorre por la Place du Millénaire y la Esplanade de l'Europe.",
    tip: "Antigone tiene una arquitectura neoclásica de grandes simetrías, y se aprecia mejor mirando hacia atrás desde el final del barrio.",
    desde: "Place de la Comédie",
    hasta: "Esplanade de l'Europe",
    fuentes: ["Wikivoyage"],
    path: [[43.60866,3.8799],[43.60903,3.88053],[43.60961,3.88034],[43.60959,3.88103],[43.60871,3.88356],[43.60816,3.88355],[43.60756,3.88537],[43.60774,3.88695],[43.60821,3.88775],[43.60774,3.89451],[43.60836,3.89495],[43.6086,3.89589]],
    traza: [[43.60866,3.8799],[43.60903,3.88053],[43.60924,3.8803],[43.60961,3.88034],[43.60952,3.8807],[43.60959,3.88103],[43.60928,3.88137],[43.60904,3.88192],[43.60871,3.88356],[43.60816,3.88355],[43.60818,3.88391],[43.60774,3.88467],[43.60762,3.88496],[43.60756,3.88537],[43.6076,3.88631],[43.60779,3.88647],[43.60774,3.88695],[43.6079,3.88697],[43.60797,3.88725],[43.60813,3.88752],[43.60811,3.88774],[43.60821,3.88775],[43.60794,3.89141],[43.60802,3.89149],[43.60802,3.8916],[43.60792,3.89167],[43.60774,3.89451],[43.60809,3.89466],[43.60836,3.89495],[43.60857,3.89548],[43.6086,3.89589]],
  },
];
