// Paseos a pie de Varsovia. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/varsovia.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/varsovia.json.
export const PASEOS = [
  {
    id: "w-varsovia-castillo-camino-real-ostrogski",
    name: "El Camino Real: del castillo a Chopin",
    wiki: "Royal_Castle,_Warsaw",
    km: 1.55,
    visit: 40,
    desc: "Entre la plaza del Castillo y el palacio Ostrogski, por el Camino Real: la columna de Segismundo, Krakowskie Przedmieście, la Santa Cruz y el monumento a Copérnico.",
    tip: "En 1596 Segismundo III Vasa, el rey de la columna, decidió mudar la corte al castillo y Varsovia pasó a ser de hecho la capital.",
    desde: "Plaza del Castillo",
    hasta: "Palacio Ostrogski",
    fuentes: ["Wikivoyage"],
    path: [[52.24723,21.0136],[52.24611,21.01354],[52.24511,21.01407],[52.24362,21.01436],[52.24186,21.01586],[52.23855,21.01759],[52.23861,21.01782],[52.23794,21.01851],[52.23784,21.01975],[52.2375,21.02026],[52.23655,21.02086],[52.23664,21.02275]],
    traza: [[52.24723,21.0136],[52.24704,21.01349],[52.24651,21.01371],[52.24611,21.01354],[52.24596,21.01372],[52.24511,21.01407],[52.24392,21.01435],[52.2439,21.01424],[52.24362,21.01436],[52.24289,21.01482],[52.2428,21.0149],[52.24284,21.01505],[52.24186,21.01586],[52.24175,21.01573],[52.241,21.01628],[52.24072,21.01642],[52.24066,21.01631],[52.23855,21.01759],[52.23861,21.01782],[52.23811,21.01826],[52.23794,21.01851],[52.23784,21.01975],[52.2375,21.01999],[52.23755,21.02015],[52.2375,21.02026],[52.23655,21.02086],[52.23662,21.02207],[52.23655,21.02209],[52.23664,21.02275]],
  },
  {
    id: "w-varsovia-castillo-barbacana-ciudad-nueva",
    name: "Del castillo a la Ciudad Nueva",
    wiki: "Old_Town,_Warsaw",
    km: 1.02,
    visit: 25,
    desc: "Entre la plaza del Castillo y la iglesia de la Visitación, por el casco viejo: la catedral de San Juan, la Barbacana, el museo de Marie Curie y el Mercado Nuevo.",
    tip: "El casco antiguo se reconstruyó desde los escombros después de la Segunda Guerra Mundial y hoy es Patrimonio de la Humanidad.",
    desde: "Plaza del Castillo",
    hasta: "Iglesia de la Visitación",
    fuentes: ["Wikivoyage"],
    path: [[52.24723,21.0136],[52.24806,21.01389],[52.24989,21.01147],[52.25055,21.01034],[52.25089,21.0091],[52.25163,21.00818],[52.25263,21.00767],[52.25295,21.00846],[52.25299,21.00831],[52.25385,21.00849],[52.25404,21.00923]],
    traza: [[52.24723,21.0136],[52.24806,21.01389],[52.24921,21.01229],[52.24935,21.01225],[52.24989,21.01147],[52.24991,21.01132],[52.25055,21.01034],[52.25061,21.01013],[52.25058,21.00988],[52.25089,21.0091],[52.25163,21.00818],[52.25175,21.00818],[52.25238,21.00772],[52.25247,21.00777],[52.25263,21.00767],[52.25269,21.00794],[52.25283,21.00801],[52.25299,21.00831],[52.25295,21.00846],[52.25299,21.00831],[52.25339,21.00851],[52.25385,21.00849],[52.25398,21.00916],[52.25404,21.00923]],
  },
];
