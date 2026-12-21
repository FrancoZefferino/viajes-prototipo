// Paseos a pie de Colonia. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/colonia.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/colonia.json.
export const PASEOS = [
  {
    id: "w-colonia-catedral-gross-st-martin-lyskirchen",
    name: "Colonia: de la catedral al casco antiguo y a St. Maria Lyskirchen",
    wiki: "Cologne_Cathedral",
    km: 1.36,
    visit: 35,
    desc: "El paseo sale de la catedral de Colonia, atraviesa el casco antiguo, pasa por Groß St. Martin, una basílica románica, y termina en St. Maria Lyskirchen, cerca del Rin.",
    tip: "Dentro de St. Maria Lyskirchen se conservan frescos del siglo XIII en el techo, algo único en la ciudad.",
    desde: "Catedral de Colonia",
    hasta: "St. Maria Lyskirchen",
    fuentes: ["Wikivoyage"],
    path: [[50.94166,6.95836],[50.94182,6.95879],[50.94149,6.95948],[50.94113,6.95951],[50.94115,6.96114],[50.94076,6.96192],[50.93673,6.96251],[50.93612,6.96341],[50.9339,6.96339],[50.93378,6.96255],[50.9329,6.96238],[50.93289,6.96272]],
    traza: [[50.94166,6.95836],[50.94179,6.95836],[50.94182,6.95879],[50.94149,6.95948],[50.94113,6.95951],[50.94115,6.96114],[50.94089,6.96129],[50.94089,6.96177],[50.94076,6.96192],[50.93984,6.9619],[50.93673,6.96251],[50.93675,6.96285],[50.93643,6.96288],[50.93644,6.96321],[50.93611,6.96324],[50.93612,6.96341],[50.93517,6.96346],[50.93512,6.96337],[50.93485,6.96332],[50.9339,6.96339],[50.93389,6.96322],[50.9338,6.96315],[50.93378,6.96255],[50.9329,6.96238],[50.93289,6.96272]],
  },
  {
    id: "w-colonia-gereon-cecilia-georg-iglesias",
    name: "Colonia: iglesias románicas, de St. Gereon a St. Georg",
    wiki: "St._Gereon's_Basilica,_Cologne",
    km: 2.19,
    visit: 55,
    desc: "El paseo une varias de las iglesias románicas de Colonia: sale de la basílica de St. Gereon, pasa por Santa Cecilia, que hoy alberga un museo, y termina en St. Georg, llamada la «Rávena del Rin».",
    tip: "La iglesia de Santa Cecilia alberga desde 1956 el Museo Schnütgen, con una gran colección de arte religioso medieval.",
    desde: "St. Gereon",
    hasta: "St. Georg",
    fuentes: ["Wikivoyage"],
    path: [[50.94343,6.94597],[50.94307,6.94755],[50.93839,6.94772],[50.93567,6.94924],[50.93551,6.9521],[50.93452,6.95174],[50.93334,6.95351],[50.93348,6.95626],[50.93212,6.95659],[50.93218,6.95762],[50.9316,6.95774],[50.93158,6.95683]],
    traza: [[50.94343,6.94597],[50.94344,6.94635],[50.94307,6.94755],[50.94104,6.94784],[50.93839,6.94772],[50.93829,6.94809],[50.93815,6.94834],[50.93774,6.94875],[50.93647,6.9488],[50.93647,6.9493],[50.93567,6.94924],[50.93556,6.95015],[50.93551,6.9521],[50.93533,6.95207],[50.93533,6.95183],[50.93523,6.95183],[50.93523,6.95195],[50.93452,6.95219],[50.93452,6.95174],[50.93452,6.95219],[50.93402,6.95221],[50.93404,6.95308],[50.93343,6.95326],[50.93345,6.95348],[50.93334,6.95351],[50.93344,6.95429],[50.93348,6.95626],[50.9329,6.95626],[50.9329,6.95639],[50.93212,6.95659],[50.93218,6.95762],[50.9316,6.95774],[50.93148,6.95685],[50.93158,6.95683]],
  },
];
