// Paseos a pie de Santiago de Compostela. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/santiago.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/santiago.json.
export const PASEOS = [
  {
    id: "w-santiago-obradoiro-catedral-quintana",
    name: "Santiago: del Obradoiro a la Catedral, Praterías y la Quintana",
    wiki: "Santiago_de_Compostela_Cathedral",
    km: 0.98,
    visit: 25,
    desc: "Del Hostal dos Reis Católicos a la plaza del Obradoiro y la Catedral, por Praterías y su fuente de los Caballos hasta la plaza de la Quintana, y de ahí a la iglesia de la Compañía.",
    tip: "Praterías ofrece una buena vista de la Catedral; las bocas de su fuente son caballos.",
    desde: "Hostal dos Reis Católicos",
    hasta: "Iglesia de la Compañía",
    fuentes: ["Wikivoyage"],
    path: [[42.88142,-8.54544],[42.88094,-8.54536],[42.88049,-8.54575],[42.87976,-8.54513],[42.87889,-8.54514],[42.87879,-8.54449],[42.87868,-8.54454],[42.8802,-8.54416],[42.8807,-8.54351],[42.87998,-8.54349],[42.87964,-8.54221],[42.87846,-8.54238]],
    traza: [[42.88142,-8.54544],[42.88094,-8.54536],[42.88094,-8.54543],[42.88049,-8.54575],[42.88007,-8.54529],[42.87976,-8.54513],[42.8792,-8.54506],[42.87889,-8.54514],[42.87879,-8.54449],[42.87868,-8.54454],[42.87963,-8.54423],[42.87984,-8.54419],[42.87985,-8.54426],[42.8802,-8.54416],[42.88051,-8.54373],[42.8807,-8.54372],[42.8807,-8.54351],[42.87998,-8.54349],[42.87987,-8.54281],[42.87971,-8.54256],[42.87972,-8.54229],[42.87964,-8.54221],[42.87936,-8.54218],[42.87908,-8.54237],[42.87855,-8.5423],[42.87854,-8.5424],[42.87846,-8.54238]],
  },
  {
    id: "w-santiago-san-martino-bonaval-cgac",
    name: "Santiago: de la Quintana a Bonaval y el CGAC",
    wiki: "Centro_Galego_de_Arte_Contemporánea",
    km: 0.82,
    visit: 20,
    desc: "De la plaza de la Quintana, junto a la Catedral, por el monasterio de San Martiño Pinario a Santo Domingo de Bonaval, con el Museo do Pobo Galego, y de ahí al Centro Galego de Arte Contemporánea.",
    tip: "Santo Domingo de Bonaval queda sobre una colina, fuera de las antiguas murallas de la ciudad, junto al camino de peregrinación.",
    desde: "Plaza de la Quintana",
    hasta: "Centro Galego de Arte Contemporánea",
    fuentes: ["Wikivoyage"],
    path: [[42.88056,-8.5435],[42.88118,-8.54422],[42.88123,-8.54382],[42.88227,-8.54369],[42.8821,-8.54371],[42.88209,-8.54195],[42.88188,-8.54157],[42.88163,-8.5416],[42.88186,-8.54033],[42.88251,-8.53911],[42.88241,-8.53937],[42.88255,-8.53938]],
    traza: [[42.88056,-8.5435],[42.8807,-8.54351],[42.8807,-8.54372],[42.88076,-8.54372],[42.88087,-8.54396],[42.88094,-8.54398],[42.88094,-8.54415],[42.88118,-8.54422],[42.88123,-8.54382],[42.88142,-8.54387],[42.88148,-8.54372],[42.88201,-8.54383],[42.8821,-8.54371],[42.88218,-8.54378],[42.88217,-8.54372],[42.88227,-8.54369],[42.88217,-8.54372],[42.88218,-8.54378],[42.8821,-8.54371],[42.88215,-8.54305],[42.88206,-8.54244],[42.88218,-8.54239],[42.88209,-8.54195],[42.88199,-8.542],[42.88188,-8.54157],[42.88163,-8.5416],[42.88183,-8.54098],[42.88186,-8.54033],[42.88218,-8.5397],[42.88253,-8.53919],[42.88251,-8.53911],[42.88253,-8.53919],[42.88241,-8.53937],[42.8825,-8.53945],[42.88255,-8.53938]],
  },
];
