// Paseos a pie de Valencia. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/valencia.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/valencia.json.
export const PASEOS = [
  {
    id: "w-valencia-toros-ayuntamiento-virgen",
    name: "Valencia histórica: de la Plaza de Toros a la Plaza de la Virgen",
    wiki: "Valencia_Cathedral",
    km: 1.76,
    visit: 45,
    desc: "De la Plaza de Toros, junto a la Estación del Norte, a la Plaza del Ayuntamiento y de ahí al Mercado Central y la Lonja de la Seda. Por la Plaza de la Reina se llega al Micalet, el campanario de la Catedral, y a la Plaza de la Virgen.",
    tip: "El Micalet se puede subir para ver la ciudad desde arriba. La Lonja de la Seda y el Mercado Central están uno frente al otro.",
    desde: "Plaza de Toros",
    hasta: "Plaza de la Virgen",
    fuentes: ["Wikivoyage"],
    path: [[39.46677,-0.37669],[39.46716,-0.37654],[39.46751,-0.37737],[39.47195,-0.37688],[39.47405,-0.37847],[39.47452,-0.37819],[39.47386,-0.37729],[39.4738,-0.37535],[39.47505,-0.37502],[39.47527,-0.37578],[39.47598,-0.37526],[39.47637,-0.37554]],
    traza: [[39.46677,-0.37669],[39.46716,-0.37654],[39.46716,-0.37667],[39.46731,-0.37676],[39.46751,-0.37737],[39.46792,-0.37715],[39.46933,-0.37694],[39.46936,-0.37701],[39.47195,-0.37688],[39.47203,-0.37704],[39.47219,-0.37698],[39.47324,-0.3777],[39.47405,-0.37847],[39.47435,-0.37801],[39.47452,-0.37819],[39.47416,-0.37779],[39.47423,-0.37771],[39.47386,-0.37729],[39.47403,-0.37711],[39.47386,-0.37684],[39.47394,-0.37681],[39.4738,-0.37535],[39.47442,-0.37525],[39.47418,-0.37528],[39.47415,-0.37514],[39.47505,-0.37502],[39.47518,-0.37553],[39.47501,-0.37562],[39.47518,-0.37553],[39.47527,-0.37578],[39.47598,-0.37526],[39.47613,-0.37555],[39.47637,-0.37554]],
  },
  {
    id: "w-valencia-ciudad-de-las-artes-turia",
    name: "Del Palau de la Música a la Ciudad de las Artes y las Ciencias",
    wiki: "City_of_Arts_and_Sciences",
    km: 2.33,
    visit: 60,
    desc: "Por el antiguo cauce del Turia, convertido en parque: del Palau de la Música al Parque Gulliver y al Palau de les Arts Reina Sofía, en la Ciudad de las Artes y las Ciencias. Siguen L’Umbracle, el Museo de las Ciencias Príncipe Felipe y el puente de l’Assut de l’Or.",
    tip: "La Ciudad de las Artes y las Ciencias se recorre a pie por fuera sin entrar; el cauce del Turia tiene carriles para bicicletas, así que conviene ir atento.",
    desde: "Palau de la Música",
    hasta: "Puente de l’Assut de l’Or",
    fuentes: ["Wikivoyage"],
    path: [[39.46598,-0.36021],[39.4631,-0.35916],[39.46281,-0.36027],[39.45976,-0.35846],[39.45908,-0.35655],[39.45731,-0.35481],[39.45685,-0.35533],[39.45564,-0.35354],[39.45549,-0.35398],[39.45555,-0.3534],[39.45373,-0.35123],[39.45481,-0.34963]],
    traza: [[39.46598,-0.36021],[39.46607,-0.35995],[39.46546,-0.35963],[39.4654,-0.35964],[39.46533,-0.35988],[39.46462,-0.3595],[39.46455,-0.35956],[39.46417,-0.35936],[39.46411,-0.35955],[39.4631,-0.35916],[39.46298,-0.35973],[39.46284,-0.35968],[39.46279,-0.35986],[39.46263,-0.36002],[39.46279,-0.35986],[39.46284,-0.35968],[39.46298,-0.35973],[39.46281,-0.36027],[39.46165,-0.3599],[39.45976,-0.35846],[39.45954,-0.35791],[39.45948,-0.35748],[39.45938,-0.35745],[39.45915,-0.35664],[39.45908,-0.35655],[39.45897,-0.35658],[39.45879,-0.3564],[39.45862,-0.35648],[39.45851,-0.35634],[39.4583,-0.35563],[39.45802,-0.35537],[39.45766,-0.35523],[39.45731,-0.35481],[39.45685,-0.35533],[39.45564,-0.35354],[39.45549,-0.35371],[39.45545,-0.35364],[39.45534,-0.35375],[39.45549,-0.35398],[39.45534,-0.35375],[39.45545,-0.35364],[39.4554,-0.35357],[39.45555,-0.3534],[39.45437,-0.35162],[39.4543,-0.35169],[39.45421,-0.3516],[39.45405,-0.35158],[39.45373,-0.35123],[39.45481,-0.34963]],
  },
  {
    id: "w-valencia-quart-carmen-serranos",
    name: "El Carmen: de las Torres de Quart a las Torres de Serranos",
    wiki: "Torres_de_Quart",
    km: 1.6,
    visit: 40,
    desc: "Del lado oeste de la muralla, las Torres de Quart, por las calles del barrio de El Carmen hasta las Torres de Serranos, la otra puerta que queda de las murallas, y de ahí al Museo de Bellas Artes, junto a los Jardines del Real.",
    tip: "En El Carmen hay mucho arte callejero en las paredes: conviene mirar hacia arriba y hacia los costados.",
    desde: "Torres de Quart",
    hasta: "Museo de Bellas Artes",
    fuentes: ["Wikivoyage"],
    path: [[39.47575,-0.38398],[39.47631,-0.38038],[39.47799,-0.38031],[39.47913,-0.3785],[39.47892,-0.37678],[39.47945,-0.37615],[39.47903,-0.37512],[39.47979,-0.37428],[39.4798,-0.37319],[39.47929,-0.37222],[39.47967,-0.37185],[39.47888,-0.37104]],
    traza: [[39.47575,-0.38398],[39.47586,-0.38317],[39.47612,-0.38196],[39.47631,-0.38038],[39.47637,-0.38039],[39.47636,-0.38045],[39.47683,-0.38033],[39.47735,-0.38038],[39.47799,-0.38031],[39.47819,-0.38],[39.4783,-0.37956],[39.47849,-0.37954],[39.47857,-0.37917],[39.47907,-0.37874],[39.479,-0.3786],[39.47913,-0.3785],[39.47898,-0.37794],[39.479,-0.37705],[39.47892,-0.37678],[39.47926,-0.37648],[39.47945,-0.37625],[39.47945,-0.37615],[39.4794,-0.37599],[39.47931,-0.37601],[39.4794,-0.37599],[39.47932,-0.37572],[39.47919,-0.37559],[39.47903,-0.37512],[39.47927,-0.37476],[39.47951,-0.37461],[39.47947,-0.37453],[39.47979,-0.37428],[39.4798,-0.37319],[39.47937,-0.37222],[39.47929,-0.37222],[39.47935,-0.37236],[39.4796,-0.37217],[39.47955,-0.37209],[39.47967,-0.37185],[39.47924,-0.37155],[39.47888,-0.37104]],
  },
];
