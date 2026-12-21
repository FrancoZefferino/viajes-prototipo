// Paseos a pie de Tréveris. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/treveris.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/treveris.json.
export const PASEOS = [
  {
    id: "w-treveris-porta-nigra-catedral-aula-palatina",
    name: "Tréveris: de la Porta Nigra a la catedral y a la Aula Palatina",
    wiki: "Porta_Nigra",
    km: 0.95,
    visit: 25,
    desc: "El paseo sale de la Porta Nigra, la gran puerta romana de la ciudad, pasa por el Hauptmarkt, la plaza del mercado, llega a la catedral y a la Liebfrauenkirche, y termina en la Aula Palatina, la basílica de Constantino.",
    tip: "La Liebfrauenkirche está pegada a la catedral y es una de las primeras construcciones góticas de Alemania.",
    desde: "Porta Nigra",
    hasta: "Aula Palatina",
    fuentes: ["Wikivoyage"],
    path: [[49.75971,6.64391],[49.75717,6.64163],[49.75671,6.64152],[49.75632,6.64278],[49.7561,6.64274],[49.75611,6.64306],[49.7561,6.64274],[49.75523,6.64273],[49.75407,6.6423],[49.75352,6.64306],[49.75324,6.6429],[49.75323,6.64318]],
    traza: [[49.75971,6.64391],[49.75956,6.6439],[49.75717,6.64163],[49.75671,6.64152],[49.75632,6.64278],[49.7561,6.64274],[49.75611,6.64306],[49.7561,6.64274],[49.75523,6.64273],[49.75475,6.64251],[49.75449,6.64245],[49.75448,6.64251],[49.75436,6.64233],[49.75407,6.6423],[49.7539,6.64266],[49.75383,6.64269],[49.75376,6.6425],[49.75352,6.64306],[49.75324,6.6429],[49.75319,6.64316],[49.75323,6.64318]],
  },
  {
    id: "w-treveris-barbarathermen-karl-marx-haus-landesmuseum",
    name: "Tréveris: de las Barbarathermen a la casa de Marx y al Landesmuseum",
    wiki: "Barbara_Baths",
    km: 1.55,
    visit: 40,
    desc: "El paseo sale de las ruinas de las Barbarathermen, las termas romanas junto al río, entra en la ciudad hasta la casa donde nació Karl Marx, hoy convertida en museo, y termina en el Rheinisches Landesmuseum, el museo arqueológico.",
    tip: "En la casa de Karl Marx hay un museo sobre Marx y el marxismo, en el lugar donde nació, en 1818.",
    desde: "Barbarathermen",
    hasta: "Landesmuseum",
    fuentes: ["Wikivoyage"],
    path: [[49.75013,6.63023],[49.75028,6.63117],[49.75231,6.63232],[49.75422,6.63666],[49.75351,6.63869],[49.75348,6.63945],[49.75382,6.63982],[49.75376,6.6425],[49.75352,6.64306],[49.75301,6.64301],[49.75272,6.64437],[49.75174,6.64468]],
    traza: [[49.75013,6.63023],[49.75021,6.63074],[49.75018,6.63092],[49.75028,6.63117],[49.75051,6.63118],[49.75051,6.6313],[49.75096,6.63152],[49.75096,6.63159],[49.75231,6.63232],[49.75262,6.63329],[49.75315,6.63459],[49.75319,6.63454],[49.75374,6.63561],[49.75415,6.63619],[49.75413,6.63645],[49.75422,6.63666],[49.75389,6.63795],[49.75351,6.63869],[49.75355,6.63937],[49.75348,6.63945],[49.75378,6.63968],[49.75382,6.63982],[49.75366,6.64024],[49.75371,6.64041],[49.75366,6.6409],[49.7537,6.64096],[49.75359,6.64207],[49.75371,6.64217],[49.75376,6.6425],[49.75352,6.64306],[49.75316,6.64285],[49.75311,6.64305],[49.75301,6.64301],[49.75272,6.64437],[49.75241,6.64424],[49.7524,6.64433],[49.75222,6.64431],[49.75207,6.64473],[49.75191,6.6448],[49.75174,6.64468]],
  },
];
