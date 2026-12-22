// Paseos a pie de Berat (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-berat-puente-gorica-mangalem-mezquita-plomo',
    nombre: 'Berat junto al Osum: del puente de Gorica a la mezquita de Plomo',
    wiki: 'Gorica Bridge',
    anclas: ['b:wd-Q1319245', 'b:wd-Q1713447', 'b:wd-Q883658'],
    desde: 'Puente de Gorica', hasta: 'Mezquita de Plomo',
    desc: 'Desde el puente de Gorica, sobre el río Osum, por el pie del barrio de Mangalem hasta la mezquita de los Solteros, la del Rey y la mezquita de Plomo, ya en el centro.',
    tip: 'Mangalem fue tradicionalmente el barrio musulmán y Gorica, del otro lado del río, el cristiano: mirá los dos desde el puente.',
    nombra: ['b:wd-Q1319245', 'b:wd-Q1713447', 'b:wd-Q1796429', 'b:wd-Q883658'],
    hechos: [
      { dato: 'Mangalem es el barrio tradicionalmente musulmán y Gorica el tradicionalmente cristiano', fuente: 'wikivoyage:en:Berat' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-berat-museo-etnografico-fortaleza-onufri',
    nombre: 'De Mangalem a la fortaleza de Berat y el museo Onufri',
    wiki: 'Onufri Iconographic Museum',
    anclas: ['b:wd-Q1713447', 'b:wd-Q3304897', 'osm:w421632944@0.5', 'osm:w229018068@0.5', 'b:wd-Q16349422', 'b:wd-Q7591833'],
    desde: 'Mezquita de los Solteros', hasta: 'Iglesia de San Teodoro',
    desc: 'Cuesta arriba desde la mezquita de los Solteros por el museo etnográfico, en una casa otomana del siglo XVIII, hasta las calles empedradas de la fortaleza, el museo Onufri y la iglesia de San Teodoro.',
    tip: 'El museo Onufri está dentro de la catedral de la Dormición, con pinturas del siglo XVI y un iconostasio dorado del XIX.',
    nombra: ['b:wd-Q1713447', 'b:wd-Q3304897', 'b:wd-Q16349422', 'b:wd-Q7591833'],
    hechos: [
      { dato: 'El museo etnográfico está en una casa otomana del siglo XVIII, de camino a la fortaleza', fuente: 'wikivoyage:en:Berat' },
      { dato: 'El museo Onufri está en la catedral de la Dormición, de 1797, con pinturas del siglo XVI y un iconostasio dorado del XIX', fuente: 'wikivoyage:en:Berat' },
    ],
    refs: ['Wikivoyage'],
  },
];
