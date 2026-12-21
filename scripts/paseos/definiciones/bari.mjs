// Paseos a pie de Bari (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-bari-san-nicola-castello',
    nombre: 'De la Basílica de San Nicolás al Castello por Bari Vecchia',
    wiki: 'Bari Cathedral',
    anclas: ['osm:w30008360@0.941', 'osm:w644434927', 'osm:w125040043', 'osm:w134922824', 'b:wd-Q383884', 'b:wd-Q790430'],
    desde: 'Basílica de San Nicolás', hasta: 'Castello',
    desc: 'Por el casco antiguo de Bari: sale de la basílica de San Nicolás, sigue por los callejones de la ciudad vieja hasta la Piazza Mercantile, pasa por la catedral de San Sabino y termina en el castillo normando-suabo.',
    tip: 'Fijate en la iglesia de Sant’Anna, a pocos pasos de la Piazza Mercantile: se levantó en 1246 como sinagoga y hoy es un museo.',
    nombra: ['b:wd-Q550514', 'osm:w30008360', 'osm:w644434927', 'b:wd-Q25410054', 'b:wd-Q383884', 'b:wd-Q790430'],
    hechos: [
      { dato: 'La basílica de San Nicolás es una iglesia románica con un techo dorado y una cripta; guarda muchas piezas medievales, entre ellas la magnífica cátedra del obispo Elías', fuente: 'wikivoyage:en:Bari' },
      { dato: 'La iglesia de Sant’Anna se construyó entre 1246 y 1247 como sinagoga, conocida como «Scola Grande»; después la convirtieron en iglesia cristiana y en 2009 pasó a ser un museo', fuente: 'wikivoyage:en:Bari' },
      { dato: 'La catedral de San Sabino es una iglesia más antigua que la basílica de San Nicolás, refaccionada después en estilo barroco', fuente: 'wikivoyage:en:Bari' },
      { dato: 'El castillo normando-suabo es la fortaleza símbolo de la ciudad: se levantó en el siglo XII y Federico II lo reconstruyó en el siglo XIII, después de que lo destruyeran', fuente: 'wikivoyage:en:Bari' },
    ],
    refs: ['Wikivoyage'],
  },
];
