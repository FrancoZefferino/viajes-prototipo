// Paseos a pie de Heraclión (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-heraclion-25-de-agosto-agios-minas',
    nombre: 'De la calle 25 de Agosto a la catedral de Agios Minas',
    wiki: 'Agios Minas Cathedral',
    anclas: ['osm:w541862116@0.726', 'osm:w625976563@0.237', 'osm:w621951459@0.416', 'osm:w621718944@0.722', 'osm:w50729020@0.551'],
    desde: 'Calle 25 de Agosto', hasta: 'Catedral de Agios Minas',
    desc: 'Entre la calle 25 de Agosto y la catedral de Agios Minas, por el centro: la iglesia de San Tito y la fuente Morosini, en la plaza de los Leones.',
    tip: 'La iglesia de San Tito es conocida por guardar el cráneo del santo.',
    nombra: ['b:wd-Q4426010', 'b:wd-Q15616490', 'b:wd-Q2942217'],
    hechos: [
      { dato: 'La iglesia de San Tito es conocida por albergar el cráneo del santo', fuente: 'wikivoyage:es:Heraclión' },
    ],
    refs: ['Wikivoyage'],
  },
];
