// Paseos a pie de Akureyri (v58.43). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-akureyri-iglesia-jardin-botanico-casa-nonni',
    nombre: 'Del Museo de Arte de Akureyri a la casa de Nonni',
    wiki: 'Akureyri Botanical Garden',
    anclas: ['osm:w161796737@0.558', 'osm:w1302244806@0.821', 'osm:w23687727@0.872', 'osm:w424067639@0.645'],
    desde: 'Museo de Arte de Akureyri', hasta: 'Casa de Nonni',
    desc: 'Entre el Museo de Arte y la casa de Nonni, en el casco viejo: la iglesia de Akureyri, el tranquilo jardín botánico municipal y las casas de Aðalstræti.',
    tip: 'La casa de Nonni fue el hogar de la infancia del escritor Jón Sveinsson, a quien todos conocen como Nonni.',
    nombra: ['b:wd-Q1629739', 'b:wd-Q2301279', 'b:wd-Q894637', 'b:wd-osmw420580954'],
    hechos: [
      { dato: 'Nonnahús fue la casa de la infancia del escritor Jón «Nonni» Sveinsson', fuente: 'wikivoyage:en:Akureyri' },
    ],
    refs: ['Wikivoyage'],
  },
];
