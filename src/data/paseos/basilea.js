// Paseos a pie de Basilea. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/basilea.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/basilea.json.
export const PASEOS = [
  {
    id: "w-basilea-schifflande-munsterplatz-papiermuhle",
    name: "Basilea: de la Schifflände al Münsterplatz y al Molino de Papel",
    wiki: "Basel_Minster",
    km: 1.51,
    visit: 40,
    desc: "Entre la Schifflände y el Molino de Papel de Basilea, el paseo pasa por el Museo de Historia Natural y por el Münsterplatz, con la catedral y el Museo de las Culturas.",
    tip: "Al pie de la catedral hay un pequeño transbordador que cruza el Rin colgado de un cable de acero, movido en silencio por la corriente.",
    desde: "Schifflände",
    hasta: "Molino de Papel",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[47.55971,7.5885],[47.55955,7.5884],[47.55746,7.5909],[47.55611,7.59197],[47.55603,7.59246],[47.55478,7.59439],[47.55488,7.59469],[47.55455,7.59701],[47.55473,7.59943],[47.55511,7.60036],[47.55525,7.60366],[47.55504,7.604]],
    traza: [[47.55971,7.5885],[47.55955,7.5884],[47.55951,7.58852],[47.55863,7.58943],[47.55746,7.5909],[47.55686,7.59127],[47.55611,7.59197],[47.55603,7.59246],[47.55514,7.59358],[47.55478,7.59439],[47.55488,7.59469],[47.55471,7.59513],[47.55455,7.59701],[47.55465,7.5976],[47.55473,7.59943],[47.55493,7.60016],[47.555,7.60013],[47.55511,7.60036],[47.5551,7.60108],[47.55525,7.60366],[47.5551,7.60369],[47.55517,7.60399],[47.55504,7.604]],
  },
  {
    id: "w-basilea-spalentor-ayuntamiento-fasnachtsbrunnen",
    name: "Basilea: del Spalentor al Ayuntamiento y la Fasnachtsbrunnen",
    wiki: "Basel_Town_Hall",
    km: 1.31,
    visit: 35,
    desc: "Entre el Spalentor, una de las puertas que se conservan de la antigua muralla, y la Fasnachtsbrunnen, la fuente de Jean Tinguely, el paseo pasa por el casco antiguo y por el Ayuntamiento, un palacio renacentista.",
    tip: "El Ayuntamiento todavía está en funciones oficiales, pero se puede entrar a su patio.",
    desde: "Spalentor",
    hasta: "Fasnachtsbrunnen",
    fuentes: ["Wikivoyage"],
    path: [[47.55813,7.58141],[47.55745,7.58252],[47.55677,7.58517],[47.557,7.58613],[47.55757,7.58676],[47.5578,7.58829],[47.55812,7.58803],[47.55823,7.58835],[47.55812,7.58803],[47.5578,7.58829],[47.55466,7.59149],[47.55379,7.59054]],
    traza: [[47.55813,7.58141],[47.55804,7.58155],[47.55784,7.58165],[47.55745,7.58252],[47.55695,7.58455],[47.55677,7.58497],[47.55677,7.58517],[47.557,7.58613],[47.55757,7.58676],[47.55747,7.58681],[47.55769,7.58797],[47.5578,7.58829],[47.55812,7.58803],[47.55823,7.58835],[47.55812,7.58803],[47.5578,7.58829],[47.55692,7.58934],[47.55601,7.59022],[47.55529,7.59079],[47.55466,7.59149],[47.55452,7.59103],[47.55426,7.59107],[47.55417,7.59067],[47.55379,7.59054]],
  },
  {
    id: "w-basilea-mittlere-brucke-museo-tinguely",
    name: "Basilea: de la Mittlere Brücke al Museo Tinguely por el Rin",
    wiki: "Museum_Tinguely",
    km: 2.11,
    visit: 55,
    desc: "Entre la Mittlere Brücke y el Museo Tinguely, obra de Mario Botta con esculturas mecánicas de Jean Tinguely, el paseo recorre la ribera de Kleinbasel, junto al agua.",
    tip: "Además de las obras de Tinguely, el museo muestra trabajos de otros artistas cinéticos.",
    desde: "Mittlere Brücke",
    hasta: "Museo Tinguely",
    fuentes: ["Wikivoyage"],
    path: [[47.55998,7.58803],[47.55972,7.5887],[47.56069,7.59063],[47.5589,7.59313],[47.55774,7.59547],[47.55711,7.59737],[47.55694,7.59942],[47.55701,7.60232],[47.55729,7.60514],[47.55745,7.60529],[47.55865,7.61179],[47.55908,7.61208]],
    traza: [[47.55998,7.58803],[47.55971,7.5885],[47.55972,7.5887],[47.56069,7.59063],[47.56046,7.59089],[47.56049,7.59096],[47.56036,7.59117],[47.55998,7.59162],[47.55998,7.59173],[47.55952,7.59231],[47.55896,7.59319],[47.5589,7.59313],[47.55827,7.5943],[47.55774,7.59547],[47.55711,7.59737],[47.55694,7.59942],[47.55701,7.60232],[47.55707,7.60234],[47.55719,7.6036],[47.55713,7.60361],[47.55729,7.60514],[47.55736,7.60527],[47.55745,7.60529],[47.55755,7.60617],[47.55815,7.60936],[47.55823,7.60935],[47.55829,7.60995],[47.55865,7.61179],[47.55874,7.61198],[47.55897,7.61185],[47.55908,7.61208]],
  },
];
