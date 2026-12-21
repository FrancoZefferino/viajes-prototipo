// Paseos a pie de Bilbao. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/bilbao.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/bilbao.json.
export const PASEOS = [
  {
    id: "w-bilbao-casco-viejo-san-nicolas-san-anton",
    name: "El Casco Viejo de Bilbao: de San Nicolás a San Antón y el mercado",
    wiki: "Bilbao_Cathedral",
    km: 0.9,
    visit: 25,
    desc: "De la iglesia de San Nicolás a la Plaza Nueva, el corazón del Casco Viejo, y por sus calles peatonales: el Museo Vasco, la catedral de Santiago, el Mercado de la Ribera y la iglesia de San Antón, junto al puente del mismo nombre, a orillas de la ría.",
    tip: "El Casco Viejo es peatonal y se recorre mejor sin apuro: entre calle y calle hay bares de pintxos para parar.",
    desde: "Iglesia de San Nicolás",
    hasta: "Iglesia de San Antón",
    fuentes: ["Wikivoyage"],
    path: [[43.26022,-2.92285],[43.2596,-2.92269],[43.2596,-2.92292],[43.25852,-2.92305],[43.25824,-2.92165],[43.25838,-2.92199],[43.2568,-2.92358],[43.25693,-2.9239],[43.2568,-2.92358],[43.25562,-2.92415],[43.2554,-2.92349],[43.25497,-2.92334]],
    traza: [[43.26022,-2.92285],[43.25988,-2.92268],[43.2596,-2.92269],[43.2596,-2.92292],[43.25852,-2.92305],[43.25842,-2.922],[43.25833,-2.92195],[43.25824,-2.92165],[43.25838,-2.92199],[43.25748,-2.92283],[43.2568,-2.92358],[43.25693,-2.9239],[43.2568,-2.92358],[43.25576,-2.92415],[43.25572,-2.92408],[43.25562,-2.92415],[43.2554,-2.92349],[43.25503,-2.92349],[43.25497,-2.92334]],
  },
  {
    id: "w-bilbao-abandoibarra-guggenheim-ayuntamiento",
    name: "La ría de Bilbao: del Euskalduna al Guggenheim y el Ayuntamiento",
    wiki: "Guggenheim_Museum_Bilbao",
    km: 2.61,
    visit: 70,
    desc: "Por la orilla de la ría: del Museo Marítimo Ría de Bilbao y el Palacio Euskalduna al Museo Guggenheim, con el perro Puppy de Jeff Koons, y por el Zubizuri, el puente blanco de Calatrava, hasta el Ayuntamiento y el puente que lleva su nombre.",
    tip: "El Zubizuri resbala cuando está mojado: conviene cruzarlo con cuidado.",
    desde: "Museo Marítimo",
    hasta: "Puente del Ayuntamiento",
    fuentes: ["Wikivoyage"],
    path: [[43.26615,-2.94632],[43.26651,-2.94572],[43.26632,-2.93824],[43.26702,-2.93753],[43.26744,-2.93492],[43.26864,-2.9343],[43.26762,-2.93426],[43.26793,-2.93092],[43.26608,-2.92874],[43.26674,-2.92756],[43.26372,-2.92358],[43.26331,-2.92384]],
    traza: [[43.26615,-2.94632],[43.26638,-2.94604],[43.26651,-2.94572],[43.26648,-2.94537],[43.26632,-2.94496],[43.26595,-2.94468],[43.26655,-2.94087],[43.26658,-2.94012],[43.26652,-2.93917],[43.26628,-2.93901],[43.26641,-2.93844],[43.26632,-2.93824],[43.2665,-2.93813],[43.2665,-2.93793],[43.26658,-2.93774],[43.26702,-2.93753],[43.26703,-2.93729],[43.26695,-2.93722],[43.26744,-2.93492],[43.2679,-2.93456],[43.26808,-2.9346],[43.26864,-2.9343],[43.26808,-2.9346],[43.2679,-2.93456],[43.26762,-2.93426],[43.26795,-2.93342],[43.26798,-2.93234],[43.26785,-2.93138],[43.26801,-2.93132],[43.26793,-2.93092],[43.26783,-2.93067],[43.26729,-2.93005],[43.26663,-2.92984],[43.26664,-2.92977],[43.26651,-2.92972],[43.26663,-2.92936],[43.26608,-2.92874],[43.26628,-2.92836],[43.26615,-2.9282],[43.26627,-2.92789],[43.26658,-2.92749],[43.26671,-2.9276],[43.26674,-2.92756],[43.2665,-2.92735],[43.26553,-2.92615],[43.26437,-2.92461],[43.26372,-2.92358],[43.26364,-2.92351],[43.26347,-2.92355],[43.26331,-2.92384]],
  },
];
