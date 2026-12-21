// Paseos a pie de Interlaken. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Un solo paseo: la ciudad es chica y casi todo lo que se cuenta está sobre el Höheweg.
// Candidatos descartados:
//  · Unterseen (Schloss Unterseen, Evangelisch-Reformierte Kirche, Untere Gasse): el castillo y la iglesia están a 156 m entre sí y las calles con nombre
//    del casco (Untere Gasse, Obere Gasse, Marktgasse) son tramos cortos; saliendo de la estación West se pisaría con el primer tramo del paseo del
//    Höheweg y por sí sola no parece llegar a 0,8 km (estimado, no se probó).
//  · Schlosskirche, Interlaken Monastery y Schloss Interlaken: están a unos 150 m del Höheweg, sobre la Schlossstrasse; el paseo los dejaría
//    fuera de los 100 m del control, y como paseo aparte se pisaría con el del Höheweg.
//  · Kursaal como lugar nombrado: queda a 183 m del recorrido (falla); por eso el texto no lo nombra.
//  · La Höhematte sí se nombra (el consejo es de Wikivoyage): es un prado grande y su centro queda a 127 m del recorrido, un aviso por medirse
//    desde el centro de un prado; el paseo no cambia.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-interlaken-hoheweg-west-ost',
    nombre: 'Interlaken: de Interlaken-West a Interlaken-Ost por el Höheweg',
    wiki: 'Interlaken',
    anclas: ['wd:Q663794', 'osm:w183441884@0.5', 'osm:w877913801@0.5', 'osm:w189085652@0.5', 'wd:Q672006'],
    desde: 'Estación Interlaken-West', hasta: 'Estación Interlaken-Ost',
    desc: 'Entre las estaciones de Interlaken-West e Interlaken-Ost, el paseo recorre el Höheweg, la calle principal de la ciudad, con el Hotel Victoria-Jungfrau y el Japanischer Garten junto al camino.',
    tip: 'Desde la Höhematte, sobre el Höheweg, no hay que perderse la vista de la célebre Jungfrau cubierta de nieve.',
    nombra: ['wd:Q663794', 'osm:w183441884@0.5', 'wd:Q2522688', 'b:wd-osmr10037456', 'osm:r1173420', 'wd:Q672006'],
    hechos: [
      { dato: 'El Höheweg es la calle principal de Interlaken y une las estaciones de Interlaken-West e Interlaken-Ost', fuente: 'wikivoyage:en:Interlaken' },
      { dato: 'Sobre el Höheweg están el Japanischer Garten y el gran hotel Victoria-Jungfrau', fuente: 'wikivoyage:en:Interlaken' },
      { dato: 'Sobre el Höheweg, Wikivoyage recomienda no perderse la vista de la célebre Jungfrau cubierta de nieve desde la Höhematte ("don\'t miss the beautiful view of the famous snow-covered Jungfrau mountain from Höhematte")', fuente: 'wikivoyage:en:Interlaken' },
    ],
    refs: ['Wikivoyage'],
  },
];
