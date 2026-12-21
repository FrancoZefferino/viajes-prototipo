// Paseos a pie de Toulouse. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/toulouse.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/toulouse.json.
export const PASEOS = [
  {
    id: "w-toulouse-sernin-taur-capitole-daurade",
    name: "Toulouse: de Saint-Sernin al Capitole y la Daurade por la Rue du Taur",
    wiki: "Basilica_of_Saint-Sernin,_Toulouse",
    km: 1.36,
    visit: 35,
    desc: "Entre la basílica de Saint-Sernin, con el Musée Saint-Raymond, y Notre-Dame de la Daurade, el paseo pasa por la Rue du Taur, la Place du Capitole, con el Capitole, y la Rue Saint-Rome.",
    tip: "El Capitole alberga el ayuntamiento y el teatro principal de la ciudad.",
    desde: "Basílica de Saint-Sernin",
    hasta: "Notre-Dame de la Daurade",
    fuentes: ["Wikivoyage"],
    path: [[43.60855,1.44185],[43.60823,1.4412],[43.60784,1.44148],[43.60792,1.44193],[43.60406,1.44289],[43.60427,1.44318],[43.60394,1.44312],[43.604,1.44346],[43.60205,1.44354],[43.602,1.44275],[43.60142,1.44223],[43.60105,1.43971]],
    traza: [[43.60855,1.44185],[43.60828,1.44121],[43.60823,1.4412],[43.60784,1.44148],[43.60792,1.44193],[43.60643,1.44247],[43.60413,1.44303],[43.60411,1.44288],[43.60406,1.44289],[43.60394,1.44312],[43.60426,1.44305],[43.60427,1.44318],[43.60426,1.44305],[43.60394,1.44312],[43.604,1.44346],[43.60389,1.44348],[43.60387,1.44329],[43.60267,1.44353],[43.60205,1.44354],[43.602,1.44275],[43.60184,1.44274],[43.60156,1.44227],[43.60142,1.44223],[43.60128,1.44119],[43.60128,1.43976],[43.60115,1.43957],[43.60105,1.43971]],
  },
  {
    id: "w-toulouse-pont-neuf-assezat-augustins-rue-de-metz",
    name: "Toulouse: del Pont Neuf a la Rue de Metz por Assézat y los Augustins",
    wiki: "Musée_des_Augustins",
    km: 1.22,
    visit: 30,
    desc: "Entre el Pont Neuf y la Rue de Metz, junto a la catedral de Saint-Étienne, el paseo pasa por el Hôtel d'Assézat y por el Musée des Augustins.",
    tip: "El Musée des Augustins rodea dos claustros muy agradables.",
    desde: "Pont Neuf",
    hasta: "Rue de Metz",
    fuentes: ["Wikivoyage"],
    path: [[43.59935,1.43904],[43.60007,1.44213],[43.60039,1.44217],[43.60039,1.44202],[43.60039,1.44217],[43.60009,1.44226],[43.6005,1.44376],[43.60054,1.44569],[43.601,1.44568],[43.60054,1.44569],[43.60062,1.45076],[43.60052,1.45121]],
    traza: [[43.59935,1.43904],[43.59959,1.44036],[43.59968,1.44042],[43.60007,1.44213],[43.60039,1.44217],[43.60039,1.44202],[43.60039,1.44217],[43.60014,1.44213],[43.60009,1.44226],[43.60042,1.44377],[43.6005,1.44376],[43.60059,1.44508],[43.6005,1.44508],[43.60054,1.44569],[43.601,1.44568],[43.60054,1.44569],[43.6006,1.44699],[43.60054,1.44726],[43.60062,1.45076],[43.60052,1.45121]],
  },
];
