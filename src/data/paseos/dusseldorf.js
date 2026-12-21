// Paseos a pie de Düsseldorf. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/dusseldorf.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/dusseldorf.json.
export const PASEOS = [
  {
    id: "w-dusseldorf-koenigsallee-altstadt-burgplatz",
    name: "Düsseldorf: de la Königsallee a la Altstadt y al Burgplatz",
    wiki: "Königsallee_(Düsseldorf)",
    km: 0.95,
    visit: 25,
    desc: "El paseo sale de la Königsallee, el bulevar comercial de Düsseldorf, entra en la Altstadt por la Bolkerstraße, una calle peatonal llena de restaurantes y bares, cruza el Marktplatz, con el Rathaus y la estatua de Jan Wellem, y termina en el Burgplatz, junto al Rin, donde estuvo el castillo de los condes de Berg.",
    tip: "En la Altstadt conviene pedir una «Alt», la cerveza oscura típica de Düsseldorf, y no una «Kölsch», que es de Colonia.",
    desde: "Königsallee",
    hasta: "Burgplatz",
    fuentes: ["Wikivoyage"],
    path: [[51.22303,6.77917],[51.22308,6.77842],[51.22402,6.77845],[51.22402,6.77786],[51.22439,6.7776],[51.22441,6.77562],[51.22634,6.77554],[51.22601,6.77229],[51.2269,6.77189],[51.22685,6.77165]],
    traza: [[51.22303,6.77917],[51.22308,6.77842],[51.22402,6.77845],[51.22402,6.77786],[51.22412,6.77787],[51.22421,6.7776],[51.22439,6.7776],[51.22441,6.77562],[51.22557,6.77566],[51.22634,6.77554],[51.22601,6.77229],[51.22648,6.7722],[51.2269,6.77189],[51.22685,6.77165]],
  },
];
