// Paseos a pie de Bolonia. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/bolonia.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/bolonia.json.
export const PASEOS = [
  {
    id: "w-bolonia-archiginnasio-santo-stefano",
    name: "Del Archiginnasio a Santo Stefano por la Piazza Maggiore",
    wiki: "Piazza_Maggiore",
    km: 1.07,
    visit: 30,
    desc: "Del corazón universitario de Bolonia a sus siete iglesias: sale del Archiginnasio, cruza la Piazza Maggiore, pasa por la fuente de Neptuno y el Palazzo Re Enzo, sigue por la Via Rizzoli hasta las Due Torri y llega a la Piazza Santo Stefano, con la basílica.",
    tip: "En la Piazza Maggiore mirá la fachada inconclusa de San Petronio: la basílica iba a ser la iglesia más grande del mundo.",
    desde: "Archiginnasio",
    hasta: "Basilica di Santo Stefano",
    fuentes: ["Wikivoyage"],
    path: [[44.492,11.34342],[44.49383,11.34373],[44.494,11.34271],[44.49425,11.34279],[44.4942,11.34326],[44.49456,11.34334],[44.49471,11.343],[44.49479,11.34346],[44.49435,11.3465],[44.49371,11.34637],[44.49258,11.34777],[44.49222,11.34867]],
    traza: [[44.492,11.34342],[44.49318,11.3437],[44.4932,11.34362],[44.49383,11.34373],[44.494,11.34271],[44.49425,11.34279],[44.4942,11.34326],[44.49456,11.34334],[44.49463,11.34298],[44.49471,11.343],[44.49464,11.34341],[44.49479,11.34346],[44.49433,11.34633],[44.49435,11.3465],[44.49432,11.34641],[44.49414,11.34635],[44.49411,11.34641],[44.49371,11.34637],[44.4937,11.34663],[44.49258,11.34777],[44.49233,11.34855],[44.49222,11.34867]],
  },
  {
    id: "w-bolonia-portico-san-luca",
    name: "El Portico di San Luca: de la Porta Saragozza al santuario",
    wiki: "Madonna_di_San_Luca,_Bologna",
    km: 3.41,
    visit: 90,
    desc: "Del borde de la ciudad al santuario de la Madonna di San Luca por el pórtico más largo del mundo: sale de la Porta Saragozza, pasa por el Arco del Meloncello y sigue bajo los arcos hasta el santuario.",
    tip: "Un buen entretenimiento del camino es contar los arcos del pórtico: son 666.",
    desde: "Porta Saragozza",
    hasta: "Santuario de San Luca",
    fuentes: ["Wikivoyage"],
    path: [[44.4905,11.32989],[44.49023,11.32348],[44.48882,11.3168],[44.49001,11.31423],[44.49019,11.31103],[44.48979,11.30987],[44.48848,11.30845],[44.48739,11.30472],[44.48541,11.30192],[44.48247,11.30276],[44.48001,11.2998],[44.47913,11.29786]],
    traza: [[44.4905,11.32989],[44.4905,11.32977],[44.49056,11.32975],[44.49056,11.32949],[44.49023,11.32348],[44.48932,11.31941],[44.48888,11.31783],[44.48882,11.3168],[44.48889,11.31641],[44.49001,11.31423],[44.49011,11.3118],[44.49019,11.31103],[44.49,11.31096],[44.49004,11.3108],[44.48979,11.30987],[44.48949,11.30925],[44.48848,11.30845],[44.48739,11.30472],[44.48541,11.30192],[44.48247,11.30276],[44.48001,11.2998],[44.47934,11.29771],[44.4793,11.2977],[44.47927,11.2979],[44.47913,11.29786]],
  },
];
