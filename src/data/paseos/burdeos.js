// Paseos a pie de Burdeos. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/burdeos.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/burdeos.json.
export const PASEOS = [
  {
    id: "w-burdeos-quinconces-bourse-san-miguel",
    name: "Burdeos: de la Place des Quinconces a la basílica de San Miguel",
    wiki: "Place_de_la_Bourse,_Bordeaux",
    km: 1.69,
    visit: 45,
    desc: "Se arranca en la gran Place des Quinconces, se sigue por la ribera del Garona hasta la Place de la Bourse y la Porte Cailhau y se termina en la basílica de San Miguel, con su campanario separado.",
    tip: "Se puede entrar en la Porte Cailhau, aunque adentro hay poco para ver y la vista es limitada.",
    desde: "Place des Quinconces",
    hasta: "Basílica de San Miguel",
    fuentes: ["Wikivoyage"],
    path: [[44.84556,-0.57363],[44.84386,-0.57339],[44.8441,-0.57081],[44.8407,-0.56947],[44.83888,-0.56815],[44.83877,-0.56846],[44.83888,-0.56815],[44.838,-0.56755],[44.83795,-0.56733],[44.83509,-0.56432],[44.83472,-0.56498],[44.83455,-0.56496]],
    traza: [[44.84556,-0.57363],[44.84392,-0.57333],[44.84392,-0.5734],[44.84386,-0.57339],[44.8441,-0.57081],[44.84285,-0.57043],[44.8407,-0.56947],[44.84003,-0.56905],[44.83888,-0.56815],[44.83877,-0.56846],[44.83888,-0.56815],[44.83817,-0.56758],[44.838,-0.56755],[44.83795,-0.56733],[44.83674,-0.56608],[44.83642,-0.56566],[44.83618,-0.56555],[44.83509,-0.56432],[44.83472,-0.56498],[44.83466,-0.56504],[44.83465,-0.56495],[44.83455,-0.56496]],
  },
  {
    id: "w-burdeos-victoria-sainte-catherine-catedral",
    name: "Burdeos: de la Victoire a la catedral por Sainte-Catherine",
    wiki: "Bordeaux_Cathedral",
    km: 1.18,
    visit: 30,
    desc: "De la Place de la Victoire, con su arco, por la Rue Sainte-Catherine, la gran calle peatonal de las compras, hasta la catedral de Saint-André y su campanario de Pey-Berland.",
    tip: "Se puede subir al campanario de Pey-Berland, que está separado de la catedral.",
    desde: "Place de la Victoire",
    hasta: "Catedral de Burdeos",
    fuentes: ["Wikivoyage"],
    path: [[44.83055,-0.57242],[44.83045,-0.57266],[44.83695,-0.57369],[44.83684,-0.57453],[44.83636,-0.57559],[44.8364,-0.57585],[44.83734,-0.57634],[44.83722,-0.57758],[44.83739,-0.57775]],
    traza: [[44.83055,-0.57242],[44.83045,-0.57266],[44.83695,-0.57369],[44.83693,-0.57419],[44.83684,-0.57453],[44.83657,-0.57527],[44.83636,-0.57559],[44.83646,-0.57565],[44.8364,-0.57585],[44.83734,-0.57634],[44.83722,-0.57758],[44.8374,-0.57761],[44.83739,-0.57775]],
  },
];
