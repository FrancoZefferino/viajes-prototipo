// Paseos a pie de Niza. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/niza.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/niza.json.
export const PASEOS = [
  {
    id: "w-niza-masena-saleya-lascaris-colina",
    name: "Niza: de la Place Masséna al Vieux Nice y el Quai Rauba-Capeù",
    wiki: "Place_Masséna",
    km: 1.69,
    visit: 45,
    desc: "De la Place Masséna se entra en el Vieux Nice por el Cours Saleya, con su mercado diario de flores y frutas, y se pasa por la catedral y el Palais Lascaris hasta el monumento de Rauba-Capeù, al este del casco antiguo.",
    tip: "Si las puertas de la catedral están abiertas, vale la pena entrar a mirar el interior y las pinturas.",
    desde: "Place Masséna",
    hasta: "Monumento de Rauba-Capeù",
    fuentes: ["Wikivoyage"],
    path: [[43.6973,7.27014],[43.69741,7.27054],[43.69682,7.27093],[43.69637,7.27068],[43.6958,7.27105],[43.6957,7.2755],[43.69596,7.27556],[43.69589,7.27654],[43.69768,7.27732],[43.69497,7.27695],[43.69444,7.28011],[43.69372,7.28078]],
    traza: [[43.6973,7.27014],[43.69741,7.27054],[43.69682,7.27093],[43.69666,7.27102],[43.69662,7.2709],[43.69637,7.27068],[43.6958,7.27105],[43.69584,7.27291],[43.69578,7.27348],[43.69568,7.27352],[43.69586,7.27364],[43.6957,7.2755],[43.69596,7.27556],[43.69589,7.27654],[43.69676,7.27676],[43.69674,7.2771],[43.69768,7.27732],[43.69627,7.27703],[43.69579,7.27724],[43.69537,7.27703],[43.69497,7.27695],[43.69478,7.27829],[43.69442,7.27889],[43.69456,7.27907],[43.69443,7.27915],[43.69451,7.27962],[43.69429,7.27989],[43.69444,7.28011],[43.69418,7.28043],[43.6941,7.28047],[43.69403,7.28039],[43.69371,7.28051],[43.69366,7.28077],[43.69372,7.28078]],
  },
  {
    id: "w-niza-chagall-cimiez-matisse",
    name: "Niza: de Cimiez al Museo Matisse y al Museo Chagall",
    wiki: "Musée_Matisse_(Nice)",
    km: 1.55,
    visit: 40,
    desc: "Desde Cimiez, el barrio alto y antiguo de Niza, y el Musée Matisse, junto a las ruinas galorromanas, por el Boulevard de Cimiez cuesta abajo hasta el Museo Marc-Chagall.",
    tip: "En Cimiez conviene mirar las ruinas galorromanas, junto al Musée Matisse, antes de bajar.",
    desde: "Musée Matisse",
    hasta: "Museo Marc-Chagall",
    fuentes: ["Wikivoyage"],
    path: [[43.7195,7.27614],[43.71977,7.27577],[43.71924,7.27507],[43.71764,7.27505],[43.71576,7.27448],[43.71581,7.27355],[43.7151,7.27188],[43.71088,7.27121],[43.70944,7.27053],[43.70951,7.27022],[43.70919,7.27008],[43.70924,7.26942]],
    traza: [[43.7195,7.27614],[43.71954,7.27599],[43.71974,7.27611],[43.71977,7.27577],[43.71961,7.2753],[43.71948,7.27533],[43.71945,7.2752],[43.71924,7.27507],[43.71907,7.27504],[43.71872,7.27514],[43.71822,7.27497],[43.71764,7.27505],[43.71576,7.27448],[43.71581,7.27355],[43.71566,7.27318],[43.71508,7.27221],[43.7151,7.27188],[43.71088,7.27121],[43.70944,7.27053],[43.70951,7.27022],[43.70919,7.27008],[43.70936,7.26951],[43.70924,7.26942]],
  },
];
