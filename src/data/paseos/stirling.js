// Paseos a pie de Stirling. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/stirling.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/stirling.json.
export const PASEOS = [
  {
    id: "w-stirling-casco-antiguo-castillo",
    name: "Por el casco antiguo de Stirling hasta el castillo",
    wiki: "Stirling_Castle",
    km: 0.94,
    visit: 25,
    desc: "Entre la peatonal Port Street y el castillo de Stirling: King Street, la antigua cárcel, la iglesia Holy Rude, la fachada de Mar's Wark y la calle del castillo, en lo alto del peñón.",
    tip: "En la iglesia Holy Rude, del siglo XV y con vitrales, fue coronado Jacobo VI de Escocia; al lado hay un cementerio antiguo.",
    desde: "Port Street",
    hasta: "Castillo de Stirling",
    fuentes: ["Wikivoyage"],
    path: [[56.11699,-3.93675],[56.1175,-3.9368],[56.12067,-3.94375],[56.12234,-3.94446],[56.12306,-3.94611]],
    traza: [[56.11699,-3.93675],[56.1175,-3.9368],[56.11834,-3.93841],[56.11835,-3.93879],[56.11847,-3.9389],[56.11899,-3.93993],[56.12067,-3.94375],[56.12101,-3.944],[56.12114,-3.94394],[56.12125,-3.94405],[56.12184,-3.94413],[56.12234,-3.94446],[56.12257,-3.94485],[56.12306,-3.94611]],
  },
  {
    id: "w-stirling-castillo-puente-viejo",
    name: "Del castillo de Stirling al puente viejo sobre el Forth",
    wiki: "Stirling_Old_Bridge",
    km: 1.27,
    visit: 35,
    desc: "Entre el castillo y el puente viejo de Stirling, bajando del peñón hacia el río Forth: las calles de la parte alta y, al final, el puente de piedra, hoy peatonal.",
    tip: "El puente viejo es hoy solo para caminar; aguas arriba estaba el puente de madera de la batalla de Stirling Bridge, en 1297.",
    desde: "Castillo de Stirling",
    hasta: "Puente viejo",
    fuentes: ["Wikivoyage"],
    path: [[56.12306,-3.94611],[56.12275,-3.94528],[56.12328,-3.94532],[56.12289,-3.94495],[56.1222,-3.94224],[56.12307,-3.94158],[56.12665,-3.94127],[56.12762,-3.94064],[56.12751,-3.94028],[56.12767,-3.93993],[56.12831,-3.9392],[56.12862,-3.9368]],
    traza: [[56.12306,-3.94611],[56.12275,-3.94528],[56.12314,-3.94543],[56.12328,-3.94532],[56.12289,-3.94495],[56.12249,-3.94368],[56.1222,-3.94224],[56.12307,-3.94158],[56.12536,-3.94137],[56.12552,-3.94118],[56.12665,-3.94127],[56.12762,-3.94064],[56.12751,-3.94028],[56.12767,-3.93993],[56.12818,-3.93925],[56.12831,-3.9392],[56.12831,-3.93832],[56.1284,-3.93807],[56.12862,-3.9368]],
  },
];
