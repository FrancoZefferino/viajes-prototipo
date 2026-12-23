// Paseos a pie de Riga (v58.43). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-riga-cabezas-negras-catedral-tres-hermanos',
    nombre: 'El casco viejo: de la Casa de los Cabezas Negras al castillo',
    wiki: 'House of the Blackheads (Riga)',
    anclas: ['osm:w334508032@0.672', 'osm:w4717139@0.2', 'osm:w26281772@1', 'osm:w26561291@0.93', 'osm:w44954751@0.408'],
    desde: 'Casa de los Cabezas Negras', hasta: 'Castillo de Riga',
    desc: 'Entre la Casa de los Cabezas Negras y el castillo de Riga: la iglesia de San Pedro, la plaza de la catedral y los Tres Hermanos, por las calles de Vecrīga.',
    tip: 'La Casa de los Cabezas Negras que se ve hoy es una reconstrucción terminada a fines de la década de 1990.',
    nombra: ['b:wd-Q74736', 'b:wd-Q727809', 'b:wd-Q1133059', 'b:wd-Q282196', 'b:wd-Q322183'],
    hechos: [
      { dato: 'La Casa de los Cabezas Negras, la más destacada de las partes dañadas del casco antiguo, se restauró (se reconstruyó) a fines de los años 90', fuente: 'wikivoyage:en:Riga' },
      { dato: 'Todo Vecrīga, el casco antiguo, está declarado Patrimonio de la Humanidad', fuente: 'wikivoyage:en:Riga' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-riga-monumento-libertad-alberta-art-nouveau',
    nombre: 'Del Monumento a la Libertad al art nouveau de Alberta iela',
    wiki: 'Freedom Monument',
    anclas: ['osm:w38252601@0.389', 'osm:w43967211@0', 'osm:w4515276@0.467'],
    desde: 'Monumento a la Libertad', hasta: 'Alberta iela',
    desc: 'Entre el Monumento a la Libertad y la calle Alberta: la catedral de la Natividad, el parque de la Esplanāde y las fachadas art nouveau del centro nuevo de Riga.',
    tip: 'En Alberta iela y las calles de alrededor se ven casas art nouveau muy bien conservadas.',
    nombra: ['b:wd-Q337179', 'b:wd-Q1550015', 'b:wd-Q1368285', 'b:wd-Q2687278'],
    hechos: [
      { dato: 'Alberta iela y las calles cercanas son conocidas por las hileras de casas art nouveau muy bien conservadas', fuente: 'wikivoyage:en:Riga' },
      { dato: 'El distrito del centro (Centrs) es famoso por su arquitectura art nouveau, sus parques y sus bulevares', fuente: 'wikivoyage:en:Riga' },
    ],
    refs: ['Wikivoyage'],
  },
];
