// Paseos a pie de Trondheim. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/trondheim.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/trondheim.json.
export const PASEOS = [
  {
    id: "w-trondheim-stiftsgarden-nidaros-bakklandet",
    name: "De Stiftsgården a Bakklandet por la catedral de Nidaros",
    wiki: "Nidaros_Cathedral",
    km: 1.04,
    visit: 25,
    desc: "Entre Stiftsgården y Bakklandet: la plaza Torvet, Munkegata, la catedral gótica de Nidaros, el puente viejo Gamle Bybro y las casas de madera del barrio.",
    tip: "Según la leyenda, la catedral de Nidaros se levantó sobre la tumba de san Olaf; es la única gran catedral gótica de Noruega.",
    desde: "Stiftsgården",
    hasta: "Bakklandet",
    fuentes: ["Wikivoyage"],
    path: [[63.43164,10.39446],[63.43006,10.39528],[63.42897,10.39621],[63.42787,10.39675],[63.42771,10.39657],[63.428,10.39972],[63.42835,10.3999],[63.42838,10.40025],[63.42806,10.40295],[63.42876,10.4032],[63.42947,10.40397],[63.42963,10.40457]],
    traza: [[63.43164,10.39446],[63.4306,10.39499],[63.43053,10.39527],[63.43039,10.3951],[63.43006,10.39528],[63.43005,10.39552],[63.42897,10.39621],[63.42787,10.39675],[63.42784,10.3965],[63.42771,10.39657],[63.428,10.39972],[63.42835,10.3999],[63.42832,10.40008],[63.42838,10.40025],[63.42806,10.40295],[63.42876,10.4032],[63.42947,10.40397],[63.42947,10.40413],[63.42963,10.40457]],
  },
  {
    id: "w-trondheim-torvet-rockheim",
    name: "De la plaza Torvet al museo de música Rockheim",
    wiki: "Rockheim",
    km: 1.2,
    visit: 30,
    desc: "Entre la plaza Torvet y el museo Rockheim, en los muelles de Brattøra: Stiftsgården, las calles del centro, el paso sobre las vías y la orilla del fiordo.",
    tip: "Rockheim recorre la historia de la música moderna de Noruega con muchas instalaciones interactivas y tiene un café panorámico.",
    desde: "Plaza Torvet",
    hasta: "Rockheim",
    fuentes: ["Wikivoyage"],
    path: [[63.4306,10.39499],[63.43187,10.39433],[63.43229,10.39438],[63.43235,10.39523],[63.43314,10.39515],[63.43315,10.39561],[63.43364,10.39646],[63.43366,10.39708],[63.43438,10.39697],[63.43461,10.39994],[63.43809,10.39913],[63.43877,10.40047]],
    traza: [[63.4306,10.39499],[63.43187,10.39433],[63.43188,10.39457],[63.43229,10.39438],[63.43235,10.39523],[63.43314,10.39515],[63.43315,10.39561],[63.4333,10.39559],[63.43338,10.39607],[63.43364,10.39646],[63.43366,10.39708],[63.43438,10.39697],[63.43461,10.39994],[63.4357,10.39986],[63.43605,10.39976],[63.43606,10.39957],[63.43672,10.39968],[63.43716,10.3994],[63.43765,10.3994],[63.43809,10.39913],[63.43835,10.39978],[63.43843,10.39963],[63.43877,10.40047]],
  },
];
