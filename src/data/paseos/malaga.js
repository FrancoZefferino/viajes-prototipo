// Paseos a pie de Málaga. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/malaga.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/malaga.json.
export const PASEOS = [
  {
    id: "w-malaga-thyssen-catedral-teatro-romano",
    name: "Del Museo Thyssen al Teatro Romano, por la Catedral y el Museo Picasso",
    wiki: "Málaga_Cathedral",
    km: 0.86,
    visit: 20,
    desc: "Del Museo Carmen Thyssen a la Plaza de la Constitución y la Catedral, en pleno centro. Sigue el Museo Picasso Málaga y, para terminar, el Teatro Romano, al pie de la Alcazaba, la fortaleza morisca de la colina.",
    tip: "Es un paseo para ir de museo en museo; el Teatro Romano se ve desde el mirador de la plaza, sin entrar.",
    desde: "Museo Carmen Thyssen",
    hasta: "Teatro Romano",
    fuentes: ["Wikivoyage"],
    path: [[36.72135,-4.42307],[36.72126,-4.42158],[36.72069,-4.42011],[36.72073,-4.41938],[36.72168,-4.41857],[36.72203,-4.41791],[36.72174,-4.41761],[36.72174,-4.41716],[36.72055,-4.41733],[36.72069,-4.417],[36.72095,-4.41684],[36.72098,-4.41697]],
    traza: [[36.72135,-4.42307],[36.72126,-4.42158],[36.7208,-4.42012],[36.72069,-4.42011],[36.72073,-4.41938],[36.72096,-4.41925],[36.72168,-4.41857],[36.72193,-4.41828],[36.72203,-4.41791],[36.72186,-4.4178],[36.72174,-4.41761],[36.7218,-4.41754],[36.72174,-4.41716],[36.72055,-4.41733],[36.72056,-4.4172],[36.72062,-4.4172],[36.72059,-4.41716],[36.72069,-4.417],[36.72093,-4.41691],[36.72095,-4.41684],[36.72098,-4.41697]],
  },
  {
    id: "w-malaga-aduana-pompidou-malagueta",
    name: "Del Palacio de la Aduana al Muelle Uno y la playa de La Malagueta",
    wiki: "Palacio_de_la_Aduana",
    km: 1,
    visit: 25,
    desc: "Del Palacio de la Aduana, donde está el Museo de Málaga, por el Paseo del Parque hasta el puerto, con el Centre Pompidou de Muelle Uno, y de ahí a la playa de La Malagueta, la más cercana al centro.",
    tip: "El Muelle Uno tiene bares y restaurantes frente al puerto; los fines de semana suele haber conciertos y puestos de mercado.",
    desde: "Palacio de la Aduana",
    hasta: "Playa de La Malagueta",
    fuentes: ["Wikivoyage"],
    path: [[36.71974,-4.4169],[36.72001,-4.41655],[36.71967,-4.41597],[36.72004,-4.41276],[36.71989,-4.41238],[36.71951,-4.41234],[36.71932,-4.41276],[36.71916,-4.41236],[36.71871,-4.41237],[36.71837,-4.41032],[36.71799,-4.4098],[36.71735,-4.4098]],
    traza: [[36.71974,-4.4169],[36.72001,-4.41655],[36.71967,-4.41608],[36.71967,-4.41597],[36.71998,-4.41485],[36.7197,-4.41473],[36.72006,-4.41345],[36.72004,-4.41276],[36.71989,-4.41238],[36.71951,-4.41234],[36.71932,-4.41276],[36.71919,-4.41268],[36.71916,-4.41236],[36.71871,-4.41237],[36.71855,-4.41183],[36.71837,-4.41032],[36.71799,-4.4098],[36.7178,-4.41003],[36.71773,-4.40991],[36.7177,-4.40995],[36.7176,-4.40986],[36.71753,-4.40998],[36.71735,-4.4098]],
  },
];
