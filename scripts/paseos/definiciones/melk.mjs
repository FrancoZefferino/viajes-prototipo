// Paseos a pie de Melk (v58.24). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: el Stiftspark y el pabellón del jardín (sus caminos no tienen nombre en lo bajado), el Wachberg y el mirador Dachberg-Warte (quedan lejos del casco antiguo), el Steinwandweg (sale del casco y queda a unos 2 km) y la Haus am Stein (no tiene referencia propia en lo bajado para nombrarla).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-melk-altstadt-abadia',
    nombre: 'De la Brauhausturm a la abadía por el casco antiguo',
    wiki: 'Melk Abbey',
    anclas: ['osm:w29759629@1', 'osm:w53021097@0.5', 'osm:w29759585@0.5', 'osm:w29752656@0.5', 'osm:w29760848@0.5', 'osm:w1514830798@0', 'osm:w1110134832@0', 'osm:w29763625@0.254'],
    desde: 'Brauhausturm', hasta: 'Abadía de Melk (Prälatenhof)',
    desc: 'Del casco antiguo a la gran abadía barroca: sale junto a la Brauhausturm, pasa cerca de la Postturm y de la iglesia parroquial, atraviesa la Hauptplatz, sigue por la Sterngasse y la Rathausplatz y llega por el Stiftsweg a la abadía de Melk.',
    tip: 'Desde las calles del casco antiguo se ve la abadía arriba, sobre su peñasco.',
    nombra: ['b:wd-osmw159528127', 'b:wd-osmw513337637', 'osm:w53021097', 'b:wd-Q1116136', 'osm:w29759585', 'osm:w29752656', 'osm:w29760848', 'b:wd-Q660082'],
    hechos: [
      { dato: 'El casco antiguo de Melk es pequeño y sus edificios son sobre todo de los siglos XVI y XVII', fuente: 'wikivoyage:en:Melk' },
      { dato: 'La gran abadía benedictina barroca, del siglo XVIII, se alza sobre un peñasco y es el telón de fondo del casco antiguo; se accede a ella por su lado este', fuente: 'wikivoyage:en:Melk' },
      { dato: 'La abadía actual, cuya reconstrucción empezó en 1702, es en su mayor parte obra del arquitecto Jakob Prandtauer', fuente: 'wikivoyage:en:Melk' },
      { dato: 'El Rathaus de Melk se construyó en 1575', fuente: 'wikivoyage:en:Melk' },
    ],
    refs: ['Wikivoyage'],
  },
];
