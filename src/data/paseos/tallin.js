// Paseos a pie de Tallin. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/tallin.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/tallin.json.
export const PASEOS = [
  {
    id: "w-tallin-puerta-viru-ayuntamiento-pikk-margarita",
    name: "La ciudad baja: de la puerta de Viru a Margarita la Gorda",
    wiki: "Tallinn_Old_Town",
    km: 1,
    visit: 25,
    desc: "Entre la puerta de Viru y la torre Margarita la Gorda: la plaza del ayuntamiento, la calle Pikk y la iglesia de San Olaf, de punta a punta por la ciudad baja.",
    tip: "La torre Margarita la Gorda, la más grande de las murallas, alberga el museo marítimo de Estonia.",
    desde: "Puerta de Viru",
    hasta: "Torre Margarita la Gorda",
    fuentes: ["Wikivoyage"],
    path: [[59.43658,24.75027],[59.43682,24.74742],[59.43674,24.74646],[59.43721,24.74485],[59.43764,24.74527],[59.43807,24.74508],[59.43908,24.74674],[59.44058,24.74782],[59.44142,24.74881],[59.4426,24.74929]],
    traza: [[59.43658,24.75027],[59.43682,24.74742],[59.43674,24.74646],[59.43687,24.7458],[59.43701,24.74582],[59.43721,24.74485],[59.43764,24.74527],[59.43807,24.74508],[59.43908,24.74674],[59.43971,24.7471],[59.44058,24.74782],[59.44142,24.74881],[59.4426,24.74929]],
  },
  {
    id: "w-tallin-toompea-catedrales-mirador-patkuli",
    name: "La colina de Toompea hasta el mirador Patkuli",
    wiki: "Toompea_Castle",
    km: 0.92,
    visit: 25,
    desc: "Entre la torre de artillería Kiek in de Kök y el mirador Patkuli, por Toompea: el castillo, la catedral de Alejandro Nevski, la de Santa María y el mirador Kohtuotsa.",
    tip: "El castillo de Toompea es la sede del Riigikogu, el parlamento de Estonia.",
    desde: "Torre Kiek in de Kök",
    hasta: "Mirador Patkuli",
    fuentes: ["Wikivoyage"],
    path: [[59.43456,24.74108],[59.4348,24.73919],[59.43585,24.73868],[59.436,24.73944],[59.43585,24.73868],[59.43679,24.73854],[59.43735,24.73859],[59.43724,24.7398],[59.43773,24.74221],[59.43778,24.74139],[59.43816,24.74163],[59.43858,24.74102]],
    traza: [[59.43456,24.74108],[59.4348,24.73919],[59.43505,24.7392],[59.43585,24.73868],[59.436,24.73944],[59.43585,24.73868],[59.43679,24.73854],[59.43735,24.73859],[59.43724,24.7398],[59.43737,24.73993],[59.43734,24.74016],[59.43778,24.74139],[59.43773,24.74165],[59.4378,24.7417],[59.43773,24.74221],[59.4378,24.7417],[59.43773,24.74165],[59.43778,24.74139],[59.43816,24.74163],[59.43818,24.74084],[59.43858,24.74102]],
  },
];
