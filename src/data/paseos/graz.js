// Paseos a pie de Graz. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/graz.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/graz.json.
export const PASEOS = [
  {
    id: "w-graz-altstadt",
    name: "De la Kunsthaus a la Burg por el casco antiguo",
    wiki: "Kunsthaus_Graz",
    km: 1.07,
    visit: 30,
    desc: "Del museo de arte de la burbuja azul a la Graz imperial: sale de la Kunsthaus, cruza el Mur hasta la Hauptplatz, sigue por la Herrengasse, con el Landeszeughaus, y por la Stempfergasse llega a la Glockenspielplatz, la catedral y el mausoleo de Fernando II, junto a la Burg.",
    tip: "En la Burg, no te pierdas la escalera de caracol doble.",
    desde: "Kunsthaus Graz",
    hasta: "Burg (Hofgasse)",
    fuentes: ["Wikivoyage"],
    path: [[47.07089,15.43417],[47.07074,15.43687],[47.07107,15.43783],[47.0707,15.43846],[47.07089,15.4388],[47.06987,15.44007],[47.07021,15.43984],[47.07061,15.44146],[47.07119,15.44102],[47.07134,15.44204],[47.07228,15.44182],[47.07224,15.44232]],
    traza: [[47.07089,15.43417],[47.0709,15.4345],[47.07099,15.43453],[47.07103,15.43572],[47.07078,15.43586],[47.07085,15.43651],[47.07074,15.43687],[47.07107,15.43783],[47.07082,15.43796],[47.0709,15.4382],[47.0707,15.43846],[47.07089,15.4388],[47.06987,15.44007],[47.06993,15.44016],[47.07021,15.43984],[47.07051,15.44053],[47.0706,15.44096],[47.07061,15.44146],[47.0711,15.44123],[47.07119,15.44102],[47.0711,15.44123],[47.07111,15.44136],[47.07134,15.44204],[47.07159,15.4419],[47.07228,15.44182],[47.07224,15.44232]],
  },
  {
    id: "w-graz-schlossberg",
    name: "De la Burg a la Murinsel por el Schlossberg",
    wiki: "Schlossberg_(Graz)",
    km: 1.47,
    visit: 40,
    desc: "De la Graz medieval a la moderna por la colina del Schlossberg: pasa por la Karmeliterplatz, atraviesa el parque hasta la Torre del Reloj, sigue por el Kriegssteig hasta la Schloßbergplatz y cruza el Mur por la isla de la Murinsel hasta la iglesia de Mariahilf.",
    tip: "En lo alto del Schlossberg puede que veas ardillas rojas mansas.",
    desde: "Burg (Hofgasse)",
    hasta: "Mariahilferkirche",
    fuentes: ["Wikivoyage"],
    path: [[47.07224,15.44232],[47.07246,15.44124],[47.07387,15.44135],[47.07399,15.43908],[47.07513,15.43851],[47.07361,15.43767],[47.07401,15.43734],[47.07386,15.4376],[47.0729,15.43626],[47.07252,15.43513],[47.07365,15.43399],[47.07268,15.43361]],
    traza: [[47.07224,15.44232],[47.07228,15.44182],[47.07219,15.44182],[47.07238,15.44185],[47.07246,15.44124],[47.07322,15.44142],[47.07323,15.44136],[47.07387,15.44135],[47.07388,15.43983],[47.07399,15.43908],[47.07478,15.43877],[47.07513,15.43851],[47.07513,15.43838],[47.07503,15.43824],[47.07434,15.43806],[47.07438,15.43806],[47.0742,15.43789],[47.07383,15.43781],[47.07373,15.43763],[47.07361,15.43767],[47.07357,15.43756],[47.07366,15.43768],[47.07388,15.43732],[47.07401,15.43734],[47.07386,15.4376],[47.07323,15.4369],[47.07328,15.43686],[47.0732,15.43669],[47.07313,15.43671],[47.0729,15.43626],[47.07252,15.43513],[47.07275,15.43504],[47.07303,15.43453],[47.0733,15.43447],[47.07341,15.43454],[47.07365,15.43399],[47.07349,15.43403],[47.07347,15.43384],[47.07291,15.43398],[47.0728,15.4334],[47.07268,15.43361]],
  },
];
