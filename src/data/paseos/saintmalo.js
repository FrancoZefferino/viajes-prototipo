// Paseos a pie de Saint-Malo. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/saintmalo.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/saintmalo.json.
export const PASEOS = [
  {
    id: "w-saintmalo-castillo-catedral-demeure",
    name: "Saint-Malo: del castillo a la catedral y al antiguo Pont roulant",
    wiki: "Château_de_Saint-Malo",
    km: 1.22,
    visit: 30,
    desc: "El paseo recorre el casco amurallado de Saint-Malo, la ciudad intramuros: sale del castillo, en el extremo norte, pasa por la catedral y por la Demeure de Corsaire, una antigua casa de armador, y termina en el lugar del antiguo Pont roulant, junto al puerto.",
    tip: "Desde las murallas, que rodean la ciudad vieja con forma de D, se ven las torres de defensa.",
    desde: "Château de Saint-Malo",
    hasta: "Antiguo Pont roulant",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[48.65133,-2.02297],[48.65056,-2.02485],[48.64933,-2.02507],[48.64925,-2.02557],[48.64933,-2.02507],[48.64901,-2.02394],[48.64695,-2.0243],[48.64713,-2.02354],[48.64648,-2.02354],[48.64638,-2.02318],[48.64438,-2.02284],[48.64372,-2.02241]],
    traza: [[48.65133,-2.02297],[48.65127,-2.02291],[48.6511,-2.0232],[48.65121,-2.02332],[48.65112,-2.02367],[48.65097,-2.02361],[48.65056,-2.02485],[48.65035,-2.02477],[48.64933,-2.02507],[48.64935,-2.02521],[48.64926,-2.02531],[48.64925,-2.02557],[48.64926,-2.02531],[48.64935,-2.02521],[48.64933,-2.02507],[48.64901,-2.02394],[48.64825,-2.02424],[48.64695,-2.0243],[48.64704,-2.02429],[48.64716,-2.02369],[48.64713,-2.02354],[48.64654,-2.02348],[48.64648,-2.02354],[48.64638,-2.02318],[48.64604,-2.02325],[48.64482,-2.02294],[48.64447,-2.02275],[48.64438,-2.02284],[48.64372,-2.02241]],
  },
  {
    id: "w-saintmalo-pont-roulant-solidor",
    name: "Saint-Malo: del antiguo Pont roulant a la Tour Solidor",
    wiki: "Solidor_Tower",
    km: 1.72,
    visit: 45,
    desc: "Por los muelles, el paseo une el lugar del antiguo Pont roulant, que comunicaba Saint-Malo con Saint-Servan, y la Tour Solidor, en ese barrio, que Saint-Malo incorporó en 1967.",
    tip: "La Tour Solidor queda junto al agua, en el barrio de Saint-Servan.",
    desde: "Antiguo Pont roulant",
    hasta: "Tour Solidor",
    fuentes: ["Wikivoyage","Wikidata"],
    path: [[48.64372,-2.02241],[48.64314,-2.02229],[48.6424,-2.0209],[48.64194,-2.02095],[48.64029,-2.01887],[48.63865,-2.01889],[48.6367,-2.02087],[48.63588,-2.02295],[48.63517,-2.02152],[48.63474,-2.02172],[48.63507,-2.02418],[48.63405,-2.02596]],
    traza: [[48.64372,-2.02241],[48.64351,-2.02226],[48.6433,-2.02234],[48.64314,-2.02229],[48.64299,-2.02206],[48.6428,-2.02149],[48.6424,-2.0209],[48.64223,-2.0208],[48.64194,-2.02095],[48.64178,-2.02066],[48.64171,-2.0202],[48.64133,-2.01963],[48.64068,-2.01923],[48.64029,-2.01887],[48.64017,-2.01903],[48.63999,-2.01907],[48.63898,-2.01881],[48.63865,-2.01889],[48.63833,-2.0191],[48.63799,-2.01942],[48.63795,-2.01957],[48.63789,-2.01952],[48.63735,-2.02003],[48.6367,-2.02087],[48.63619,-2.0218],[48.63588,-2.02295],[48.63576,-2.02299],[48.63559,-2.02273],[48.63517,-2.02152],[48.63506,-2.0215],[48.63483,-2.02172],[48.63479,-2.02166],[48.63474,-2.02172],[48.63512,-2.02265],[48.63512,-2.023],[48.635,-2.02321],[48.63501,-2.02413],[48.63507,-2.02418],[48.63481,-2.02484],[48.63414,-2.02563],[48.63405,-2.02596]],
  },
];
