// Paseos a pie de Saint-Malo (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-saintmalo-castillo-catedral-demeure',
    nombre: 'Saint-Malo: del castillo a la catedral y al antiguo Pont roulant',
    wiki: 'Château de Saint-Malo',
    anclas: ['b:wd-Q2970548', 'b:wd-Q2385003', 'b:wd-osmn9776559011', 'b:wd-Q3397588'],
    desde: 'Château de Saint-Malo', hasta: 'Antiguo Pont roulant',
    desc: 'El paseo recorre el casco amurallado de Saint-Malo, la ciudad intramuros: sale del castillo, en el extremo norte, pasa por la catedral y por la Demeure de Corsaire, una antigua casa de armador, y termina en el lugar del antiguo Pont roulant, junto al puerto.',
    tip: 'Desde las murallas, que rodean la ciudad vieja con forma de D, se ven las torres de defensa.',
    nombra: ['b:wd-Q2970548', 'b:wd-Q2385003', 'b:wd-osmn9776559011', 'b:wd-Q3397588'],
    hechos: [
      { dato: 'El castillo está en el extremo norte del casco amurallado, cerca del inicio de la calzada que lleva al Fort National; su parte más antigua, el torreón o Grand Donjon, se terminó en 1424', fuente: 'wikivoyage:en:Saint-Malo' },
      { dato: 'La catedral se levantó hacia la década de 1150, en una mezcla de románico y gótico, y reemplazó a la catedral de Aleth', fuente: 'wikivoyage:en:Saint-Malo' },
      { dato: 'La Demeure de Corsaire es una mansión de armador de 1725; la visita guiada es solo en francés y muestra apenas 3 de sus 56 habitaciones', fuente: 'wikivoyage:en:Saint-Malo' },
      { dato: 'El Pont roulant de Saint-Malo a Saint-Servan es un antiguo puente', fuente: 'wikidata:Q3397588' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
  {
    id: 'w-saintmalo-pont-roulant-solidor',
    nombre: 'Saint-Malo: del antiguo Pont roulant a la Tour Solidor',
    wiki: 'Solidor Tower',
    anclas: ['b:wd-Q3397588', 'osm:w54233790@0.505', 'b:wd-Q2721241'],
    desde: 'Antiguo Pont roulant', hasta: 'Tour Solidor',
    desc: 'Por los muelles, el paseo une el lugar del antiguo Pont roulant, que comunicaba Saint-Malo con Saint-Servan, y la Tour Solidor, en ese barrio, que Saint-Malo incorporó en 1967.',
    tip: 'La Tour Solidor queda junto al agua, en el barrio de Saint-Servan.',
    nombra: ['b:wd-Q3397588', 'b:wd-Q2721241'],
    hechos: [
      { dato: 'Saint-Servan, al sur, se incorporó a Saint-Malo en 1967 junto con Paramé, al este', fuente: 'wikivoyage:en:Saint-Malo' },
      { dato: 'El Pont roulant de Saint-Malo a Saint-Servan es un antiguo puente', fuente: 'wikidata:Q3397588' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
