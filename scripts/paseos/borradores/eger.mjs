// Paseos a pie de Eger (v58.44). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-eger-basilica-plaza-dobo-castillo',
    nombre: 'De la basílica de Eger al castillo por la plaza Dobó',
    wiki: 'Eger Castle',
    anclas: ['osm:w19846881@0.112', 'osm:w322817262@0.783', 'osm:w157865861@0.179', 'osm:w322817259@0.934', 'osm:w973340357@0'],
    desde: 'Basílica de Eger', hasta: 'Castillo de Eger',
    desc: 'Entre la basílica y el castillo de Eger: el Liceo barroco frente a la catedral, la plaza Dobó con la iglesia minorita y el minarete otomano, camino de la fortaleza.',
    tip: 'El minarete de Eger, herencia de los turcos, es el más septentrional que dejaron en Europa.',
    nombra: ['b:wd-Q735805', 'osm:w157865861@0.179', 'b:wd-Q162291', 'b:wd-Q987958', 'b:wd-Q721728'],
    hechos: [
      { dato: 'El minarete de Eger es el minarete turco más septentrional de Europa', fuente: 'wikivoyage:en:Eger' },
      { dato: 'El Liceo es un edificio barroco frente a la basílica que funciona como colegio y guarda la biblioteca del arzobispo', fuente: 'wikivoyage:en:Eger' },
    ],
    refs: ['Wikivoyage'],
  },
];
