// Paseos a pie de Ibiza (ciudad). Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/ibiza.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/ibiza.json.
export const PASEOS = [
  {
    id: "w-ibiza-puig-des-molins-vara-de-rey-corsarios",
    name: "Ibiza: de la necrópolis del Puig des Molins a la Casa Broner",
    wiki: "Puig_des_Molins",
    km: 1.29,
    visit: 40,
    desc: "Se parte de la necrópolis del Puig des Molins, en el oeste de la ciudad, y se sigue por el Passeig de Vara de Rey hasta el Monumento a los Corsarios, para terminar en el Museu Casa Broner, un edificio modernista.",
    tip: "La Casa Broner es un edificio modernista, antigua casa del arquitecto Erwin Broner.",
    desde: "Necrópolis del Puig des Molins",
    hasta: "Museu Casa Broner",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[38.90721,1.42951],[38.90773,1.43281],[38.90843,1.43283],[38.90883,1.43369],[38.90925,1.43339],[38.91006,1.43559],[38.91041,1.43555],[38.91037,1.43743],[38.91007,1.43778],[38.90924,1.43744],[38.90906,1.43918],[38.90875,1.43951]],
    traza: [[38.90721,1.42951],[38.90773,1.43281],[38.90813,1.43287],[38.90815,1.43294],[38.90843,1.43283],[38.90883,1.43369],[38.90925,1.43339],[38.90991,1.43488],[38.91006,1.43559],[38.91041,1.43555],[38.91028,1.43725],[38.91037,1.43743],[38.91029,1.43754],[38.91018,1.43751],[38.91007,1.43778],[38.91,1.43771],[38.90941,1.43758],[38.90935,1.43746],[38.90924,1.43744],[38.9092,1.43773],[38.90927,1.43805],[38.90906,1.43918],[38.90898,1.43948],[38.90875,1.43951]],
  },
];
