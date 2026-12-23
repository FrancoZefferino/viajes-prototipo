// Paseos a pie de Stratford-upon-Avon. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/stratford.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/stratford.json.
export const PASEOS = [
  {
    id: "w-stratford-casa-natal-santisima-trinidad",
    name: "La ruta de Shakespeare: de su casa natal a su tumba",
    wiki: "Shakespeare's_Birthplace",
    km: 1.04,
    visit: 25,
    desc: "Entre la casa natal de Shakespeare y la iglesia de la Santísima Trinidad, donde está enterrado: Harvard House, New Place, la capilla del gremio y Hall's Croft.",
    tip: "Hall's Croft fue la casa de Susanna, hija de Shakespeare, y su marido médico; en la iglesia están las tumbas del dramaturgo y su familia.",
    desde: "Casa natal de Shakespeare",
    hasta: "Iglesia de la Santísima Trinidad",
    fuentes: ["Wikivoyage"],
    path: [[52.19381,-1.70815],[52.19296,-1.7068],[52.19289,-1.70643],[52.19263,-1.70646],[52.19066,-1.70779],[52.18919,-1.70965],[52.18765,-1.70766],[52.18698,-1.70763],[52.18643,-1.7079],[52.18635,-1.70752]],
    traza: [[52.19381,-1.70815],[52.19296,-1.7068],[52.19289,-1.70643],[52.19278,-1.70656],[52.19263,-1.70646],[52.19212,-1.70673],[52.19211,-1.70666],[52.1916,-1.70707],[52.19157,-1.70702],[52.19101,-1.70747],[52.19068,-1.70786],[52.19066,-1.70779],[52.18968,-1.70908],[52.1897,-1.70913],[52.18919,-1.70965],[52.18765,-1.70766],[52.18734,-1.70757],[52.18698,-1.70763],[52.18643,-1.7079],[52.18635,-1.70752]],
  },
  {
    id: "w-stratford-trinidad-avon-puente-clopton",
    name: "Junto al Avon: de la Santísima Trinidad al puente Tramway",
    wiki: "Royal_Shakespeare_Theatre",
    km: 0.89,
    visit: 25,
    desc: "Entre la iglesia de la Santísima Trinidad y el puente peatonal Tramway, junto al puente Clopton, por la orilla del Avon, pasando por los teatros Royal Shakespeare y Swan.",
    tip: "Si podés, andá a ver una obra de Shakespeare en el Royal Shakespeare Theatre, aunque en la escuela te hayan aburrido.",
    desde: "Iglesia de la Santísima Trinidad",
    hasta: "Puente Tramway",
    fuentes: ["Wikivoyage"],
    path: [[52.18635,-1.70752],[52.18628,-1.70705],[52.18645,-1.7068],[52.18777,-1.70683],[52.19085,-1.7044],[52.19102,-1.70399],[52.1908,-1.70322],[52.19123,-1.70238],[52.19149,-1.70258],[52.19135,-1.70226],[52.19157,-1.70206],[52.1915,-1.70175]],
    traza: [[52.18635,-1.70752],[52.18628,-1.70705],[52.18645,-1.7068],[52.1873,-1.70669],[52.18734,-1.70684],[52.18777,-1.70683],[52.18844,-1.70633],[52.18885,-1.70617],[52.18917,-1.70578],[52.18925,-1.70582],[52.1898,-1.70515],[52.19044,-1.70471],[52.19044,-1.70462],[52.19085,-1.7044],[52.19088,-1.70422],[52.19098,-1.70417],[52.19094,-1.70406],[52.19102,-1.70399],[52.1908,-1.70322],[52.19123,-1.70238],[52.19131,-1.70232],[52.19149,-1.70258],[52.19135,-1.70226],[52.19157,-1.70206],[52.19156,-1.7018],[52.1915,-1.70175]],
  },
];
