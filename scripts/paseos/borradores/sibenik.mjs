// Paseos a pie de Šibenik (v58.45). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-sibenik-poljana-catedral-playa-banj',
    nombre: 'De Poljana a la catedral y la playa de Banj',
    wiki: 'Šibenik Cathedral',
    anclas: ['osm:w167304345@0.5', 'osm:w421395741@0.5', 'osm:w448513877@0.931', 'b:wd-Q48743664'],
    desde: 'Poljana', hasta: 'Playa de Banj',
    desc: 'Entre la plaza Poljana y la playa de Banj: la calle Zagrebačka, el casco antiguo, la catedral de Santiago y la ribera del mar camino a la playa.',
    tip: 'La catedral de Santiago, en la lista de la UNESCO, empezó a construirse en 1431 y no se terminó hasta 1536.',
    nombra: ['osm:w167304345@0.5', 'osm:w421395741@0.5', 'b:wd-Q391973', 'b:wd-Q48743664'],
    hechos: [
      { dato: 'La catedral de Santiago está en la lista del Patrimonio de la Humanidad; la obra empezó en 1431 y se terminó en 1536 por las guerras con los turcos', fuente: 'wikivoyage:en:Šibenik' },
    ],
    refs: ['Wikivoyage'],
  },
];
