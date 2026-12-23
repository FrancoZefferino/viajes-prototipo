// Paseos a pie de Brașov. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/brasov.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/brasov.json.
export const PASEOS = [
  {
    id: "w-brasov-plaza-del-consejo-schei",
    name: "De la plaza del Consejo al barrio de Schei",
    wiki: "Biserica_Neagră",
    km: 1.11,
    visit: 30,
    desc: "Entre la plaza del Consejo y la iglesia de San Nicolás, en Schei: la Iglesia Negra y la puerta Schei, la salida de la ciudad amurallada hacia el viejo barrio.",
    tip: "La puerta Schei, de 1828, reemplazó a la de Santa Catalina, por la que apenas pasaba un caballo con su carro.",
    desde: "Plaza del Consejo",
    hasta: "Iglesia de San Nicolás",
    fuentes: ["Wikivoyage"],
    path: [[45.64186,25.58894],[45.6413,25.58869],[45.6411,25.58741],[45.64074,25.58671],[45.63957,25.58733],[45.63906,25.58615],[45.63909,25.58547],[45.63881,25.58555],[45.63807,25.58442],[45.63679,25.58189],[45.63622,25.58228],[45.63539,25.5821]],
    traza: [[45.64186,25.58894],[45.6413,25.58869],[45.64107,25.58753],[45.6411,25.58741],[45.64074,25.58671],[45.63957,25.58733],[45.63906,25.58615],[45.63911,25.58611],[45.63901,25.58576],[45.63914,25.58566],[45.63909,25.58547],[45.63881,25.58555],[45.63813,25.58438],[45.63807,25.58442],[45.63679,25.58189],[45.63622,25.58228],[45.63583,25.5823],[45.63539,25.5821]],
  },
  {
    id: "w-brasov-murallas-bastiones",
    name: "Por detrás de las murallas: de bastión a bastión",
    wiki: "Biserica_Neagră",
    km: 0.83,
    visit: 20,
    desc: "Entre el bastión Graft y el bastión de los Tejedores, por fuera y junto a las murallas: la puerta Schei y el costado de la ciudad vieja al pie del monte Tâmpa.",
    tip: "El bastión de los Tejedores es el mejor conservado de la ciudad amurallada y guarda una maqueta de la Brașov del siglo XVII.",
    desde: "Bastión Graft",
    hasta: "Bastión de los Tejedores",
    fuentes: ["Wikivoyage"],
    path: [[45.64256,25.58732],[45.64086,25.58572],[45.6407,25.58562],[45.64039,25.58596],[45.64017,25.58548],[45.63907,25.58601],[45.63939,25.58691],[45.63803,25.58784],[45.63728,25.5888]],
    traza: [[45.64256,25.58732],[45.64159,25.58632],[45.64086,25.58572],[45.6407,25.58562],[45.64053,25.58572],[45.64039,25.58596],[45.64017,25.58548],[45.63907,25.58601],[45.63911,25.58611],[45.63906,25.58615],[45.63939,25.58691],[45.63803,25.58784],[45.63728,25.5888]],
  },
];
