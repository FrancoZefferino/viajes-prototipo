// Paseos a pie de Mont Saint-Michel. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/montsaintmichel.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/montsaintmichel.json.
export const PASEOS = [
  {
    id: "w-montsaintmichel-pasarela-abadia",
    name: "Mont-Saint-Michel: de la pasarela a la abadía por la Grande Rue",
    wiki: "Mont-Saint-Michel_Abbey",
    km: 1.22,
    visit: 40,
    desc: "El paseo cruza la pasarela que une el continente con el Mont-Saint-Michel, entra a la isla por la Porte de l'Avancée, la puerta principal, y sigue por la Grande Rue hasta la iglesia de Saint-Pierre y la abadía, en lo alto.",
    tip: "La Grande Rue está llena de comercios y de visitantes; las murallas, a las que se llega por una escalera, dan vistas a las llanuras de marea y suelen estar menos concurridas.",
    desde: "Pasarela de acceso",
    hasta: "Abbaye du Mont-Saint-Michel",
    fuentes: ["Wikivoyage"],
    path: [[48.62866,-1.50619],[48.63003,-1.50676],[48.63092,-1.50747],[48.63419,-1.51129],[48.63499,-1.51135],[48.63517,-1.51029],[48.63564,-1.50995],[48.63614,-1.50998],[48.63667,-1.51054],[48.63663,-1.51083],[48.63612,-1.51082],[48.6359,-1.5112]],
    traza: [[48.62866,-1.50619],[48.6294,-1.50643],[48.63003,-1.50676],[48.63092,-1.50747],[48.63222,-1.50882],[48.63419,-1.51129],[48.63441,-1.51116],[48.63489,-1.5114],[48.63499,-1.51135],[48.635,-1.51118],[48.63507,-1.51114],[48.63503,-1.51084],[48.63517,-1.51029],[48.63564,-1.50995],[48.63614,-1.50998],[48.63625,-1.51006],[48.6362,-1.5101],[48.6364,-1.51015],[48.63667,-1.51054],[48.63663,-1.51083],[48.63612,-1.51082],[48.63613,-1.51092],[48.6359,-1.5112]],
  },
];
