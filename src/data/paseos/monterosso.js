// Paseos a pie de Monterosso al Mare (Cinque Terre). Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/monterosso.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/monterosso.json.
export const PASEOS = [
  {
    id: "w-monterosso-gigante-san-giovanni",
    name: "De la estatua del Gigante a la iglesia de San Giovanni",
    wiki: "Monterosso_al_Mare",
    km: 1.02,
    visit: 35,
    desc: "Un paseo corto por Monterosso, el pueblo más playero de Cinque Terre: de la estatua del Gigante, al final de la playa de Fegina, a la estación de tren y a la iglesia de San Giovanni Battista.",
    tip: "Wikivoyage recomienda no perderse la gran estatua que sostiene una terraza, al final de la playa: es la del Gigante.",
    desde: "Estatua del Gigante",
    hasta: "Iglesia de San Juan Bautista",
    fuentes: ["Wikivoyage"],
    path: [[44.14432,9.64384],[44.14477,9.64448],[44.14501,9.64515],[44.14577,9.64978],[44.14573,9.65125],[44.14538,9.65351],[44.14576,9.65444],[44.14619,9.65495],[44.14666,9.65472]],
    traza: [[44.14432,9.64384],[44.14464,9.64444],[44.14477,9.64448],[44.14501,9.64515],[44.14536,9.64754],[44.14564,9.64863],[44.14577,9.64978],[44.14573,9.65125],[44.14543,9.6527],[44.14538,9.65351],[44.14576,9.65444],[44.14619,9.65495],[44.14632,9.65499],[44.14642,9.65484],[44.14666,9.65472]],
  },
];
