// Paseos a pie de Milán. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/milan.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/milan.json.
export const PASEOS = [
  {
    id: "w-milan-duomo-scala-brera",
    name: "Del Duomo a La Scala y a Brera, por la Galleria Vittorio Emanuele II",
    wiki: "Milan_Cathedral",
    km: 1.51,
    visit: 40,
    desc: "Del Duomo, por la galería comercial del siglo XIX, a la Piazza della Scala, y de ahí por la Via Manzoni, con el Museo Poldi Pezzoli, hasta la Pinacoteca de Brera.",
    tip: "La Piazza della Scala, pegada a la galería, es un buen lugar para sacar fotos.",
    desde: "Catedral de Milán",
    hasta: "Pinacoteca de Brera",
    fuentes: ["Wikivoyage"],
    path: [[45.46375,9.19058],[45.46464,9.18999],[45.46656,9.19004],[45.46732,9.18878],[45.46719,9.18953],[45.46863,9.19155],[45.46821,9.19093],[45.46865,9.19006],[45.4693,9.18995],[45.46922,9.18824],[45.47095,9.18765],[45.47196,9.18782]],
    traza: [[45.46375,9.19058],[45.46375,9.19026],[45.46464,9.19027],[45.46464,9.18999],[45.46656,9.19004],[45.46701,9.1893],[45.46704,9.18934],[45.46732,9.18878],[45.46713,9.18917],[45.46729,9.18938],[45.46719,9.18953],[45.4683,9.1908],[45.46821,9.19093],[45.46869,9.19138],[45.46863,9.19155],[45.46869,9.19138],[45.46821,9.19093],[45.46865,9.19006],[45.4693,9.18995],[45.46915,9.18838],[45.46921,9.18836],[45.46922,9.18824],[45.47095,9.18765],[45.47156,9.18776],[45.47194,9.18769],[45.47196,9.18782]],
  },
  {
    id: "w-milan-via-dante-castillo-arco",
    name: "Por la Via Dante al Castillo Sforzesco y al Arco della Pace",
    wiki: "Sforza_Castle",
    km: 1.96,
    visit: 50,
    desc: "Desde la pequeña Piazza dei Mercanti, por la Piazza Cordusio y la peatonal Via Dante, al Castillo Sforzesco, y de ahí hasta el Arco della Pace, al otro lado del Parque Sempione.",
    tip: "La Via Dante termina frente al castillo: conviene dejar un rato para mirar el patio y sus museos.",
    desde: "Piazza dei Mercanti",
    hasta: "Arco della Pace",
    fuentes: ["Wikivoyage"],
    path: [[45.46463,9.18768],[45.46464,9.1871],[45.46794,9.18267],[45.46839,9.18289],[45.46918,9.1814],[45.47008,9.1819],[45.47082,9.18167],[45.47286,9.17871],[45.47439,9.17742],[45.47522,9.1754],[45.47536,9.17357],[45.4758,9.17227]],
    traza: [[45.46463,9.18768],[45.46476,9.18736],[45.4646,9.18717],[45.46464,9.1871],[45.466,9.18536],[45.46604,9.18515],[45.46794,9.18267],[45.46818,9.18288],[45.46828,9.18282],[45.46839,9.18289],[45.46849,9.18263],[45.46864,9.18249],[45.46864,9.18222],[45.46903,9.18175],[45.46918,9.1814],[45.46958,9.18174],[45.47008,9.1819],[45.47059,9.18182],[45.47082,9.18167],[45.47235,9.17963],[45.47241,9.17945],[45.47257,9.1794],[45.47286,9.17871],[45.47356,9.1783],[45.47439,9.17742],[45.47454,9.17721],[45.47489,9.17642],[45.47522,9.1754],[45.47542,9.17424],[45.47543,9.1736],[45.47536,9.17357],[45.47568,9.17276],[45.47591,9.17253],[45.4758,9.17227]],
  },
  {
    id: "w-milan-san-maurizio-san-lorenzo",
    name: "De San Maurizio a San Lorenzo, por la basílica de San Ambrosio",
    wiki: "Basilica_of_San_Lorenzo,_Milan",
    km: 1.8,
    visit: 45,
    desc: "Un paseo por el Milán más antiguo: de la iglesia de San Maurizio, cubierta de frescos del Renacimiento, a la basílica de San Ambrosio y de ahí a la basílica de San Lorenzo y sus columnas romanas.",
    tip: "La basílica de San Lorenzo es famosa por su patio, con las columnas romanas enfrente: vale la pena mirarlas con calma.",
    desde: "San Maurizio al Monastero Maggiore",
    hasta: "Columnas de San Lorenzo",
    fuentes: ["Wikivoyage"],
    path: [[45.46566,9.17892],[45.4657,9.17807],[45.4653,9.17783],[45.46397,9.17526],[45.46211,9.17451],[45.46142,9.17485],[45.46081,9.17636],[45.46007,9.17685],[45.45902,9.17832],[45.45873,9.17804],[45.45748,9.18085],[45.45406,9.18045]],
    traza: [[45.46566,9.17892],[45.4657,9.17807],[45.46562,9.17798],[45.46546,9.17801],[45.4653,9.17783],[45.46426,9.17563],[45.46421,9.17568],[45.46418,9.17558],[45.46408,9.17558],[45.46408,9.17541],[45.46397,9.17526],[45.46211,9.17451],[45.46175,9.17457],[45.46142,9.17485],[45.46106,9.17551],[45.46081,9.17636],[45.46057,9.17646],[45.46015,9.17688],[45.46007,9.17685],[45.45976,9.17745],[45.45968,9.17735],[45.45941,9.17782],[45.45916,9.17804],[45.45918,9.17809],[45.45902,9.17832],[45.4588,9.17801],[45.45873,9.17804],[45.45781,9.18007],[45.4579,9.18017],[45.45773,9.18055],[45.45764,9.18046],[45.45748,9.18085],[45.45699,9.18084],[45.45424,9.1804],[45.45422,9.18047],[45.45406,9.18045]],
  },
];
