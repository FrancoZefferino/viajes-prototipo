// Paseos a pie de Annecy. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/annecy.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/annecy.json.
export const PASEOS = [
  {
    id: "w-annecy-catedral-palais-isle-amours-paquier",
    name: "Annecy: de la catedral a Le Pâquier por el Pont des Amours",
    wiki: "Annecy_Cathedral",
    km: 0.96,
    visit: 25,
    desc: "El paseo recorre la ciudad vieja de Annecy y une la catedral de Saint-Pierre, el Palais de l'Isle, sobre su isla entre canales, la iglesia de Saint-Maurice, el Pont des Amours y Le Pâquier, junto al lago.",
    tip: "La catedral de Saint-Pierre tiene un espléndido órgano del siglo XIX.",
    desde: "Catedral de Saint-Pierre",
    hasta: "Le Pâquier",
    fuentes: ["Wikivoyage"],
    path: [[45.89934,6.12567],[45.89898,6.12565],[45.89901,6.12658],[45.89857,6.12682],[45.89901,6.12658],[45.89905,6.12744],[45.8993,6.12736],[45.89963,6.12838],[45.90009,6.12873],[45.90003,6.13136],[45.90203,6.13134],[45.90188,6.13189]],
    traza: [[45.89934,6.12567],[45.89898,6.12565],[45.89892,6.12623],[45.89901,6.12658],[45.89858,6.12674],[45.89857,6.12682],[45.89858,6.12674],[45.89901,6.12658],[45.89905,6.12744],[45.89919,6.12747],[45.8993,6.12736],[45.8995,6.12785],[45.89961,6.1279],[45.89967,6.1281],[45.89963,6.12838],[45.89981,6.12827],[45.90009,6.12873],[45.90003,6.13136],[45.90203,6.13134],[45.90188,6.13189]],
  },
];
