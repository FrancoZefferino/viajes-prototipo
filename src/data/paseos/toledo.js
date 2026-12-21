// Paseos a pie de Toledo. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/toledo.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/toledo.json.
export const PASEOS = [
  {
    id: "w-toledo-catedral-juderia",
    name: "Toledo: de la Catedral a la judería y San Juan de los Reyes",
    wiki: "Toledo_Cathedral",
    km: 0.96,
    visit: 30,
    desc: "De la Catedral hacia el oeste por el barrio judío: la iglesia del Salvador, Santo Tomé con su cuadro de El Greco, las dos sinagogas y el monasterio de San Juan de los Reyes.",
    tip: "Conviene dejar tiempo para el tramo del barrio judío: las dos sinagogas y San Juan de los Reyes quedan muy cerca unas de otras.",
    desde: "Catedral de Toledo",
    hasta: "San Juan de los Reyes",
    fuentes: ["Wikivoyage"],
    path: [[39.85675,-4.02391],[39.85676,-4.02449],[39.8563,-4.02516],[39.85634,-4.02573],[39.85679,-4.02681],[39.85699,-4.02821],[39.85658,-4.0285],[39.85607,-4.02944],[39.85589,-4.02925],[39.85549,-4.02965],[39.85609,-4.03024],[39.85781,-4.03125]],
    traza: [[39.85675,-4.02391],[39.85676,-4.02449],[39.85647,-4.02473],[39.85632,-4.025],[39.8563,-4.02516],[39.85634,-4.02573],[39.85652,-4.02585],[39.8565,-4.0262],[39.85679,-4.02681],[39.85674,-4.02694],[39.85699,-4.02821],[39.85658,-4.0285],[39.85657,-4.02862],[39.85607,-4.02944],[39.85589,-4.02925],[39.85549,-4.02965],[39.85609,-4.03024],[39.85626,-4.03029],[39.85686,-4.0307],[39.85688,-4.03063],[39.85686,-4.0307],[39.85781,-4.03125]],
  },
  {
    id: "w-toledo-bisagra-cristo-de-la-luz-alcazar",
    name: "Toledo: de las puertas de Bisagra al Alcázar",
    wiki: "Alcázar_of_Toledo",
    km: 1,
    visit: 30,
    desc: "Se empieza en la Puerta Antigua de Bisagra y se pasa por la Puerta Nueva; luego vienen la Puerta del Sol y la antigua mezquita del Cristo de la Luz, y se sigue por la plaza de Zocodover hasta el pie del Alcázar, el gran edificio cuadrado del casco.",
    tip: "El Cristo de la Luz es pequeño: se visita rápido, y queda justo al lado de la Puerta del Sol.",
    desde: "Puerta Antigua de Bisagra",
    hasta: "Alcázar de Toledo",
    fuentes: ["Wikivoyage"],
    path: [[39.8622,-4.0262],[39.86214,-4.02537],[39.86249,-4.02514],[39.86159,-4.02526],[39.86124,-4.02487],[39.86105,-4.024],[39.86097,-4.02457],[39.85981,-4.02349],[39.86002,-4.02187],[39.85963,-4.02153],[39.85987,-4.02111],[39.85865,-4.0211]],
    traza: [[39.8622,-4.0262],[39.86203,-4.02593],[39.86216,-4.02585],[39.86214,-4.02565],[39.86221,-4.02559],[39.86214,-4.02537],[39.86222,-4.02532],[39.86221,-4.02518],[39.86249,-4.02514],[39.86221,-4.02518],[39.86222,-4.02532],[39.86214,-4.02537],[39.86202,-4.02527],[39.86159,-4.02526],[39.86136,-4.02509],[39.86124,-4.02487],[39.86111,-4.02443],[39.86102,-4.02432],[39.86105,-4.024],[39.86097,-4.02457],[39.86093,-4.02445],[39.86051,-4.02426],[39.86005,-4.02364],[39.85981,-4.02349],[39.86002,-4.02187],[39.85963,-4.02153],[39.85987,-4.02125],[39.85987,-4.02111],[39.85945,-4.02109],[39.85944,-4.02116],[39.85945,-4.02109],[39.85865,-4.0211]],
  },
];
