// Paseos a pie de Visby (v58.42). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-visby-almedalen-catedral-klinten',
    nombre: 'De Almedalen a la catedral y el barrio de Klinten',
    wiki: 'Visby Cathedral',
    anclas: ['osm:w967939005@0.169', 'osm:w424829240@0.352', 'osm:w171810338@0.975', 'osm:w7726705@0.913'],
    desde: 'Almedalen', hasta: 'Klinten',
    desc: 'Entre el parque de Almedalen y el barrio de Klinten: Strandgatan, donde está el museo de Gotland, las ruinas de iglesias medievales y la catedral de Visby.',
    tip: 'Klinten, antiguo barrio obrero, es un laberinto de casitas cubiertas de rosas con una buena vista sobre la parte baja de la ciudad.',
    nombra: ['b:wd-Q691692', 'b:wd-Q3182302', 'b:wd-Q664018', 'osm:w7726705@0.913'],
    hechos: [
      { dato: 'Klinten fue el barrio de los trabajadores y hoy es un laberinto de casas pequeñas cubiertas de rosas con vista sobre la ciudad baja', fuente: 'wikivoyage:en:Visby' },
      { dato: 'La catedral de Visby se construyó a principios del siglo XIII', fuente: 'wikivoyage:en:Visby' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-visby-catedral-ruinas-muralla-norte',
    nombre: 'De la catedral a la muralla norte entre iglesias en ruinas',
    wiki: 'Visby City Wall',
    anclas: ['osm:w171810338@0.975', 'osm:w126799897@0.182', 'osm:w708602215@0.53', 'osm:w8025253@0.994', 'osm:w8029749@0.678'],
    desde: 'Catedral de Visby', hasta: 'Torre Jungfrutornet',
    desc: 'Entre la catedral y la torre Jungfrutornet: las ruinas de las iglesias del Espíritu Santo y de San Nicolás, la puerta Norderport y la muralla medieval del norte.',
    tip: 'La muralla de Visby, levantada en los siglos XIII y XIV, todavía conserva treinta y seis torres y tres puertas principales.',
    nombra: ['b:wd-Q664018', 'b:wd-osmw434370801', 'b:wd-osmw126807117', 'b:wd-osmn6634294872', 'b:wd-osmw1111524902'],
    hechos: [
      { dato: 'La muralla de Visby se construyó en los siglos XIII y XIV, mide casi 3,5 km y conserva 36 torres y tres puertas principales', fuente: 'wikivoyage:en:Visby' },
    ],
    refs: ['Wikivoyage'],
  },
];
