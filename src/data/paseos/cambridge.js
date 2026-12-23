// Paseos a pie de Cambridge. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/cambridge.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/cambridge.json.
export const PASEOS = [
  {
    id: "w-cambridge-colleges-kings-backs",
    name: "Los colleges: de la Iglesia Redonda a The Backs",
    wiki: "King's_College_Chapel,_Cambridge",
    km: 1.75,
    visit: 45,
    desc: "Entre la Iglesia Redonda y los puentes de The Backs, por las calles de los colleges: St John's, Trinity Street, la capilla del King's College y el Puente Matemático de Queens'.",
    tip: "Del Puente Matemático se cuenta que lo diseñó Isaac Newton sin usar clavos, pero es un mito; The Backs son los jardines junto al río, detrás de los colleges.",
    desde: "Iglesia Redonda",
    hasta: "Garret Hostel Lane",
    fuentes: ["Wikivoyage"],
    path: [[52.20837,0.11859],[52.20769,0.11797],[52.2066,0.11826],[52.20426,0.11761],[52.2024,0.11781],[52.20211,0.11581],[52.20141,0.11464],[52.20131,0.11412],[52.20191,0.11247],[52.20575,0.11144],[52.20575,0.11365],[52.20596,0.11424]],
    traza: [[52.20837,0.11859],[52.20841,0.11852],[52.20807,0.11816],[52.20769,0.11797],[52.2066,0.11826],[52.20563,0.11796],[52.20547,0.11783],[52.20426,0.11761],[52.20324,0.11757],[52.2024,0.11781],[52.20211,0.11581],[52.20173,0.11498],[52.20141,0.11464],[52.20132,0.11439],[52.20131,0.11412],[52.20148,0.11348],[52.20191,0.11247],[52.20325,0.11194],[52.20324,0.11209],[52.20484,0.11159],[52.20575,0.11144],[52.20575,0.11365],[52.20596,0.11424]],
  },
  {
    id: "w-cambridge-cam-jesus-green-midsummer",
    name: "Por la orilla del Cam: de Magdalene Bridge al Museo de Tecnología",
    wiki: "Jesus_Green",
    km: 2.43,
    visit: 65,
    desc: "Entre el Magdalene Bridge y el Museo de Tecnología de Cambridge, por la orilla del río Cam: Jesus Green, la esclusa de Jesus Lock y la pradera de Midsummer Common.",
    tip: "El Museo de Tecnología ocupa la antigua estación de bombeo de aguas residuales de la ciudad y conserva máquinas de vapor y de gas que funcionan.",
    desde: "Magdalene Bridge",
    hasta: "Museo de Tecnología",
    fuentes: ["Wikivoyage"],
    path: [[52.20989,0.11647],[52.21167,0.11834],[52.21276,0.12077],[52.21152,0.12448],[52.21216,0.12802],[52.21277,0.1287],[52.21113,0.13066],[52.21081,0.13428],[52.21018,0.13455],[52.21106,0.13718],[52.21143,0.14105],[52.21279,0.14274]],
    traza: [[52.20989,0.11647],[52.20976,0.11669],[52.21009,0.11714],[52.21167,0.11834],[52.21173,0.11854],[52.21171,0.11873],[52.21188,0.11886],[52.21218,0.11945],[52.21267,0.12094],[52.21267,0.12084],[52.21276,0.12077],[52.21267,0.12084],[52.21267,0.12094],[52.21262,0.1208],[52.21152,0.12448],[52.21211,0.12644],[52.21225,0.12777],[52.21216,0.12802],[52.21264,0.12864],[52.21277,0.1287],[52.21251,0.12854],[52.21164,0.12964],[52.21113,0.13066],[52.21077,0.13176],[52.21063,0.13268],[52.21091,0.13281],[52.21082,0.13351],[52.21081,0.13428],[52.21025,0.13445],[52.21018,0.13455],[52.21023,0.13469],[52.21029,0.13468],[52.21048,0.13592],[52.21066,0.13636],[52.21082,0.13652],[52.21106,0.13718],[52.21101,0.1373],[52.21109,0.13788],[52.21099,0.13892],[52.21102,0.13954],[52.21143,0.14105],[52.21183,0.14178],[52.21226,0.1423],[52.21279,0.14274]],
  },
];
