// Paseos a pie de Leipzig. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/leipzig.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/leipzig.json.
export const PASEOS = [
  {
    id: "w-leipzig-thomaskirche-nikolaikirche-mendelssohn",
    name: "Leipzig: de la Thomaskirche a la Nikolaikirche y la Mendelssohn-Haus",
    wiki: "St._Thomas_Church,_Leipzig",
    km: 1.27,
    visit: 35,
    desc: "El paseo sale de la Thomaskirche, la iglesia de Bach, cruza el centro de Leipzig por el Markt, con el Altes Rathaus, sigue hasta la Nikolaikirche, la iglesia más grande de la ciudad, y termina en la casa de Mendelssohn, pasando por la Augustusplatz.",
    tip: "Dentro de la Thomaskirche está la tumba de Johann Sebastian Bach, que fue su cantor.",
    desde: "Thomaskirche",
    hasta: "Casa de Mendelssohn",
    fuentes: ["Wikivoyage"],
    path: [[51.33917,12.37247],[51.33953,12.37452],[51.33992,12.37448],[51.33971,12.37792],[51.34018,12.37798],[51.34006,12.3791],[51.33956,12.37895],[51.33874,12.38133],[51.33757,12.38087],[51.33742,12.38144],[51.33667,12.38157],[51.33631,12.3834]],
    traza: [[51.33917,12.37247],[51.33895,12.3725],[51.339,12.37294],[51.33914,12.37299],[51.33929,12.37339],[51.33943,12.37345],[51.33953,12.37452],[51.33992,12.37448],[51.33985,12.3766],[51.33971,12.37792],[51.34018,12.37798],[51.34006,12.3791],[51.33956,12.37895],[51.33943,12.37983],[51.33902,12.38042],[51.33874,12.38133],[51.33812,12.38111],[51.33803,12.3812],[51.33794,12.38117],[51.33757,12.38087],[51.33742,12.38144],[51.33732,12.38137],[51.33715,12.38158],[51.33686,12.38168],[51.33667,12.38157],[51.33631,12.3834]],
  },
];
