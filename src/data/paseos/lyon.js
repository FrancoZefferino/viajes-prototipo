// Paseos a pie de Lyon. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/lyon.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/lyon.json.
export const PASEOS = [
  {
    id: "w-lyon-vieux-lyon-saint-paul-saint-georges",
    name: "Lyon: por el Vieux Lyon, de Saint-Paul a Saint-Georges",
    wiki: "Lyon_Cathedral",
    km: 1.25,
    visit: 35,
    desc: "Por el Vieux Lyon de norte a sur: la iglesia de Saint-Paul, la Place du Change con el Temple du Change, la catedral de Saint-Jean y la iglesia de Saint-Georges, entre calles empedradas y traboules.",
    tip: "Las traboules son pasajes que unen dos calles a través de un edificio y un patio, y algunas están abiertas al público.",
    desde: "Église Saint-Paul",
    hasta: "Église Saint-Georges",
    fuentes: ["Wikivoyage"],
    path: [[45.76688,4.82723],[45.76678,4.82791],[45.76641,4.82748],[45.76541,4.82801],[45.76381,4.82818],[45.76113,4.82704],[45.76103,4.82732],[45.7611,4.82703],[45.7606,4.82657],[45.75979,4.82635],[45.75968,4.82559],[45.75775,4.8251]],
    traza: [[45.76688,4.82723],[45.76691,4.82747],[45.76683,4.82756],[45.76692,4.82771],[45.76678,4.82791],[45.76656,4.82752],[45.76641,4.82748],[45.76573,4.82763],[45.76541,4.82801],[45.76531,4.82793],[45.76463,4.82816],[45.76463,4.82807],[45.76434,4.8281],[45.76434,4.82829],[45.76381,4.82818],[45.76297,4.8279],[45.76251,4.82762],[45.76113,4.82704],[45.76103,4.82732],[45.7611,4.82703],[45.76058,4.8267],[45.7606,4.82657],[45.75979,4.82635],[45.75968,4.82559],[45.75949,4.8255],[45.7593,4.82555],[45.75885,4.82549],[45.75775,4.8251]],
  },
  {
    id: "w-lyon-terreaux-republica-bellecour",
    name: "Lyon: de la Place des Terreaux a la Place Bellecour",
    wiki: "Place_des_Terreaux",
    km: 1.53,
    visit: 45,
    desc: "Por la Presqu'île, la franja entre el Ródano y el Saône: de la Place des Terreaux por la Rue de la République hasta la gran Place Bellecour.",
    tip: "La Presqu'île es el corazón de la ciudad: en el segundo distrito, entre los dos ríos, está la mayor parte de la acción.",
    desde: "Place des Terreaux",
    hasta: "Place Bellecour",
    fuentes: ["Wikivoyage"],
    path: [[45.76754,4.83348],[45.76772,4.83353],[45.76778,4.83408],[45.76745,4.8342],[45.76737,4.83453],[45.76605,4.83445],[45.76604,4.83583],[45.76172,4.83574],[45.76024,4.83545],[45.75781,4.83426],[45.75768,4.83224],[45.75752,4.83215]],
    traza: [[45.76754,4.83348],[45.76763,4.83358],[45.76772,4.83353],[45.76778,4.83408],[45.76745,4.8342],[45.76735,4.83434],[45.76737,4.83453],[45.76605,4.83445],[45.76604,4.83583],[45.76525,4.83582],[45.76525,4.83592],[45.76172,4.83574],[45.76172,4.83562],[45.76024,4.83545],[45.75802,4.83418],[45.75799,4.83433],[45.75781,4.83426],[45.75787,4.83397],[45.7576,4.83308],[45.75768,4.83224],[45.75752,4.83215]],
  },
];
