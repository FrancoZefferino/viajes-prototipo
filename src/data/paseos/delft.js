// Paseos a pie de Delft. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/delft.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/delft.json.
export const PASEOS = [
  {
    id: "w-delft-nieuwe-kerk-oude-kerk-armamentarium",
    name: "Delft: de la Nieuwe Kerk a la Oude Kerk y el Armamentarium",
    wiki: "Oude_Kerk_(Delft)",
    km: 1.14,
    visit: 30,
    desc: "Entre la Nieuwe Kerk y el Armamentarium, el antiguo arsenal en una bifurcación de canales, el paseo pasa por el Vermeer Centrum, la Oude Kerk, donde está enterrado Vermeer, la capilla de San Hipólito y el Gemeenlandshuis, a lo largo del Oude Delft, el canal más antiguo de Delft.",
    tip: "En la Oude Kerk, la torre está inclinada sobre el canal Oude Delft y su parte alta se curva hacia el lado opuesto para equilibrar la inclinación.",
    desde: "Nieuwe Kerk",
    hasta: "Armamentarium",
    fuentes: ["Wikivoyage"],
    path: [[52.01223,4.36003],[52.01207,4.35963],[52.01232,4.35941],[52.01189,4.35833],[52.01283,4.35738],[52.01213,4.35536],[52.00643,4.35998]],
    traza: [[52.01223,4.36003],[52.01207,4.35963],[52.01232,4.35941],[52.01189,4.35833],[52.01283,4.35738],[52.01213,4.35536],[52.00887,4.35806],[52.00761,4.35892],[52.00643,4.35998]],
  },
  {
    id: "w-delft-nieuwe-kerk-beestenmarkt-oostpoort",
    name: "Delft: de la Nieuwe Kerk al Beestenmarkt y la Oostpoort",
    wiki: "Eastern_Gate_(Delft)",
    km: 0.91,
    visit: 25,
    desc: "Entre la Nieuwe Kerk y la Oostpoort, la única puerta original que se conserva de la ciudad, el paseo pasa por el Vrouwenregt, una callejuela detrás de la iglesia, por la Burgwal, donde está la Maria van Jessekerk, y por el Beestenmarkt, una plaza arbolada con terrazas.",
    tip: "Muchos visitantes creen que la Oostpoort sale en el famoso cuadro de Vermeer, pero ese cuadro muestra otra puerta de la ciudad.",
    desde: "Nieuwe Kerk",
    hasta: "Oostpoort",
    fuentes: ["Wikivoyage"],
    path: [[52.0123,4.3602],[52.01269,4.3615],[52.01252,4.36216],[52.01225,4.36147],[52.01187,4.36188],[52.01151,4.36183],[52.01177,4.36269],[52.01122,4.36339],[52.0118,4.36466],[52.0111,4.36669],[52.01081,4.36863],[52.01033,4.36884]],
    traza: [[52.0123,4.3602],[52.01275,4.36123],[52.01269,4.3615],[52.01252,4.36216],[52.01225,4.36147],[52.01187,4.36188],[52.01151,4.36183],[52.01147,4.36202],[52.01177,4.36269],[52.01122,4.36339],[52.0118,4.36466],[52.0111,4.36669],[52.01081,4.36863],[52.01066,4.36876],[52.01046,4.36874],[52.01033,4.36884]],
  },
];
