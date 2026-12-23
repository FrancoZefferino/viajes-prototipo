// Paseos a pie de Plovdiv (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-plovdiv-jardin-zar-simeon-estadio-romano',
    nombre: 'La peatonal de Plovdiv: del jardín del Zar Simeón a Dzhumaya',
    wiki: 'Stadium of Philippopolis',
    anclas: ['osm:w157613729@0.474', 'osm:w426847986@0.706', 'osm:w426847986@0.357', 'osm:w1009092108@0.582'],
    desde: 'Jardín del Zar Simeón', hasta: 'Mezquita Dzhumaya',
    desc: 'Por la calle peatonal Knyaz Aleksandar I, la principal de la ciudad, entre el jardín del Zar Simeón y la mezquita Dzhumaya: el odeón romano y el estadio romano bajo la calle.',
    tip: 'El estadio romano está literalmente debajo de las calles del centro: asomate junto a la mezquita para ver una parte de las gradas.',
    nombra: ['b:wd-Q26046109', 'b:wd-Q7205170', 'b:wd-Q3409197'],
    hechos: [
      { dato: 'En la peatonal, antes de subir al casco antiguo, se ve el estadio romano', fuente: 'wikivoyage:en:Plovdiv' },
      { dato: 'La calle principal está cerrada al tránsito y al otro extremo de la peatonal están el odeón y el foro romanos', fuente: 'wikivoyage:en:Plovdiv' },
      { dato: 'El estadio romano está bajo las calles de la ciudad', fuente: 'wikivoyage:en:Plovdiv' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-plovdiv-dzhumaya-teatro-romano-nebet-tepe',
    nombre: 'El casco antiguo de Plovdiv: de la peatonal a Nebet Tepe',
    wiki: 'Roman theatre of Philippopolis',
    anclas: ['osm:w426847986@0.357', 'osm:w1009092108@0.582', 'osm:w405025432@0.096', 'osm:w74868474@0.5', 'osm:w205490967@0.892', 'osm:w204968695@0.392', 'osm:w35952001@1'],
    desde: 'Calle Knyaz Aleksandar I', hasta: 'Nebet Tepe',
    desc: 'Entre la peatonal Knyaz Aleksandar I, junto a la mezquita Dzhumaya, y Nebet Tepe, por el casco antiguo, de calles empedradas y casas del Renacimiento búlgaro: el teatro romano, la iglesia de Constantino y Elena y el Museo Etnográfico.',
    tip: 'El teatro romano, parcialmente restaurado y con vista a la ciudad, todavía se usa para conciertos: vale la pena asomarse.',
    nombra: ['b:wd-Q3409197', 'b:wd-Q1363208', 'b:wd-Q5117391', 'b:wd-Q876619', 'b:wd-Q12288006'],
    hechos: [
      { dato: 'El teatro romano, con vista a la ciudad, está parcialmente restaurado y todavía se usa para conciertos', fuente: 'wikivoyage:en:Plovdiv' },
      { dato: 'En el casco antiguo hay calles empedradas y una buena colección de edificios del Renacimiento búlgaro', fuente: 'wikivoyage:en:Plovdiv' },
    ],
    refs: ['Wikivoyage'],
  },
];
