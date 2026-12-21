// Paseos a pie de Palermo. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/palermo.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/palermo.json.
export const PASEOS = [
  {
    id: "w-palermo-via-vittorio-emanuele",
    name: "De la Porta Nuova a la Porta Felice por la Via Vittorio Emanuele",
    wiki: "Palermo_Cathedral",
    km: 2.06,
    visit: 55,
    desc: "Por la gran calle que cruza el casco antiguo de Palermo de punta a punta: sale de la Porta Nuova, a un paso del Palazzo dei Normanni, sigue por la Via Vittorio Emanuele junto a la catedral, cruza los Quattro Canti y termina en la Porta Felice.",
    tip: "Dentro de la catedral buscá el sarcófago de Federico II: es de pórfido teñido de púrpura imperial.",
    desde: "Porta Nuova",
    hasta: "Porta Felice",
    fuentes: ["Wikivoyage"],
    path: [[38.11217,13.35276],[38.11345,13.35595],[38.11424,13.35527],[38.11485,13.35642],[38.1139,13.35708],[38.11966,13.37125]],
    traza: [[38.11217,13.35276],[38.11345,13.35595],[38.11424,13.35527],[38.11485,13.35642],[38.1139,13.35708],[38.11966,13.37125]],
  },
  {
    id: "w-palermo-maqueda-martorana",
    name: "De la Via Maqueda a La Martorana por los Quattro Canti",
    wiki: "Quattro_Canti",
    km: 1.04,
    visit: 25,
    desc: "Por el eje peatonal del centro histórico: sale del Teatro Massimo, sigue por la Via Maqueda hasta los Quattro Canti, pasa por la Piazza Pretoria y su fuente y termina en la Piazza Bellini, junto a La Martorana y San Cataldo.",
    tip: "La Fontana Pretoria tiene dieciséis estatuas desnudas que escandalizaron tanto en su momento que la plaza se ganó un apodo.",
    desde: "Teatro Massimo",
    hasta: "Piazza Bellini",
    fuentes: ["Wikivoyage"],
    path: [[38.12079,13.35693],[38.12061,13.3569],[38.12086,13.35785],[38.12045,13.35811],[38.1205,13.35831],[38.11564,13.36149],[38.11586,13.3619],[38.1157,13.36197],[38.11586,13.3619],[38.11602,13.3623],[38.11496,13.36255]],
    traza: [[38.12079,13.35693],[38.12061,13.3569],[38.12083,13.35753],[38.12086,13.35785],[38.12045,13.35811],[38.1205,13.35831],[38.11564,13.36149],[38.11568,13.36147],[38.11586,13.3619],[38.1157,13.36197],[38.11586,13.3619],[38.11602,13.3623],[38.11498,13.36265],[38.11496,13.36255]],
  },
];
