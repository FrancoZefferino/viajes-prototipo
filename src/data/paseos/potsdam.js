// Paseos a pie de Potsdam. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/potsdam.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/potsdam.json.
export const PASEOS = [
  {
    id: "w-potsdam-brandenburger-tor-nauener-tor-alter-markt",
    name: "Potsdam: de la Puerta de Brandeburgo al Alter Markt",
    wiki: "Brandenburg_Gate_(Potsdam)",
    km: 2.03,
    visit: 60,
    desc: "El paseo sale de la Puerta de Brandeburgo de Potsdam, pasa cerca de la Nauener Tor, a la entrada del Holländisches Viertel, el Barrio Holandés de casas de ladrillo rojo, y termina en el Alter Markt, la plaza del casco histórico, junto al Stadtschloss y la Nikolaikirche.",
    tip: "En el Alter Markt se puede entrar a la Nikolaikirche, que está en la misma plaza.",
    desde: "Puerta de Brandeburgo",
    hasta: "Alter Markt",
    fuentes: ["Wikivoyage"],
    path: [[52.39949,13.048],[52.40001,13.05167],[52.4011,13.05235],[52.40181,13.05794],[52.40262,13.05799],[52.40294,13.06047],[52.40201,13.06078],[52.40176,13.05887],[52.39776,13.06029],[52.39778,13.06091],[52.39613,13.06158],[52.39592,13.061]],
    traza: [[52.39949,13.048],[52.39954,13.04796],[52.40001,13.05167],[52.40008,13.05177],[52.40011,13.05202],[52.4011,13.05235],[52.40181,13.05794],[52.40262,13.05799],[52.40265,13.05823],[52.4027,13.05823],[52.40295,13.06014],[52.40296,13.06023],[52.40291,13.06025],[52.40294,13.06047],[52.40201,13.06078],[52.40176,13.05887],[52.39984,13.05947],[52.39776,13.06029],[52.39778,13.06091],[52.39613,13.06158],[52.39592,13.061]],
  },
  {
    id: "w-potsdam-alexandrowka-marmorpalais-cecilienhof",
    name: "Potsdam: de Alexandrowka al Neuer Garten y al Cecilienhof",
    wiki: "Cecilienhof",
    km: 1.98,
    visit: 60,
    desc: "El paseo sale de Alexandrowka, la colonia rusa de casas de madera, entra al Neuer Garten por el Marmorpalais, a orillas del lago, y termina en el Schloss Cecilienhof, donde se reunieron los líderes aliados en 1945.",
    tip: "El Neuer Garten se creó en 1787 como contraste con el parque barroco de Sanssouci y merece recorrerse con calma.",
    desde: "Alexandrowka",
    hasta: "Cecilienhof",
    fuentes: ["Wikivoyage"],
    path: [[52.41055,13.05696],[52.40892,13.05862],[52.40951,13.06263],[52.41016,13.0633],[52.41055,13.06423],[52.41165,13.06705],[52.41146,13.06766],[52.41255,13.06957],[52.4125,13.06992],[52.41602,13.07097],[52.41781,13.06953],[52.4192,13.07081]],
    traza: [[52.41055,13.05696],[52.41064,13.05712],[52.40892,13.05862],[52.4092,13.0599],[52.40951,13.06263],[52.40972,13.06284],[52.40984,13.06316],[52.41016,13.0633],[52.41055,13.06423],[52.41115,13.06576],[52.41111,13.06606],[52.4113,13.06654],[52.41165,13.06705],[52.41146,13.06766],[52.41243,13.06949],[52.41255,13.06957],[52.41258,13.06967],[52.4125,13.06992],[52.41291,13.07016],[52.41297,13.07006],[52.41332,13.07026],[52.41505,13.07056],[52.41554,13.07084],[52.41602,13.07097],[52.41638,13.07072],[52.41657,13.07072],[52.41696,13.07001],[52.41781,13.06953],[52.41816,13.06962],[52.41835,13.06977],[52.41922,13.07067],[52.4192,13.07081]],
  },
  {
    id: "w-potsdam-friedenskirche-sanssouci-neues-palais",
    name: "Potsdam: de la Friedenskirche a Sanssouci y al Neues Palais",
    wiki: "Sanssouci",
    km: 2.46,
    visit: 75,
    desc: "El paseo sale de la Friedenskirche, entra al parque de Sanssouci, pasa por el palacio de Sanssouci, de estilo rococó, sigue por el palacio de la Orangerie y termina en el Neues Palais, en el extremo oeste del parque.",
    tip: "El Neues Palais tiene una sala de conciertos, el Konzertsaal, de decoración rococó.",
    desde: "Friedenskirche",
    hasta: "Neues Palais",
    fuentes: ["Wikivoyage"],
    path: [[52.40097,13.0434],[52.40295,13.04186],[52.40323,13.03974],[52.40442,13.03963],[52.4043,13.03647],[52.40515,13.03259],[52.4046,13.03187],[52.40506,13.02932],[52.40346,13.02846],[52.40297,13.02479],[52.40157,13.02242],[52.40131,13.01629]],
    traza: [[52.40097,13.0434],[52.40158,13.04311],[52.40157,13.043],[52.4017,13.04289],[52.40173,13.04255],[52.40193,13.04253],[52.40234,13.04193],[52.40295,13.04186],[52.40292,13.0412],[52.40299,13.04119],[52.40297,13.04053],[52.40323,13.03974],[52.40442,13.03963],[52.40439,13.03889],[52.40425,13.03889],[52.40422,13.03795],[52.40435,13.03792],[52.4043,13.03647],[52.40515,13.03259],[52.40494,13.03247],[52.40487,13.03227],[52.40487,13.03202],[52.4046,13.03187],[52.40506,13.02932],[52.4044,13.02897],[52.40423,13.02897],[52.40416,13.02889],[52.40411,13.02855],[52.40403,13.02846],[52.40383,13.02853],[52.40381,13.02865],[52.4037,13.02852],[52.40346,13.02846],[52.40339,13.02739],[52.40297,13.02567],[52.40297,13.02479],[52.40226,13.02345],[52.40157,13.02242],[52.40131,13.01629]],
  },
];
