// Paseos a pie de Róterdam. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/roterdam.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/roterdam.json.
export const PASEOS = [
  {
    id: "w-roterdam-markthal-erasmusbrug",
    name: "Róterdam: de la Markthal al Hotel New York por el Erasmusbrug",
    wiki: "Erasmusbrug",
    km: 3.57,
    visit: 95,
    desc: "Entre la Markthal, un edificio de viviendas con un mercado cubierto debajo, y el Hotel New York, el paseo pasa por las Kubuswoningen, el Witte Huis, la escultura De Verwoeste Stad, el Maritiem Museum y el Erasmusbrug, que cruza el Nieuwe Maas.",
    tip: "Una de las Kubuswoningen, cubos inclinados 45 grados, funciona como museo y permite ver cómo es vivir dentro de un cubo.",
    desde: "Markthal",
    hasta: "Hotel New York",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[51.92011,4.48694],[51.92052,4.49055],[51.9187,4.49201],[51.9168,4.48334],[51.91703,4.48385],[51.91762,4.4829],[51.91711,4.48206],[51.91246,4.48177],[51.91045,4.48299],[51.90753,4.49014],[51.90469,4.48358],[51.904,4.48413]],
    traza: [[51.92011,4.48694],[51.92016,4.48691],[51.9202,4.48713],[51.92028,4.4877],[51.92025,4.48779],[51.92031,4.48783],[51.92037,4.48814],[51.92033,4.48818],[51.92046,4.48893],[51.92023,4.48978],[51.92052,4.49055],[51.92038,4.49065],[51.92023,4.49128],[51.92003,4.49081],[51.91939,4.49087],[51.91921,4.49162],[51.91909,4.49186],[51.91904,4.49194],[51.919,4.49179],[51.9187,4.49201],[51.91833,4.49028],[51.91814,4.48991],[51.9181,4.48954],[51.91814,4.4893],[51.91785,4.4878],[51.91791,4.48778],[51.91736,4.4851],[51.91729,4.48513],[51.91703,4.48385],[51.91699,4.48387],[51.91694,4.4836],[51.9168,4.48334],[51.91694,4.4836],[51.91699,4.48387],[51.91703,4.48385],[51.91699,4.48367],[51.91744,4.48357],[51.91749,4.48297],[51.91762,4.4829],[51.91749,4.48297],[51.91742,4.48258],[51.91721,4.48255],[51.91711,4.48206],[51.91645,4.48224],[51.91323,4.48227],[51.91323,4.48182],[51.91246,4.48177],[51.9109,4.48246],[51.91045,4.48299],[51.90801,4.48914],[51.90753,4.49014],[51.90749,4.49006],[51.90769,4.48952],[51.90723,4.48849],[51.90469,4.48358],[51.90425,4.48416],[51.90413,4.48395],[51.904,4.48413]],
  },
  {
    id: "w-roterdam-laurenskerk-museumpark",
    name: "Róterdam: de la Laurenskerk a la Kunsthal por la Westersingel",
    wiki: "Rotterdam_City_Hall",
    km: 2.46,
    visit: 65,
    desc: "Entre la Grote of Sint-Laurenskerk, que sobrevivió al bombardeo de 1940, y la Kunsthal, el paseo pasa por la estatua de Erasmo, el Stadhuis, la Korte Lijnbaan, las esculturas Het Afscheid y Moeder en Kind y el Chabot Museum.",
    tip: "El Museumpark reúne varios museos de la ciudad; el Chabot Museum ocupa una villa modernista de los años treinta, con obras del pintor expresionista Hendrik Chabot.",
    desde: "Grote of Sint-Laurenskerk",
    hasta: "Kunsthal",
    fuentes: ["Wikivoyage"],
    path: [[51.92142,4.48457],[51.92173,4.48444],[51.92146,4.48316],[51.9221,4.48224],[51.92139,4.47911],[51.92254,4.47844],[51.92089,4.47142],[51.91809,4.47192],[51.91604,4.47351],[51.91561,4.47187],[51.91401,4.47152],[51.91074,4.47332]],
    traza: [[51.92142,4.48457],[51.92173,4.48444],[51.92146,4.48316],[51.92177,4.48286],[51.92169,4.48258],[51.9221,4.48224],[51.92183,4.48132],[51.92176,4.48135],[51.92173,4.48124],[51.92145,4.4798],[51.92148,4.47961],[51.92139,4.47911],[51.92147,4.47899],[51.92254,4.47844],[51.92168,4.47432],[51.92165,4.47414],[51.92175,4.47409],[51.92129,4.47194],[51.92104,4.47198],[51.92089,4.47142],[51.92016,4.47163],[51.91879,4.47173],[51.91809,4.47192],[51.91748,4.4722],[51.91707,4.47259],[51.91704,4.47249],[51.91695,4.47255],[51.91641,4.47304],[51.91643,4.47319],[51.91604,4.47351],[51.91598,4.47308],[51.91561,4.47187],[51.91493,4.4717],[51.91444,4.47202],[51.91436,4.47185],[51.91428,4.47189],[51.91401,4.47152],[51.91387,4.47166],[51.91371,4.47165],[51.91351,4.47202],[51.91133,4.47303],[51.91114,4.47301],[51.91074,4.47332]],
  },
  {
    id: "w-roterdam-delfshaven-euromast",
    name: "Róterdam: de Delfshaven al Euromast por el Coolhaven",
    wiki: "Delfshaven",
    km: 2.06,
    visit: 55,
    desc: "Entre el molino De Distilleerketel, en el barrio histórico de Delfshaven, y el Euromast, una torre mirador, el paseo pasa por la Pelgrimvaderskerk, ligada a los Padres Peregrinos que zarparon desde allí, y por el Coolhaven.",
    tip: "Delfshaven es uno de los pocos rincones de la ciudad que sobrevivieron a los bombardeos de la Segunda Guerra Mundial y conserva un barrio del siglo XVII alrededor de dos canales.",
    desde: "Delfshaven",
    hasta: "Euromast",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[51.90522,4.44861],[51.90887,4.4488],[51.90955,4.44933],[51.90971,4.44984],[51.90916,4.45113],[51.90853,4.45592],[51.90971,4.46052],[51.90924,4.46298],[51.90697,4.46456],[51.90677,4.46486],[51.9069,4.46535],[51.90528,4.46653]],
    traza: [[51.90522,4.44861],[51.90887,4.4488],[51.90928,4.44909],[51.90943,4.4494],[51.90955,4.44933],[51.90971,4.44984],[51.90921,4.4509],[51.90916,4.45113],[51.90853,4.45592],[51.90855,4.4562],[51.90971,4.46052],[51.90972,4.46068],[51.90924,4.46298],[51.9084,4.46356],[51.9084,4.46368],[51.90832,4.46358],[51.90735,4.46423],[51.90721,4.46445],[51.90697,4.46456],[51.90681,4.46471],[51.90677,4.46486],[51.9069,4.46535],[51.90525,4.46639],[51.90528,4.46653]],
  },
];
