// Paseos a pie de Portofino (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-portofino-san-martino-castillo-faro',
    nombre: 'De la iglesia de San Martino al castillo Brown y al faro',
    wiki: 'Castello Brown',
    anclas: ['b:wd-Q3671065', 'b:wd-Q3670322', 'b:wd-Q28376103'],
    desde: 'Iglesia de San Martino', hasta: 'Faro de Portofino',
    desc: 'Un paseo de Portofino hacia la punta del promontorio: de la iglesia de San Martino, a un paso del puerto, a la iglesia de San Giorgio y al Castello Brown, y de ahí hasta el faro.',
    tip: 'El Castello Brown es hoy sobre todo un museo con una vista muy buena del puerto y del Mediterráneo: conviene dejar un rato para asomarse.',
    nombra: ['b:wd-Q3671065', 'b:wd-Q3670322', 'b:wd-Q3662311', 'b:wd-Q28376103'],
    hechos: [
      { dato: 'La iglesia de San Martino, una pequeña y elegante iglesia del siglo XI, está a la vuelta del puerto y vale una vuelta tranquila alrededor', fuente: 'wikivoyage:en:Portofino' },
      { dato: 'El Castello Brown es una fortaleza del siglo XVI que se usó para defender la zona y hoy es sobre todo un museo con una vista excelente del puerto y del Mediterráneo', fuente: 'wikivoyage:en:Portofino' },
    ],
    refs: ['Wikivoyage'],
  },
];
