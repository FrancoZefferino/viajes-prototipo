// Paseos a pie de Tampere. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/tampere.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/tampere.json.
export const PASEOS = [
  {
    id: "w-tampere-laukontori-mercado-catedral",
    name: "De Laukontori a la catedral cruzando los rápidos",
    wiki: "Tampere_Cathedral",
    km: 1.53,
    visit: 40,
    desc: "Entre la plaza Laukontori y la catedral de Tampere: el mercado cubierto de 1901, la plaza central Keskustori y el puente sobre los rápidos de Tammerkoski.",
    tip: "La catedral, de estilo romántico nacional y obra de Lars Sonck, guarda los famosos y macabros frescos de Hugo Simberg.",
    desde: "Laukontori",
    hasta: "Catedral de Tampere",
    fuentes: ["Wikivoyage"],
    path: [[61.49499,23.75982],[61.49527,23.7606],[61.49756,23.75994],[61.49757,23.75858],[61.49722,23.76116],[61.49775,23.76181],[61.49813,23.76586],[61.49906,23.76555],[61.49933,23.76673],[61.50108,23.76747],[61.50139,23.76893],[61.50244,23.76879]],
    traza: [[61.49499,23.75982],[61.49516,23.75976],[61.49513,23.75999],[61.4952,23.76005],[61.49527,23.7606],[61.49655,23.76011],[61.49666,23.7601],[61.49668,23.76021],[61.49756,23.75994],[61.49751,23.75922],[61.49756,23.75921],[61.49752,23.75869],[61.49757,23.75858],[61.49752,23.75869],[61.49756,23.75921],[61.49751,23.75922],[61.4976,23.76071],[61.49725,23.76083],[61.49722,23.76116],[61.49732,23.76182],[61.49766,23.76172],[61.49775,23.76181],[61.49786,23.76307],[61.49793,23.76305],[61.49813,23.76586],[61.49906,23.76555],[61.49911,23.7656],[61.49918,23.76654],[61.49932,23.7665],[61.49933,23.76673],[61.50024,23.76655],[61.50026,23.76672],[61.50042,23.76666],[61.50087,23.76736],[61.50092,23.76756],[61.50108,23.76747],[61.5011,23.76775],[61.50117,23.76773],[61.50133,23.76826],[61.50139,23.76893],[61.50242,23.76864],[61.50244,23.76879]],
  },
  {
    id: "w-tampere-finlayson-parque-nasi",
    name: "De la fábrica Finlayson a la torre Näsinneula",
    wiki: "Finlayson_industrial_area",
    km: 1.34,
    visit: 35,
    desc: "Entre las antiguas fábricas de Finlayson y la torre Näsinneula: la iglesia de ladrillo rojo de la fábrica y el parque sobre el lago Näsijärvi, al norte del centro.",
    tip: "Las fábricas de Finlayson nacieron de una hilandería que el escocés James Finlayson fundó en 1820.",
    desde: "Finlayson",
    hasta: "Torre Näsinneula",
    fuentes: ["Wikivoyage"],
    path: [[61.50149,23.76031],[61.50126,23.75985],[61.50203,23.75847],[61.50183,23.75589],[61.50253,23.75552],[61.50297,23.7538],[61.50352,23.75337],[61.50359,23.75213],[61.50403,23.75174],[61.503,23.74831],[61.50305,23.74739],[61.50515,23.74315]],
    traza: [[61.50149,23.76031],[61.50129,23.76033],[61.50126,23.75985],[61.50164,23.75969],[61.50173,23.75932],[61.50169,23.75859],[61.50203,23.75847],[61.50183,23.75589],[61.50191,23.75587],[61.5019,23.75576],[61.50253,23.75552],[61.50297,23.7538],[61.50337,23.75382],[61.50352,23.75337],[61.50356,23.75294],[61.50351,23.75244],[61.50359,23.75213],[61.5038,23.75184],[61.50403,23.75174],[61.50396,23.75173],[61.50379,23.75135],[61.50391,23.75074],[61.50371,23.75026],[61.50366,23.74997],[61.50357,23.74992],[61.50315,23.74885],[61.503,23.74831],[61.50305,23.74739],[61.50348,23.74689],[61.5035,23.74646],[61.50363,23.7462],[61.50463,23.74442],[61.50479,23.74438],[61.50506,23.74352],[61.5051,23.74314],[61.50515,23.74315]],
  },
];
