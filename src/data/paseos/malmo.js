// Paseos a pie de Malmö. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/malmo.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/malmo.json.
export const PASEOS = [
  {
    id: "w-malmo-stortorget-kungsparken-castillo",
    name: "De Stortorget al castillo de Malmöhus por Kungsparken",
    wiki: "Malmö_Castle",
    km: 1.32,
    visit: 35,
    desc: "Entre Stortorget y el castillo de Malmöhus: la plaza Lilla Torg, rodeada de restaurantes con mesas afuera, y el parque Kungsparken, de estilo inglés.",
    tip: "En el centro de Stortorget está la estatua del rey Carlos X Gustavo, que le quitó la ciudad a los daneses; el ayuntamiento es de 1546.",
    desde: "Stortorget",
    hasta: "Castillo de Malmöhus",
    fuentes: ["Wikivoyage"],
    path: [[55.60663,13.0003],[55.60618,13.00062],[55.60563,12.99998],[55.60556,12.99911],[55.60487,12.99854],[55.60394,12.99255],[55.60328,12.99159],[55.60367,12.99217],[55.60516,12.99092],[55.60516,12.98954],[55.60589,12.98863],[55.60562,12.98712]],
    traza: [[55.60663,13.0003],[55.60618,13.00062],[55.6059,13.00027],[55.6058,13.00002],[55.60563,12.99998],[55.60562,12.99922],[55.60556,12.99911],[55.60487,12.99854],[55.60475,12.99756],[55.60436,12.99567],[55.6044,12.99564],[55.60394,12.99255],[55.6039,12.99244],[55.60372,12.99246],[55.60347,12.99228],[55.60338,12.99214],[55.60328,12.99159],[55.60335,12.99203],[55.60367,12.99217],[55.60415,12.99184],[55.60516,12.99092],[55.60527,12.99063],[55.60509,12.98978],[55.60516,12.98954],[55.60571,12.98909],[55.60589,12.98863],[55.60562,12.98712]],
  },
  {
    id: "w-malmo-gustav-adolfs-san-pedro-moderna",
    name: "Por el centro viejo: de Gustav Adolfs torg al museo moderno",
    wiki: "St._Peter's_Church,_Malmö",
    km: 1.39,
    visit: 35,
    desc: "Entre Gustav Adolfs torg y el Moderna Museet, en Ola Billgrens plats: la plaza Stortorget, la iglesia de San Pedro y las calles del casco viejo.",
    tip: "Gustav Adolfs torg es una plaza rodeada en tres lados por edificios con comercios; en su lado sur hay un cementerio.",
    desde: "Gustav Adolfs torg",
    hasta: "Moderna Museet",
    fuentes: ["Wikivoyage"],
    path: [[55.60293,12.9981],[55.60322,13.00129],[55.60562,13.00128],[55.6067,13.00029],[55.60674,13.00259],[55.60712,13.00252],[55.60709,13.00393],[55.60627,13.00462],[55.60553,13.00761],[55.60493,13.00809],[55.60501,13.00892],[55.60454,13.0091]],
    traza: [[55.60293,12.9981],[55.603,12.99867],[55.60286,12.99874],[55.60322,13.00129],[55.60456,13.00122],[55.60562,13.00128],[55.60587,13.00114],[55.60618,13.00062],[55.6067,13.00029],[55.60674,13.00259],[55.60712,13.00252],[55.60715,13.00316],[55.60709,13.00393],[55.60688,13.004],[55.60668,13.00435],[55.60627,13.00462],[55.60609,13.0056],[55.60613,13.00564],[55.60606,13.00612],[55.60553,13.00761],[55.60541,13.00785],[55.60493,13.00809],[55.60501,13.00892],[55.60454,13.0091]],
  },
];
