// Paseos a pie de Aix-en-Provence. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/aixenprovence.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/aixenprovence.json.
export const PASEOS = [
  {
    id: "w-aixenprovence-mirabeau-albertas-saint-sauveur",
    name: "Aix-en-Provence: del Cours Mirabeau a la catedral de Saint-Sauveur",
    wiki: "Fontaine_de_la_Rotonde",
    km: 1.5,
    visit: 40,
    desc: "El paseo recorre el Cours Mirabeau, la gran avenida de Aix, hasta la fuente de la Rotonde, sigue por la Place d'Albertas y termina en la catedral de Saint-Sauveur.",
    tip: "La catedral de Saint-Sauveur conserva columnas romanas y partes del baptisterio de una iglesia cristiana del siglo VI.",
    desde: "Place des Quatre-Dauphins",
    hasta: "Catedral de Saint-Sauveur",
    fuentes: ["Wikivoyage"],
    path: [[43.52529,5.45022],[43.52671,5.44991],[43.52628,5.44618],[43.52643,5.4456],[43.52675,5.4486],[43.52777,5.44829],[43.52792,5.44869],[43.52858,5.44773],[43.5294,5.44773],[43.52948,5.44829],[43.5301,5.44771],[43.53173,5.44702]],
    traza: [[43.52529,5.45022],[43.52533,5.45027],[43.5254,5.45016],[43.52671,5.44991],[43.52628,5.44618],[43.52638,5.44616],[43.52633,5.44567],[43.52643,5.4456],[43.52633,5.44567],[43.52636,5.44599],[43.5267,5.44855],[43.52675,5.4486],[43.52734,5.44852],[43.52777,5.44829],[43.52792,5.44869],[43.52786,5.44853],[43.52858,5.44773],[43.5294,5.44773],[43.52948,5.44829],[43.53017,5.44796],[43.5301,5.44771],[43.53029,5.44771],[43.53097,5.44743],[43.53148,5.447],[43.53153,5.44714],[43.53173,5.44702]],
  },
  {
    id: "w-aixenprovence-saint-sauveur-cezanne",
    name: "Aix-en-Provence: de la catedral al taller de Cézanne",
    wiki: "Cézanne's_studio",
    km: 1.29,
    visit: 35,
    desc: "El paseo va del Hôtel de Ville a la catedral de Saint-Sauveur y sigue por la Avenue Paul Cézanne hasta el Atelier Cézanne, el estudio del pintor.",
    tip: "El Atelier Cézanne ofrece visitas guiadas y audioguía en inglés.",
    desde: "Hôtel de Ville",
    hasta: "Atelier Cézanne",
    fuentes: ["Wikivoyage"],
    path: [[43.5298,5.44768],[43.53173,5.44702],[43.53159,5.44638],[43.53188,5.44621],[43.53236,5.44607],[43.53254,5.44645],[43.53347,5.44576],[43.53443,5.44557],[43.53724,5.44686],[43.53917,5.44636],[43.53874,5.44637],[43.53877,5.44609]],
    traza: [[43.5298,5.44768],[43.53029,5.44771],[43.53097,5.44743],[43.53148,5.447],[43.53153,5.44714],[43.53173,5.44702],[43.53171,5.44694],[43.53181,5.44686],[43.53174,5.44663],[43.53165,5.44666],[43.53159,5.44638],[43.53188,5.44621],[43.53202,5.44631],[43.53236,5.44607],[43.53254,5.44645],[43.53279,5.4462],[43.53347,5.44576],[43.53378,5.44569],[43.53384,5.44576],[43.53443,5.44557],[43.5347,5.44579],[43.53573,5.44596],[43.53724,5.44686],[43.53766,5.44681],[43.53843,5.4464],[43.53917,5.44636],[43.53874,5.44637],[43.53877,5.44609]],
  },
];
