// Paseos a pie de Budapest. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/budapest.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/budapest.json.
export const PASEOS = [
  {
    id: "w-budapest-colina-del-castillo",
    name: "Colina del Castillo: de la Puerta de Viena al Palacio Real",
    wiki: "Castle_Quarter_(Budapest)",
    km: 1.53,
    visit: 40,
    desc: "El barrio del castillo de punta a punta, por sus calles de adoquines: de la Puerta de Viena se va por Táncsics Mihály utca hasta la plaza de la Santísima Trinidad, con la Iglesia de Matías y las terrazas del Bastión de los Pescadores sobre el Danubio; por Tárnok utca y Dísz tér se llega a la plaza de San Jorge, con el Palacio Sándor, y al Palacio Real, que aloja la Galería Nacional y el Museo de Historia.",
    tip: "El Palacio Sándor es la residencia del presidente de Hungría. Llevá calzado cómodo: en la colina hay mucho empedrado y el piso es irregular.",
    desde: "Puerta de Viena (Bécsi kapu tér)",
    hasta: "Palacio Real (terraza de Saboya)",
    fuentes: ["Wikivoyage"],
    path: [[47.50501,19.03063],[47.50418,19.0322],[47.50156,19.03384],[47.50192,19.03484],[47.50152,19.03364],[47.50027,19.03457],[47.49898,19.03655],[47.49914,19.03672],[47.49901,19.03697],[47.49761,19.03791],[47.49743,19.03879],[47.49612,19.04036]],
    traza: [[47.50501,19.03063],[47.50482,19.03071],[47.50471,19.03088],[47.50418,19.0322],[47.50204,19.03362],[47.50208,19.03372],[47.50156,19.03384],[47.5018,19.0348],[47.50192,19.03484],[47.5018,19.0348],[47.50152,19.03364],[47.50075,19.03412],[47.50027,19.03457],[47.49992,19.03502],[47.49898,19.03655],[47.49914,19.03672],[47.49901,19.03697],[47.49885,19.03717],[47.49823,19.03746],[47.49761,19.03791],[47.49753,19.03802],[47.49735,19.03865],[47.49743,19.03879],[47.49738,19.03875],[47.49612,19.04036]],
  },
  {
    id: "w-budapest-andrassy",
    name: "Avenida Andrássy: de la Basílica al Castillo de Vajdahunyad",
    wiki: "Andrássy_út",
    km: 3.38,
    visit: 90,
    desc: "El gran bulevar de Pest, Patrimonio de la Humanidad, de punta a punta: de la Basílica de San Esteban se toma la avenida Andrássy, que pasa por la Ópera, la plaza Oktogon y la Casa del Terror y, entre viejas villas con embajadas, llega a la Plaza de los Héroes y su Monumento del Milenio; el final es el Castillo de Vajdahunyad, en una isla del lago del Parque de la Ciudad.",
    tip: "En invierno, el lago que rodea el Castillo de Vajdahunyad se convierte en la pista de hielo más grande de la ciudad.",
    desde: "Basílica de San Esteban",
    hasta: "Castillo de Vajdahunyad",
    fuentes: ["Wikivoyage"],
    path: [[47.50073,19.05323],[47.50041,19.05463],[47.49951,19.05485],[47.50508,19.06285],[47.50545,19.06284],[47.50556,19.06384],[47.51438,19.07684],[47.51412,19.07776],[47.51452,19.07742],[47.51552,19.0787],[47.51646,19.0808],[47.51561,19.08223]],
    traza: [[47.50073,19.05323],[47.50074,19.05332],[47.50044,19.05345],[47.5005,19.05403],[47.50031,19.05407],[47.50041,19.05463],[47.49956,19.05462],[47.49951,19.05485],[47.4998,19.05485],[47.49999,19.05524],[47.50508,19.06285],[47.50545,19.06284],[47.50562,19.06312],[47.50568,19.06365],[47.50556,19.06384],[47.50592,19.06438],[47.50599,19.06429],[47.50979,19.06991],[47.51009,19.07042],[47.51005,19.07053],[47.51,19.07046],[47.51009,19.07059],[47.51014,19.0705],[47.51438,19.07684],[47.51431,19.07692],[47.51418,19.07672],[47.51431,19.07692],[47.51413,19.07713],[47.51403,19.07761],[47.51412,19.07776],[47.51452,19.07742],[47.51486,19.07793],[47.51493,19.07782],[47.51486,19.07793],[47.51515,19.07838],[47.51529,19.07853],[47.51534,19.07846],[47.51552,19.0787],[47.51551,19.07878],[47.51562,19.07891],[47.51646,19.0808],[47.51561,19.08223]],
  },
  {
    id: "w-budapest-parlamento-mercado",
    name: "Pest de norte a sur: del Parlamento al Mercado Central",
    wiki: "Kossuth_Square",
    km: 2.99,
    visit: 80,
    desc: "El centro de Pest de punta a punta: de la plaza del Parlamento, joya neogótica sobre el Danubio, se baja a la orilla por el memorial de los Zapatos y se pasa frente al Puente de las Cadenas; se sigue por el paseo peatonal del Dunakorzó hasta Vigadó tér, se entra a Vörösmarty tér y se recorre Váci utca, la principal calle peatonal, hasta el Mercado Central.",
    tip: "En Váci utca conviene evitar los restaurantes más turísticos. El Mercado Central queda en Fővám tér, justo donde termina la calle, frente al Puente de la Libertad.",
    desde: "Plaza Kossuth (Parlamento)",
    hasta: "Fővám tér (Mercado Central)",
    fuentes: ["Wikivoyage"],
    path: [[47.50696,19.04686],[47.50577,19.04654],[47.50562,19.04466],[47.50444,19.0447],[47.49603,19.0482],[47.49563,19.04844],[47.49591,19.04827],[47.49679,19.05048],[47.49665,19.05015],[47.49495,19.05194],[47.49142,19.05408],[47.48739,19.058]],
    traza: [[47.50696,19.04686],[47.50664,19.04682],[47.50653,19.04665],[47.50577,19.04654],[47.50567,19.04518],[47.50543,19.04516],[47.50542,19.04494],[47.50562,19.04487],[47.50562,19.04466],[47.50444,19.0447],[47.50319,19.04493],[47.50321,19.04514],[47.50086,19.04583],[47.50083,19.04598],[47.50074,19.04603],[47.50079,19.0462],[47.50072,19.04624],[47.49983,19.04665],[47.49966,19.04659],[47.49957,19.04677],[47.49942,19.04674],[47.49934,19.04686],[47.49846,19.04719],[47.49834,19.04738],[47.49829,19.0472],[47.49784,19.04722],[47.49603,19.0482],[47.49563,19.04844],[47.49591,19.04827],[47.49613,19.04899],[47.49679,19.05048],[47.49665,19.05015],[47.49611,19.05064],[47.4961,19.05093],[47.49495,19.05194],[47.49408,19.05253],[47.49323,19.05295],[47.49203,19.05377],[47.49186,19.0538],[47.49142,19.05408],[47.49001,19.05538],[47.48739,19.058]],
  },
];
