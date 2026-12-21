// Paseos a pie de Dresde. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/dresde.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/dresde.json.
export const PASEOS = [
  {
    id: "w-dresde-kreuzkirche-frauenkirche-semperoper",
    name: "Dresde: de la Kreuzkirche a la Frauenkirche y la Semperoper",
    wiki: "Frauenkirche,_Dresden",
    km: 1.11,
    visit: 30,
    desc: "El paseo sale de la Kreuzkirche, junto al Altmarkt, llega a la Frauenkirche, reconstruida después de la guerra, sigue por el casco antiguo junto a la Hofkirche y al Residenzschloss, y termina en la Semperoper, la ópera de Dresde.",
    tip: "La Frauenkirche, reconstruida y terminada en 2005, es el monumento más famoso de Dresde.",
    desde: "Kreuzkirche",
    hasta: "Semperoper",
    fuentes: ["Wikivoyage"],
    path: [[51.04894,13.73922],[51.04875,13.74003],[51.05055,13.74089],[51.05107,13.74064],[51.05164,13.74163],[51.05161,13.74198],[51.05233,13.742],[51.05255,13.7397],[51.05332,13.73785],[51.05317,13.73673],[51.05415,13.73556],[51.05427,13.73569]],
    traza: [[51.04894,13.73922],[51.04898,13.73923],[51.04892,13.73966],[51.04875,13.74003],[51.04924,13.74039],[51.04981,13.74063],[51.05005,13.74071],[51.05014,13.74058],[51.05045,13.74069],[51.05055,13.74089],[51.05068,13.74075],[51.05072,13.74083],[51.05107,13.74064],[51.05164,13.74163],[51.05161,13.74198],[51.05182,13.74206],[51.05233,13.742],[51.05227,13.74126],[51.05255,13.7397],[51.05332,13.73785],[51.05315,13.73715],[51.05317,13.73673],[51.05355,13.7365],[51.0538,13.73605],[51.05393,13.73602],[51.05396,13.73576],[51.05415,13.73556],[51.05427,13.73569]],
  },
];
