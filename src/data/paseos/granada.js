// Paseos a pie de Granada. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/granada.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/granada.json.
export const PASEOS = [
  {
    id: "w-granada-bibrambla-plaza-nueva-darro",
    name: "Granada: de Puerta Real a la Carrera del Darro por Bib-Rambla",
    wiki: "Granada_Cathedral",
    km: 1.58,
    visit: 50,
    desc: "Del cruce de Puerta Real a la plaza de Bib-Rambla, la Capilla Real junto a la catedral y la Alcaicería, el antiguo mercado de la seda. Después el Corral del Carbón, la Plaza Nueva, al pie de la Alhambra, y la Carrera del Darro, junto al río, hasta el Paseo de los Tristes, con los baños árabes del Bañuelo en el camino.",
    tip: "La Plaza Nueva y el Paseo de los Tristes tienen bares y restaurantes para parar; desde el Paseo de los Tristes se ve la Alhambra.",
    desde: "Puerta Real",
    hasta: "Paseo de los Tristes",
    fuentes: ["Wikivoyage"],
    path: [[37.17348,-3.59964],[37.17471,-3.59918],[37.17534,-3.59958],[37.17575,-3.59856],[37.17605,-3.59855],[37.17545,-3.59804],[37.17515,-3.5984],[37.17492,-3.59771],[37.17621,-3.59699],[37.17786,-3.59428],[37.17856,-3.59232],[37.17895,-3.58937]],
    traza: [[37.17348,-3.59964],[37.17409,-3.59924],[37.17433,-3.59947],[37.17471,-3.59918],[37.17534,-3.59958],[37.17528,-3.59952],[37.1756,-3.59899],[37.17553,-3.59892],[37.17575,-3.59856],[37.17593,-3.5987],[37.17605,-3.59855],[37.17545,-3.59804],[37.17515,-3.5984],[37.17502,-3.59821],[37.17511,-3.59809],[37.17492,-3.59771],[37.17514,-3.59752],[37.17515,-3.59744],[37.1755,-3.5974],[37.17556,-3.5973],[37.17576,-3.59743],[37.17609,-3.59692],[37.17621,-3.59699],[37.17678,-3.59597],[37.17686,-3.59603],[37.17678,-3.59597],[37.17685,-3.59584],[37.1771,-3.59584],[37.17724,-3.59537],[37.17786,-3.59428],[37.17827,-3.59295],[37.17856,-3.59232],[37.17874,-3.59035],[37.1788,-3.59015],[37.17874,-3.59011],[37.17895,-3.58937]],
  },
  {
    id: "w-granada-albaicin-san-nicolas-san-cristobal",
    name: "El Albaicín: del Paseo de los Tristes a San Nicolás y San Cristóbal",
    wiki: "Albaicín",
    km: 1.46,
    visit: 45,
    desc: "Desde el Paseo de los Tristes, sobre el río Darro, la Cuesta del Chapiz sigue por el Albaicín hasta la Mezquita Mayor de Granada, con su jardín y su vista de la Alhambra, y la iglesia de San Nicolás, junto al mirador más popular del barrio. De ahí, a la plaza de San Cristóbal y su iglesia, el centro del Albaicín para sus vecinos.",
    tip: "Desde el mirador de San Nicolás se ven la Alhambra, las montañas detrás y el cañón del río Darro.",
    desde: "Paseo de los Tristes",
    hasta: "Plaza de San Cristóbal",
    fuentes: ["Wikivoyage"],
    path: [[37.17895,-3.58937],[37.17939,-3.58811],[37.18212,-3.58929],[37.18238,-3.59072],[37.18179,-3.59129],[37.18189,-3.59179],[37.18122,-3.59279],[37.18212,-3.59322],[37.18236,-3.59376],[37.18273,-3.59348],[37.18377,-3.59654],[37.18358,-3.59675]],
    traza: [[37.17895,-3.58937],[37.1791,-3.58886],[37.17902,-3.58882],[37.17926,-3.58822],[37.17939,-3.58811],[37.18126,-3.58871],[37.1812,-3.58874],[37.1815,-3.58876],[37.18192,-3.58903],[37.18212,-3.58929],[37.1823,-3.58996],[37.18238,-3.59072],[37.18224,-3.59085],[37.18223,-3.59096],[37.18179,-3.59129],[37.18182,-3.59139],[37.18168,-3.59157],[37.18189,-3.59179],[37.18166,-3.59207],[37.18151,-3.59207],[37.18145,-3.59227],[37.18129,-3.59223],[37.18124,-3.59229],[37.1813,-3.59232],[37.18122,-3.59279],[37.18146,-3.59279],[37.18178,-3.59305],[37.18212,-3.59322],[37.18221,-3.5933],[37.18236,-3.59376],[37.1825,-3.59377],[37.18257,-3.59351],[37.18273,-3.59348],[37.18273,-3.59393],[37.18305,-3.59413],[37.18318,-3.59442],[37.18377,-3.59654],[37.18358,-3.59675]],
  },
];
