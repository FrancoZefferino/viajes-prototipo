// Paseos a pie de Tromsø. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/tromso.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/tromso.json.
export const PASEOS = [
  {
    id: "w-tromso-polaria-storgata-museo-polar",
    name: "Del Polaria al Museo Polar por la calle principal",
    wiki: "Tromsø_Cathedral",
    km: 1.3,
    visit: 40,
    desc: "Entre Polaria y el Museo Polar, por el centro de Tromsø: la catedral de madera, la peatonal Storgata, el Perspektivet Museum y los almacenes del puerto.",
    tip: "La catedral luterana, de 1861, es la catedral protestante más al norte del mundo y una de las grandes iglesias de madera de Noruega.",
    desde: "Polaria",
    hasta: "Museo Polar",
    fuentes: ["Wikivoyage"],
    path: [[69.64403,18.94878],[69.64422,18.94907],[69.6446,18.94788],[69.6461,18.95177],[69.6469,18.953],[69.65248,18.95905],[69.65224,18.96047],[69.65207,18.9603],[69.65182,18.96137],[69.65198,18.96303],[69.65221,18.96303]],
    traza: [[69.64403,18.94878],[69.64407,18.94868],[69.64422,18.94907],[69.6446,18.94788],[69.6461,18.95177],[69.6469,18.953],[69.64858,18.95496],[69.64879,18.95502],[69.65248,18.95905],[69.65237,18.95998],[69.65229,18.96011],[69.65224,18.96047],[69.65207,18.9603],[69.65198,18.96109],[69.65182,18.96137],[69.65198,18.96303],[69.65221,18.96303]],
  },
  {
    id: "w-tromso-centro-puente-catedral-artico",
    name: "Cruzar el puente hasta la Catedral del Ártico",
    wiki: "Arctic_Cathedral",
    km: 1.79,
    visit: 55,
    desc: "Entre el centro de Tromsø y la Catedral del Ártico, en tierra firme, cruzando el puente sobre el estrecho con la ciudad y las montañas alrededor.",
    tip: "La Catedral del Ártico, de 1965, es un ícono de la ciudad y tiene uno de los vitrales más grandes del norte de Europa.",
    desde: "Storgata",
    hasta: "Catedral del Ártico",
    fuentes: ["Wikivoyage"],
    path: [[69.65008,18.9564],[69.65248,18.95905],[69.65284,18.96104],[69.65442,18.96386],[69.65,18.98369],[69.6494,18.98518],[69.64847,18.98614],[69.64853,18.98675],[69.64817,18.98797]],
    traza: [[69.65008,18.9564],[69.65248,18.95905],[69.65248,18.95931],[69.65264,18.9595],[69.65284,18.96104],[69.6538,18.96295],[69.65405,18.96321],[69.65404,18.96338],[69.65411,18.96351],[69.65442,18.96386],[69.65,18.98369],[69.64967,18.98465],[69.6494,18.98518],[69.64901,18.9857],[69.64847,18.98614],[69.64853,18.98675],[69.64838,18.98764],[69.64817,18.98797]],
  },
];
