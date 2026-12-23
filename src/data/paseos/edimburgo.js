// Paseos a pie de Edimburgo. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/edimburgo.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/edimburgo.json.
export const PASEOS = [
  {
    id: "w-edimburgo-milla-real-castillo-holyrood",
    name: "La Milla Real: del Castillo de Edimburgo a Holyrood",
    wiki: "Royal_Mile",
    km: 1.49,
    visit: 45,
    desc: "Entre el Castillo de Edimburgo y el palacio de Holyrood, por la Milla Real: la iglesia de Saint Giles, Canongate y el Parlamento de Escocia, obra del arquitecto Enric Miralles.",
    tip: "A Saint Giles muchos la llaman catedral, pero la Iglesia de Escocia prefiere High Kirk; el Parlamento de Enric Miralles se terminó en 2004.",
    desde: "Castillo de Edimburgo",
    hasta: "Palacio de Holyrood",
    fuentes: ["Wikivoyage"],
    path: [[55.94858,-3.19641],[55.94883,-3.19642],[55.94905,-3.19443],[55.9497,-3.19118],[55.9511,-3.18112],[55.95177,-3.1781],[55.9525,-3.17563],[55.95269,-3.17469],[55.95262,-3.17427]],
    traza: [[55.94858,-3.19641],[55.94883,-3.19642],[55.9489,-3.19542],[55.94905,-3.19468],[55.94905,-3.19443],[55.94928,-3.19362],[55.9497,-3.19118],[55.9505,-3.18499],[55.9511,-3.18112],[55.95177,-3.1781],[55.95232,-3.17603],[55.95237,-3.17607],[55.9525,-3.17563],[55.95248,-3.17535],[55.95269,-3.17469],[55.95265,-3.17462],[55.95269,-3.17444],[55.95262,-3.17427]],
  },
  {
    id: "w-edimburgo-ciudad-nueva-calton-hill",
    name: "Ciudad Nueva: de Charlotte Square a Calton Hill",
    wiki: "Calton_Hill",
    km: 1.92,
    visit: 60,
    desc: "Entre Charlotte Square y Calton Hill, por la Ciudad Nueva: George Street, St Andrew Square y, arriba, los monumentos de la colina con vistas amplias sobre Edimburgo.",
    tip: "El Monumento Nacional de Calton Hill, en homenaje a los escoceses caídos en las guerras napoleónicas, quiso imitar al Partenón pero se quedó sin fondos.",
    desde: "Charlotte Square",
    hasta: "Calton Hill",
    fuentes: ["Wikivoyage"],
    path: [[55.9519,-3.20664],[55.95285,-3.20014],[55.95412,-3.19442],[55.95468,-3.19418],[55.9549,-3.19283],[55.95367,-3.19163],[55.95386,-3.19041],[55.95318,-3.18917],[55.95403,-3.18505],[55.95437,-3.18498],[55.95439,-3.18354],[55.95506,-3.18261]],
    traza: [[55.9519,-3.20664],[55.95186,-3.20661],[55.9519,-3.2064],[55.95185,-3.20637],[55.95231,-3.2037],[55.95233,-3.20328],[55.9524,-3.20316],[55.95285,-3.20054],[55.9528,-3.20044],[55.95285,-3.20014],[55.95293,-3.20004],[55.95309,-3.20013],[55.95354,-3.19745],[55.9537,-3.19719],[55.95366,-3.19711],[55.95412,-3.19442],[55.95417,-3.19434],[55.95444,-3.1945],[55.95452,-3.19408],[55.95468,-3.19418],[55.9549,-3.19283],[55.95491,-3.19274],[55.95473,-3.19253],[55.95392,-3.19211],[55.95396,-3.1918],[55.95367,-3.19163],[55.95386,-3.19041],[55.95365,-3.19002],[55.95368,-3.18984],[55.95335,-3.18967],[55.95337,-3.18941],[55.95319,-3.18932],[55.95318,-3.18917],[55.95334,-3.18832],[55.9534,-3.1883],[55.95342,-3.18815],[55.95352,-3.18815],[55.95403,-3.18505],[55.95437,-3.18498],[55.95435,-3.18371],[55.95439,-3.18354],[55.95469,-3.18297],[55.95503,-3.18288],[55.95506,-3.18261]],
  },
  {
    id: "w-edimburgo-dean-village-jardin-botanico",
    name: "El Water of Leith: de Dean Village al Jardín Botánico",
    wiki: "Dean_Village",
    km: 2.34,
    visit: 70,
    desc: "Entre Dean Village y el Real Jardín Botánico, por el sendero del Water of Leith: el antiguo caserío en el fondo del valle, el puente Dean de Telford y el barrio de Stockbridge.",
    tip: "El Dean Bridge es una de las últimas grandes obras del ingeniero Thomas Telford y se aprecia mejor desde abajo, en el sendero, que desde la calle.",
    desde: "Dean Village",
    hasta: "Real Jardín Botánico",
    fuentes: ["Wikivoyage"],
    path: [[55.95195,-3.21799],[55.95235,-3.21813],[55.95229,-3.21643],[55.95279,-3.21589],[55.95282,-3.21284],[55.95652,-3.21083],[55.95824,-3.2087],[55.96126,-3.21205],[55.96229,-3.21124],[55.9644,-3.21291],[55.96554,-3.21118],[55.96567,-3.2094]],
    traza: [[55.95195,-3.21799],[55.9523,-3.21818],[55.95235,-3.21813],[55.95248,-3.21736],[55.95229,-3.21643],[55.95279,-3.21589],[55.95282,-3.21536],[55.95271,-3.21368],[55.95273,-3.2131],[55.95282,-3.21284],[55.9533,-3.21232],[55.95536,-3.21131],[55.95582,-3.21094],[55.95612,-3.2104],[55.95621,-3.21048],[55.95628,-3.21037],[55.95652,-3.21083],[55.95736,-3.20967],[55.95799,-3.20907],[55.9581,-3.20893],[55.95807,-3.20883],[55.95824,-3.2087],[55.95869,-3.20851],[55.95865,-3.2087],[55.95883,-3.20894],[55.95901,-3.20907],[55.95904,-3.20896],[55.95911,-3.20897],[55.95885,-3.20987],[55.95903,-3.20984],[55.95985,-3.2106],[55.95988,-3.21085],[55.95999,-3.21099],[55.96126,-3.21205],[55.96191,-3.21184],[55.96215,-3.21131],[55.96229,-3.21124],[55.96268,-3.2114],[55.96269,-3.21159],[55.96278,-3.21173],[55.9644,-3.21291],[55.96451,-3.21238],[55.96439,-3.2123],[55.96443,-3.21212],[55.96453,-3.21219],[55.96455,-3.21209],[55.96473,-3.21223],[55.96531,-3.21158],[55.96554,-3.21118],[55.96573,-3.21045],[55.96567,-3.2094]],
  },
];
