// Paseos a pie de Stratford-upon-Avon (v58.41). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-stratford-casa-natal-santisima-trinidad',
    nombre: 'La ruta de Shakespeare: de su casa natal a su tumba',
    wiki: 'Shakespeare\'s Birthplace',
    anclas: ['osm:w588617257@0.489', 'osm:w28498190@0.693', 'osm:w41377008@0.841', 'osm:w41377007@0.375', 'osm:w41368475@0.869'],
    desde: 'Casa natal de Shakespeare', hasta: 'Iglesia de la Santísima Trinidad',
    desc: 'Entre la casa natal de Shakespeare y la iglesia de la Santísima Trinidad, donde está enterrado: Harvard House, New Place, la capilla del gremio y Hall\'s Croft.',
    tip: 'Hall\'s Croft fue la casa de Susanna, hija de Shakespeare, y su marido médico; en la iglesia están las tumbas del dramaturgo y su familia.',
    nombra: ['b:wd-Q1770409', 'b:wd-osmn747442559', 'b:wd-osmw158005204', 'b:wd-osmw158005219', 'b:wd-osmw158005197', 'b:wd-Q472082'],
    hechos: [
      { dato: 'Hall\'s Croft fue la casa de Susanna, hija de Shakespeare, y de su marido, el doctor John Hall', fuente: 'wikivoyage:en:Stratford-upon-Avon' },
      { dato: 'En el presbiterio de Holy Trinity están las tumbas de Shakespeare y su familia cercana', fuente: 'wikivoyage:en:Stratford-upon-Avon' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-stratford-trinidad-avon-puente-clopton',
    nombre: 'Junto al Avon: de la Santísima Trinidad al puente Tramway',
    wiki: 'Royal Shakespeare Theatre',
    anclas: ['osm:w41368475@0.869', 'osm:w123315514@0.864', 'osm:w41333695@0', 'osm:w12979153@1'],
    desde: 'Iglesia de la Santísima Trinidad', hasta: 'Puente Tramway',
    desc: 'Entre la iglesia de la Santísima Trinidad y el puente peatonal Tramway, junto al puente Clopton, por la orilla del Avon, pasando por los teatros Royal Shakespeare y Swan.',
    tip: 'Si podés, andá a ver una obra de Shakespeare en el Royal Shakespeare Theatre, aunque en la escuela te hayan aburrido.',
    nombra: ['b:wd-Q472082', 'b:wd-Q1375404', 'b:wd-Q653334', 'osm:w12979153@1', 'b:wd-Q5135123'],
    hechos: [
      { dato: 'La guía recomienda ver una obra de Shakespeare en el Royal Shakespeare Theatre incluso a quienes tuvieron experiencias aburridas en la escuela', fuente: 'wikivoyage:en:Stratford-upon-Avon' },
    ],
    refs: ['Wikivoyage'],
  },
];
