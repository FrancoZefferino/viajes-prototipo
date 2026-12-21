// Paseos a pie de Lausana. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/lausana.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/lausana.json.
export const PASEOS = [
  {
    id: "w-lausana-casco-antiguo-catedral",
    name: "Lausana: de la estación a la catedral y al Château Saint-Maire",
    wiki: "Lausanne_Cathedral",
    km: 1.12,
    visit: 35,
    desc: "Entre la estación de Lausana y el Château Saint-Maire, el paseo pasa por la Rue du Petit-Chêne, la Place Saint-François, la Place de la Palud y el Hôtel de ville, los Escaliers du Marché, una escalera de madera con techo, y la catedral, en lo alto de la Cité.",
    tip: "La plaza de la catedral ofrece una vista de la ciudad; desde la torre la vista es más amplia.",
    desde: "Estación de Lausana",
    hasta: "Château Saint-Maire",
    fuentes: ["Wikivoyage"],
    path: [[46.51724,6.62931],[46.51749,6.6291],[46.51793,6.62929],[46.51891,6.63163],[46.51951,6.63213],[46.51987,6.63279],[46.52009,6.63391],[46.52181,6.63312],[46.52187,6.63362],[46.52286,6.63474],[46.52285,6.63507],[46.52424,6.63569]],
    traza: [[46.51724,6.62931],[46.51746,6.62932],[46.51749,6.6291],[46.51793,6.62929],[46.51834,6.63],[46.51861,6.63098],[46.51891,6.63163],[46.51912,6.63188],[46.51951,6.63213],[46.51983,6.63286],[46.51987,6.63279],[46.51982,6.6329],[46.52009,6.63391],[46.52058,6.63384],[46.52102,6.63347],[46.52163,6.63327],[46.52181,6.63312],[46.52187,6.63362],[46.52216,6.63382],[46.52234,6.63414],[46.52255,6.63434],[46.52263,6.63465],[46.52286,6.63474],[46.52285,6.63507],[46.52358,6.6353],[46.52424,6.63569]],
  },
  {
    id: "w-lausana-ouchy-quai-de-belgique",
    name: "Lausana: por la ribera de Ouchy, del castillo a la Tour Haldimand",
    wiki: "Château_d'Ouchy",
    km: 1.11,
    visit: 35,
    desc: "Entre el Château d'Ouchy, un castillo convertido en hotel, y las ruinas de la Tour Haldimand, el paseo recorre el Quai de Belgique, la ribera peatonal del lago Lemán en Ouchy, antiguo pueblo de pescadores que se sumó a Lausana como puerto.",
    tip: "Desde la ribera de Ouchy hay vistas del lago y de los Alpes.",
    desde: "Château d'Ouchy",
    hasta: "Tour Haldimand",
    fuentes: ["Wikivoyage"],
    path: [[46.50661,6.62795],[46.50701,6.6281],[46.50684,6.63004],[46.50714,6.63133],[46.50717,6.63297],[46.50502,6.64119]],
    traza: [[46.50661,6.62795],[46.50701,6.6281],[46.50684,6.63004],[46.50714,6.63133],[46.50707,6.63137],[46.50718,6.63189],[46.50717,6.63297],[46.50502,6.64119]],
  },
];
