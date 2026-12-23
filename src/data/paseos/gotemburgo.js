// Paseos a pie de Gotemburgo. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/gotemburgo.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/gotemburgo.json.
export const PASEOS = [
  {
    id: "w-gotemburgo-jarntorget-haga-gotaplatsen",
    name: "De Järntorget a Götaplatsen por el barrio de Haga",
    wiki: "Haga_Church",
    km: 2,
    visit: 50,
    desc: "Entre Järntorget y Götaplatsen: la calle Haga Nygata y las casas de madera de Haga, la iglesia del barrio, el bulevar y la plaza de los museos.",
    tip: "Haga tiene casas de madera pintorescas del siglo XIX; cerca, las calles Långgatan tienen un aire más bohemio.",
    desde: "Järntorget",
    hasta: "Götaplatsen",
    fuentes: ["Wikivoyage"],
    path: [[57.69968,11.95224],[57.69895,11.95305],[57.69826,11.96097],[57.69884,11.96213],[57.69932,11.96504],[57.69795,11.96588],[57.69851,11.96952],[57.6974,11.97317],[57.69756,11.97422],[57.69723,11.97498],[57.69763,11.97856],[57.69708,11.97937]],
    traza: [[57.69968,11.95224],[57.69949,11.9523],[57.69954,11.9525],[57.69942,11.95244],[57.69938,11.95272],[57.69927,11.95286],[57.69912,11.95284],[57.69898,11.95293],[57.699,11.95307],[57.69895,11.95305],[57.69846,11.95682],[57.69826,11.96097],[57.69829,11.96127],[57.69848,11.96134],[57.69858,11.96159],[57.69868,11.9616],[57.69869,11.9618],[57.69884,11.96213],[57.69882,11.96221],[57.69894,11.96253],[57.69893,11.96298],[57.699,11.96307],[57.69932,11.96504],[57.69825,11.9656],[57.69821,11.96575],[57.69795,11.96588],[57.69851,11.96952],[57.69844,11.96962],[57.69847,11.96981],[57.6984,11.96985],[57.69842,11.96999],[57.69806,11.97062],[57.69792,11.9717],[57.69758,11.97261],[57.6975,11.97316],[57.6974,11.97317],[57.69742,11.97361],[57.69756,11.97422],[57.69741,11.97438],[57.69742,11.97449],[57.69723,11.97498],[57.69729,11.97525],[57.69736,11.9778],[57.69763,11.97856],[57.69738,11.97892],[57.69727,11.97888],[57.69715,11.97906],[57.6972,11.9792],[57.69708,11.97937]],
  },
  {
    id: "w-gotemburgo-gotaplatsen-avenyn-tradgard",
    name: "Por la Avenyn: de Götaplatsen a los jardines del centro",
    wiki: "Götaplatsen",
    km: 1.48,
    visit: 40,
    desc: "Entre Götaplatsen y el parque Trädgårdsföreningen: la Avenyn, la gran avenida de la ciudad, Kungsportsplatsen y los jardines con su rosaleda.",
    tip: "Trädgårdsföreningen es un jardín pintoresco en pleno centro, con una colección de rosas muy linda.",
    desde: "Götaplatsen",
    hasta: "Trädgårdsföreningen",
    fuentes: ["Wikivoyage"],
    path: [[57.69708,11.97937],[57.69727,11.97888],[57.69778,11.97841],[57.7004,11.97467],[57.70053,11.97491],[57.7008,11.9745],[57.70086,11.97464],[57.70399,11.96997],[57.70348,11.97073],[57.70355,11.97186],[57.70293,11.9733],[57.70421,11.97619]],
    traza: [[57.69708,11.97937],[57.6972,11.9792],[57.69715,11.97906],[57.69727,11.97888],[57.69738,11.97892],[57.69778,11.97841],[57.7004,11.97467],[57.70053,11.97491],[57.7008,11.9745],[57.70086,11.97464],[57.70089,11.97449],[57.70351,11.97067],[57.70383,11.97031],[57.7039,11.97019],[57.70387,11.97011],[57.70399,11.96997],[57.70387,11.97011],[57.7039,11.97019],[57.70383,11.97031],[57.70348,11.97073],[57.70357,11.97125],[57.70355,11.97186],[57.70346,11.97218],[57.70293,11.9733],[57.70421,11.97619]],
  },
  {
    id: "w-gotemburgo-kungsportsplatsen-catedral-kronhuset",
    name: "Por el centro histórico: de Kungsportsplatsen a Kronhuset",
    wiki: "Gothenburg_Cathedral",
    km: 1.08,
    visit: 30,
    desc: "Entre Kungsportsplatsen y Kronhuset, por el centro de la ciudad: la catedral, la plaza Gustaf Adolfs torg y el museo de la ciudad, junto al canal.",
    tip: "Kronhuset se construyó entre 1643 y 1655: es uno de los testimonios más antiguos del centro de Gotemburgo.",
    desde: "Kungsportsplatsen",
    hasta: "Kronhuset",
    fuentes: ["Wikivoyage"],
    path: [[57.70399,11.96997],[57.70487,11.96923],[57.70427,11.96537],[57.70444,11.96643],[57.70658,11.96529],[57.7068,11.96699],[57.70669,11.96626],[57.70777,11.96565],[57.70756,11.96434],[57.70777,11.96424],[57.70768,11.96367]],
    traza: [[57.70399,11.96997],[57.70423,11.96962],[57.70427,11.96978],[57.7046,11.96936],[57.70487,11.96923],[57.70427,11.96537],[57.70444,11.96643],[57.70658,11.96529],[57.7068,11.96699],[57.70669,11.96626],[57.70777,11.96565],[57.70756,11.96434],[57.70777,11.96424],[57.70768,11.96367]],
  },
];
