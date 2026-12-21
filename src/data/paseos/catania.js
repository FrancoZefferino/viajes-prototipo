// Paseos a pie de Catania. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/catania.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/catania.json.
export const PASEOS = [
  {
    id: "w-catania-duomo-via-etnea",
    name: "De la Piazza del Duomo a la Villa Bellini por la Via Etnea",
    wiki: "Piazza_del_Duomo,_Catania",
    km: 2.01,
    visit: 50,
    desc: "La avenida principal de Catania: sale de la Piazza del Duomo, con la Fontana dell'Elefante, y sigue por la Via Etnea, la calle de los comercios, pasando por los Quattro Canti hasta el parque Villa Bellini.",
    tip: "La Via Etnea es la avenida de los paseos: los vecinos salen a caminar despacio, como en Las Ramblas de Barcelona.",
    desde: "Piazza del Duomo",
    hasta: "Villa Bellini",
    fuentes: ["Wikivoyage"],
    path: [[37.50224,15.08719],[37.50229,15.08749],[37.51432,15.08461],[37.5143,15.08448],[37.51363,15.08464],[37.51329,15.08358],[37.51314,15.08368],[37.51302,15.08287],[37.51274,15.08293],[37.51241,15.08248],[37.51138,15.08244],[37.51036,15.08271]],
    traza: [[37.50224,15.08719],[37.50229,15.08749],[37.50897,15.08585],[37.50897,15.08579],[37.50943,15.08566],[37.51172,15.0851],[37.51173,15.08516],[37.51191,15.08512],[37.51192,15.0852],[37.51432,15.08461],[37.51431,15.08454],[37.51424,15.08455],[37.51431,15.08454],[37.5143,15.08448],[37.51363,15.08464],[37.51351,15.08403],[37.51329,15.08358],[37.51314,15.08368],[37.51302,15.08287],[37.51274,15.08293],[37.5126,15.08263],[37.51241,15.08248],[37.51202,15.08252],[37.51186,15.08239],[37.51138,15.08244],[37.51036,15.08271]],
  },
  {
    id: "w-catania-crociferi-castello-ursino",
    name: "De los Benedictinos al Castello Ursino por Via Crociferi",
    wiki: "Castello_Ursino",
    km: 1.55,
    visit: 40,
    desc: "Del enorme monasterio benedictino a la Via Crociferi, la calle de las iglesias, y de ahí al Teatro Romano y al Castello Ursino, el castillo medieval de la ciudad.",
    tip: "En la Via Crociferi se juntan cuatro iglesias, tres monasterios y un colegio en un tramo muy corto: conviene caminarla despacio y mirando hacia arriba.",
    desde: "Monasterio de los Benedictinos",
    hasta: "Castello Ursino",
    fuentes: ["Wikivoyage"],
    path: [[37.50332,15.07941],[37.50328,15.08012],[37.50374,15.08019],[37.50365,15.08086],[37.50429,15.08146],[37.50443,15.0848],[37.5029,15.08446],[37.5025,15.08479],[37.50238,15.08373],[37.50267,15.08357],[37.49859,15.08391],[37.49894,15.08409]],
    traza: [[37.50332,15.07941],[37.50328,15.08012],[37.50374,15.08019],[37.50367,15.08031],[37.50365,15.08086],[37.50381,15.08086],[37.50393,15.08115],[37.50409,15.08126],[37.50408,15.08146],[37.50429,15.08146],[37.50443,15.0848],[37.50297,15.08475],[37.5029,15.08446],[37.5028,15.0845],[37.5029,15.08446],[37.50297,15.08475],[37.5025,15.08479],[37.50238,15.08373],[37.50253,15.0837],[37.50267,15.08357],[37.50253,15.0837],[37.50238,15.08373],[37.50236,15.08356],[37.50158,15.08375],[37.50153,15.0835],[37.49988,15.08401],[37.49897,15.0838],[37.49879,15.0838],[37.49859,15.08391],[37.49865,15.08414],[37.49894,15.08409]],
  },
];
