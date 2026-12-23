// Paseos a pie de Kotor (v58.45). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-kotor-plaza-de-armas-dobrota',
    nombre: 'De la ciudad vieja de Kotor a Dobrota',
    wiki: 'Kotor Cathedral',
    anclas: ['osm:w36129405@0.165', 'osm:w36130927@0.632', 'osm:w549653537@0.38', 'osm:w349727939@0.744', 'osm:w1157705294@0.997'],
    desde: 'Plaza de Armas', hasta: 'Aquarium Boka',
    desc: 'Entre la plaza de Armas de la ciudad vieja y el Aquarium Boka, en Dobrota: la catedral de San Trifón, la iglesia de San Lucas y el camino junto a la bahía.',
    tip: 'La catedral de San Trifón, románica y gótica, guarda las reliquias del santo patrono de Kotor y se reconstruyó después de varios terremotos.',
    nombra: ['b:wd-Q7839643', 'b:wd-Q966429', 'b:wd-Q16535581', 'b:wd-Q126391371'],
    hechos: [
      { dato: 'La catedral de San Trifón, románico-gótica, se reconstruyó tras terremotos y guarda las reliquias del patrono de Kotor', fuente: 'wikivoyage:en:Kotor' },
    ],
    refs: ['Wikivoyage'],
  },
];
