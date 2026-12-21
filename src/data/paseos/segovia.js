// Paseos a pie de Segovia. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/segovia.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/segovia.json.
export const PASEOS = [
  {
    id: "w-segovia-acueducto-catedral-alcazar",
    name: "Segovia: del Acueducto a la Catedral y el Alcázar",
    wiki: "Aqueduct_of_Segovia",
    km: 1.55,
    visit: 45,
    desc: "Del Acueducto romano y la plaza del Azoguejo hacia el casco antiguo, con la iglesia de San Martín y la Catedral, hasta el Alcázar, en el extremo oeste del peñasco.",
    tip: "No se puede caminar sobre el Acueducto: el mejor mirador está en lo alto de la escalera de entrada al casco antiguo, en el Postigo del Consuelo.",
    desde: "Acueducto de Segovia",
    hasta: "Real Alcázar de Segovia",
    fuentes: ["Wikivoyage"],
    path: [[40.94794,-4.11785],[40.94784,-4.12055],[40.94934,-4.12353],[40.95002,-4.12406],[40.95073,-4.12564],[40.95042,-4.12595],[40.95063,-4.12565],[40.95095,-4.12605],[40.9524,-4.13018],[40.95269,-4.13022],[40.95246,-4.1314],[40.95268,-4.13238]],
    traza: [[40.94794,-4.11785],[40.94784,-4.11807],[40.94789,-4.11954],[40.94781,-4.12026],[40.94784,-4.12055],[40.94803,-4.12073],[40.94845,-4.1215],[40.94882,-4.12204],[40.94881,-4.12199],[40.94906,-4.12255],[40.94934,-4.12353],[40.95002,-4.12406],[40.95007,-4.12442],[40.95073,-4.12564],[40.95067,-4.1257],[40.95063,-4.12565],[40.95042,-4.12595],[40.95063,-4.12565],[40.95076,-4.12587],[40.95082,-4.12581],[40.95095,-4.12605],[40.95126,-4.1269],[40.95141,-4.12753],[40.95182,-4.12823],[40.95231,-4.12947],[40.95248,-4.12998],[40.95249,-4.13008],[40.9524,-4.13009],[40.9524,-4.13018],[40.95269,-4.13022],[40.95259,-4.13049],[40.95246,-4.1314],[40.9525,-4.13181],[40.95268,-4.13238]],
  },
  {
    id: "w-segovia-zuloaga-san-esteban-san-andres",
    name: "Segovia: del Museo Zuloaga a San Esteban y la Puerta de San Andrés",
    wiki: "Church_of_San_Esteban_(Segovia)",
    km: 1.37,
    visit: 40,
    desc: "Por el norte del casco antiguo, del Museo Zuloaga a la iglesia de San Esteban, la casa-museo de Machado y la iglesia de San Andrés, hasta la puerta de San Andrés, en la muralla.",
    tip: "San Esteban se mira desde fuera: su gran campanario no tiene acceso.",
    desde: "Museo Zuloaga",
    hasta: "Puerta de San Andrés",
    fuentes: ["Wikivoyage"],
    path: [[40.95105,-4.11734],[40.95047,-4.11775],[40.95168,-4.11919],[40.9515,-4.12195],[40.95199,-4.12453],[40.95177,-4.12539],[40.95101,-4.12621],[40.95155,-4.12781],[40.95094,-4.12758],[40.95078,-4.12706],[40.95054,-4.12737],[40.94977,-4.12714]],
    traza: [[40.95105,-4.11734],[40.95108,-4.11748],[40.95047,-4.11775],[40.951,-4.11852],[40.95168,-4.11919],[40.95169,-4.12164],[40.95168,-4.12179],[40.9515,-4.12195],[40.95167,-4.12232],[40.95186,-4.123],[40.95171,-4.12306],[40.95174,-4.12338],[40.95167,-4.12337],[40.95194,-4.12409],[40.95188,-4.1243],[40.95199,-4.12453],[40.95184,-4.12457],[40.95187,-4.12509],[40.95182,-4.12509],[40.95177,-4.12539],[40.95101,-4.12621],[40.95126,-4.1269],[40.95141,-4.12753],[40.95155,-4.12781],[40.95145,-4.12761],[40.95115,-4.12769],[40.9511,-4.12758],[40.95094,-4.12758],[40.95078,-4.12706],[40.95054,-4.12737],[40.95003,-4.12728],[40.94977,-4.12714]],
  },
];
