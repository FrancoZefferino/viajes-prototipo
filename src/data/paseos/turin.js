// Paseos a pie de Turín. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/turin.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/turin.json.
export const PASEOS = [
  {
    id: "w-turin-via-po-gran-madre",
    name: "De la Piazza Castello a la Gran Madre por la Via Po",
    wiki: "Gran_Madre_di_Dio,_Turin",
    km: 1.57,
    visit: 40,
    desc: "Del corazón monárquico de la ciudad al río: sale de la Piazza Castello, junto al Palazzo Madama, sigue por la Via Po bajo sus arcadas hasta la Piazza Vittorio Veneto y cruza el puente Vittorio Emanuele I hasta la iglesia de la Gran Madre di Dio.",
    tip: "La Gran Madre di Dio queda al fondo de la Via Po: conviene mirarla de frente desde el puente.",
    desde: "Piazza Castello",
    hasta: "Gran Madre di Dio",
    fuentes: ["Wikivoyage"],
    path: [[45.07055,7.68562],[45.07037,7.68624],[45.0707,7.68661],[45.07058,7.68698],[45.06936,7.68813],[45.06595,7.69341],[45.06601,7.69367],[45.06563,7.69439],[45.06431,7.69594],[45.06293,7.69821],[45.06268,7.69816],[45.06216,7.69904]],
    traza: [[45.07055,7.68562],[45.07037,7.68624],[45.07045,7.68642],[45.0707,7.68661],[45.07058,7.68698],[45.07045,7.68704],[45.07041,7.68716],[45.07032,7.68711],[45.07007,7.68746],[45.06999,7.68736],[45.06951,7.68811],[45.06941,7.68806],[45.06936,7.68813],[45.06595,7.69341],[45.06602,7.69354],[45.06601,7.69367],[45.06568,7.69419],[45.06563,7.69439],[45.06522,7.69496],[45.06516,7.69487],[45.0651,7.69495],[45.0644,7.69603],[45.06431,7.69594],[45.06399,7.69647],[45.06379,7.69667],[45.06386,7.69676],[45.06293,7.69821],[45.06277,7.69823],[45.06268,7.69816],[45.06251,7.69845],[45.06255,7.69849],[45.06228,7.69875],[45.06235,7.69885],[45.06216,7.69904]],
  },
  {
    id: "w-turin-via-roma",
    name: "De la Piazza Castello a la estación Porta Nuova por la Via Roma",
    wiki: "Piazza_San_Carlo",
    km: 1,
    visit: 25,
    desc: "Por la calle peatonal más elegante de Turín: sale de la Piazza Castello, sigue por la Via Roma bajo sus arcadas, pasa por la Piazza San Carlo y termina en la Piazza Carlo Felice, frente a la estación Porta Nuova.",
    tip: "En la Piazza San Carlo, a un costado, el Palazzo Turinetti di Pertengo aloja la Galleria d’Italia, un museo que muestra sobre todo fotografía.",
    desde: "Piazza Castello",
    hasta: "Piazza Carlo Felice",
    fuentes: ["Wikivoyage"],
    path: [[45.07055,7.68562],[45.0708,7.68492],[45.06407,7.67992],[45.06384,7.68009],[45.06351,7.6797]],
    traza: [[45.07055,7.68562],[45.0708,7.68492],[45.0683,7.68315],[45.06834,7.68305],[45.06829,7.68301],[45.06768,7.68274],[45.06709,7.68212],[45.06407,7.67992],[45.06384,7.68009],[45.06348,7.67979],[45.06351,7.6797]],
  },
];
