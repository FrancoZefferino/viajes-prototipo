// Paseos a pie de Bruselas. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/bruselas.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/bruselas.json.
export const PASEOS = [
  {
    id: "w-bruselas-manneken-pis-grand-place-mont-des-arts",
    name: "Bruselas: del Manneken Pis a la Grand-Place y al Mont des Arts",
    wiki: "Grand-Place",
    km: 1.33,
    visit: 35,
    desc: "El paseo une el Manneken Pis, una pequeña estatua de bronce, con el Mont des Arts, una plaza, por la Grand-Place, la plaza principal de Bruselas, y por las Galeries Royales Saint-Hubert, unos pasajes cubiertos.",
    tip: "En la parte más antigua de la ciudad puede haber adoquines irregulares: conviene llevar calzado resistente.",
    desde: "Manneken Pis",
    hasta: "Mont des Arts",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[50.84497,4.34995],[50.8464,4.35234],[50.84676,4.35243],[50.8472,4.35345],[50.84651,4.3545],[50.84681,4.35424],[50.84858,4.35577],[50.84765,4.35713],[50.84609,4.3564],[50.8456,4.3567],[50.84499,4.35653],[50.84419,4.35765]],
    traza: [[50.84497,4.34995],[50.84548,4.35077],[50.84552,4.3507],[50.84563,4.35086],[50.8461,4.35166],[50.8464,4.35234],[50.84676,4.35243],[50.8468,4.35286],[50.8472,4.35345],[50.84675,4.35441],[50.84666,4.35437],[50.84651,4.3545],[50.84666,4.35437],[50.84675,4.35441],[50.84681,4.35424],[50.84777,4.35496],[50.84858,4.35577],[50.84814,4.35644],[50.84799,4.35681],[50.84796,4.35675],[50.84765,4.35713],[50.84698,4.35665],[50.84609,4.3564],[50.84589,4.35646],[50.84583,4.35658],[50.84573,4.35657],[50.8456,4.3567],[50.84499,4.35653],[50.84479,4.35686],[50.84474,4.35679],[50.84419,4.35765]],
  },
  {
    id: "w-bruselas-place-royale-palais-de-justice-marolles",
    name: "Bruselas: de la Place Royale al Palais de Justice y las Marolles",
    wiki: "Palace_of_Justice,_Brussels",
    km: 1.47,
    visit: 40,
    desc: "Entre la Place Royale y la Place du Jeu de Balle, donde se hace el mercado de pulgas por el que son conocidas las Marolles, el paseo pasa por la Rue de la Régence, por la iglesia de Notre-Dame du Sablon y cerca del Palais de Justice.",
    tip: "Quien pase por el Sablon puede curiosear en las tiendas de antigüedades o hacer una pausa en alguno de sus cafés.",
    desde: "Place Royale",
    hasta: "Place du Jeu de Balle",
    fuentes: ["Wikivoyage"],
    path: [[50.84184,4.35886],[50.84188,4.35906],[50.83796,4.35327],[50.83754,4.35332],[50.83723,4.35287],[50.83776,4.3515],[50.83856,4.35024],[50.83679,4.34829],[50.83765,4.34602],[50.8374,4.34572]],
    traza: [[50.84184,4.35886],[50.84193,4.35898],[50.84188,4.35906],[50.84032,4.35691],[50.8403,4.35678],[50.8403,4.35685],[50.84026,4.35682],[50.83966,4.35597],[50.83962,4.3559],[50.83972,4.35572],[50.83878,4.35449],[50.83796,4.35327],[50.8379,4.3532],[50.83783,4.35333],[50.83774,4.35321],[50.83763,4.35334],[50.83754,4.35332],[50.83723,4.35287],[50.83752,4.35214],[50.8378,4.35163],[50.83776,4.3515],[50.83797,4.35112],[50.83808,4.35114],[50.83856,4.35024],[50.83808,4.34978],[50.83813,4.34967],[50.83769,4.34916],[50.83679,4.34829],[50.83735,4.3467],[50.83765,4.34602],[50.8374,4.34572]],
  },
];
