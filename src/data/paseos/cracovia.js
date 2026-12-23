// Paseos a pie de Cracovia. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/cracovia.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/cracovia.json.
export const PASEOS = [
  {
    id: "w-cracovia-barbacana-plaza-wawel",
    name: "De la Barbacana al Wawel por el casco antiguo",
    wiki: "Kraków_Old_Town",
    km: 1.46,
    visit: 40,
    desc: "Entre la Barbacana y la colina de Wawel, a través de la ciudad vieja: la puerta de San Florián, la calle Floriańska, la plaza del mercado y la calle Grodzka.",
    tip: "En la torre de Santa María suena cada hora el hejnał, un toque de trompeta que se corta: según la leyenda, por el trompetista abatido al dar la alarma.",
    desde: "Barbacana de Cracovia",
    hasta: "Pie del Wawel",
    fuentes: ["Wikivoyage"],
    path: [[50.06569,19.94179],[50.06543,19.94211],[50.06503,19.94151],[50.06202,19.9392],[50.06201,19.93888],[50.06051,19.93768],[50.0554,19.93833],[50.05558,19.9361],[50.05546,19.93557]],
    traza: [[50.06569,19.94179],[50.06553,19.9421],[50.06543,19.94211],[50.06503,19.94151],[50.0648,19.94142],[50.0648,19.94133],[50.06463,19.94119],[50.06202,19.9392],[50.06201,19.93888],[50.06051,19.93768],[50.0554,19.93833],[50.05538,19.93798],[50.05543,19.93795],[50.05545,19.93774],[50.05548,19.93671],[50.05558,19.9361],[50.05551,19.93607],[50.05546,19.93557]],
  },
  {
    id: "w-cracovia-kazimierz-wolnica-szeroka",
    name: "Kazimierz, el antiguo barrio judío",
    wiki: "Kazimierz",
    km: 1.13,
    visit: 30,
    desc: "Entre la plaza Wolnica y la calle Szeroka, por Kazimierz: el Plac Nowy, la sinagoga del Templo, la sinagoga Remuh con su viejo cementerio y la Sinagoga Vieja.",
    tip: "Antes de la Segunda Guerra Mundial, Kazimierz era el barrio judío de Cracovia.",
    desde: "Plaza Wolnica",
    hasta: "Calle Szeroka",
    fuentes: ["Wikivoyage"],
    path: [[50.04918,19.94449],[50.05047,19.94407],[50.0509,19.94578],[50.05149,19.94544],[50.05135,19.94466],[50.05178,19.94448],[50.05212,19.94506],[50.05301,19.94422],[50.05274,19.94427],[50.05328,19.94711],[50.05273,19.94791],[50.05179,19.94817]],
    traza: [[50.04918,19.94449],[50.04938,19.94455],[50.05047,19.94407],[50.0509,19.94578],[50.05149,19.94544],[50.05135,19.94466],[50.05178,19.94448],[50.05212,19.94506],[50.0527,19.94471],[50.05272,19.94478],[50.05278,19.94475],[50.05266,19.94426],[50.05286,19.94414],[50.05301,19.94422],[50.0529,19.94414],[50.05274,19.94427],[50.05319,19.9461],[50.05323,19.94632],[50.05311,19.9464],[50.05328,19.94711],[50.053,19.94762],[50.05273,19.94791],[50.0527,19.94779],[50.05179,19.94817]],
  },
];
