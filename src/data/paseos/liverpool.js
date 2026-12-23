// Paseos a pie de Liverpool. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/liverpool.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/liverpool.json.
export const PASEOS = [
  {
    id: "w-liverpool-pier-head-albert-dock",
    name: "La costanera: de Pier Head al Albert Dock",
    wiki: "Royal_Albert_Dock,_Liverpool",
    km: 1.2,
    visit: 30,
    desc: "Entre la iglesia de Our Lady y St Nicholas y The Beatles Story, por la orilla del Mersey: el Royal Liver Building, el Museo de Liverpool y los antiguos almacenes del Albert Dock.",
    tip: "El Royal Liver Building, de 1911, es el ícono de la costanera; arriba se posan los Liver Birds, las aves mitológicas que son símbolo de la ciudad.",
    desde: "Iglesia de St Nicholas",
    hasta: "The Beatles Story",
    fuentes: ["Wikivoyage"],
    path: [[53.40734,-2.99462],[53.40672,-2.99451],[53.40657,-2.99494],[53.40606,-2.99433],[53.40573,-2.99494],[53.40514,-2.99441],[53.40449,-2.99611],[53.40369,-2.99555],[53.40365,-2.99504],[53.40189,-2.99508],[53.3991,-2.99309],[53.39932,-2.99232]],
    traza: [[53.40734,-2.99462],[53.40672,-2.99451],[53.40657,-2.99494],[53.40606,-2.99433],[53.4058,-2.99493],[53.40573,-2.99494],[53.40514,-2.99441],[53.40504,-2.99479],[53.40498,-2.99475],[53.40469,-2.99571],[53.40461,-2.99565],[53.40449,-2.99611],[53.40369,-2.99555],[53.40365,-2.99529],[53.4037,-2.9951],[53.40365,-2.99504],[53.40336,-2.99506],[53.40306,-2.99526],[53.40274,-2.99505],[53.40264,-2.99489],[53.40246,-2.99497],[53.4022,-2.99491],[53.40199,-2.99511],[53.40189,-2.99508],[53.40188,-2.99491],[53.40156,-2.99475],[53.40139,-2.9944],[53.4012,-2.99425],[53.40111,-2.99436],[53.40096,-2.99433],[53.3991,-2.99309],[53.39932,-2.99232]],
  },
  {
    id: "w-liverpool-hope-street-chinatown",
    name: "Hope Street: de la Catedral Metropolitana a Chinatown",
    wiki: "Liverpool_Cathedral",
    km: 1.33,
    visit: 35,
    desc: "Entre la Catedral Metropolitana y Chinatown, por Hope Street: la sala de conciertos de la Filarmónica, la enorme Catedral de Liverpool y el arco chino del barrio.",
    tip: "A la Catedral Metropolitana le dicen Paddy's Wigwam; el Chinatown de Liverpool se presenta como el más antiguo de Europa.",
    desde: "Catedral Metropolitana",
    hasta: "Arco de Chinatown",
    fuentes: ["Wikivoyage"],
    path: [[53.4041,-2.97036],[53.40363,-2.97033],[53.40355,-2.96976],[53.40306,-2.9696],[53.40027,-2.9711],[53.39869,-2.97141],[53.39762,-2.97132],[53.39868,-2.97135],[53.39925,-2.9744],[53.39995,-2.97653],[53.39962,-2.97652],[53.39953,-2.97688]],
    traza: [[53.4041,-2.97036],[53.40363,-2.97033],[53.40355,-2.96976],[53.40344,-2.9698],[53.4034,-2.96961],[53.40333,-2.96957],[53.40306,-2.9696],[53.40027,-2.9711],[53.39869,-2.97141],[53.39762,-2.97132],[53.39868,-2.97135],[53.3993,-2.97435],[53.39925,-2.9744],[53.39988,-2.97616],[53.39985,-2.97624],[53.39995,-2.97653],[53.39962,-2.97652],[53.39953,-2.97688]],
  },
  {
    id: "w-liverpool-walker-ayuntamiento",
    name: "St George's: de la Walker Art Gallery al ayuntamiento",
    wiki: "Walker_Art_Gallery",
    km: 0.89,
    visit: 25,
    desc: "Entre la Walker Art Gallery y el ayuntamiento, por los edificios neoclásicos del barrio de St George: el World Museum, St George's Hall y las calles del centro financiero.",
    tip: "St George's Hall, de estilo grecorromano, está considerado uno de los mejores edificios neoclásicos de Europa occidental.",
    desde: "Walker Art Gallery",
    hasta: "Ayuntamiento de Liverpool",
    fuentes: ["Wikivoyage"],
    path: [[53.40941,-2.98061],[53.40955,-2.98075],[53.40961,-2.98227],[53.41003,-2.98264],[53.40996,-2.98358],[53.40693,-2.99134]],
    traza: [[53.40941,-2.98061],[53.40942,-2.98075],[53.40955,-2.98075],[53.40961,-2.98227],[53.40968,-2.98244],[53.41003,-2.98264],[53.40996,-2.98358],[53.40991,-2.98358],[53.40933,-2.98543],[53.40908,-2.98595],[53.40905,-2.98591],[53.40908,-2.98595],[53.40853,-2.9875],[53.40845,-2.98742],[53.40734,-2.99043],[53.40727,-2.99037],[53.40707,-2.99093],[53.40689,-2.99123],[53.40693,-2.99134]],
  },
];
