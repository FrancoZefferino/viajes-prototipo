// Paseos a pie de Estocolmo (v58.42). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-estocolmo-fjallgatan-gamla-stan-palacio',
    nombre: 'De Fjällgatan al Palacio Real por Gamla Stan',
    wiki: 'Gamla Stan',
    anclas: ['osm:w387682052@1', 'osm:w864163981@0.273', 'osm:w1167934252@0.171', 'osm:w332635708@0.166', 'osm:w170363230@0.327'],
    desde: 'Fjällgatan', hasta: 'Palacio Real',
    desc: 'Entre Fjällgatan y el Palacio Real: Slussen, las callecitas de Gamla Stan con Västerlånggatan y la plaza Stortorget, la más antigua de Estocolmo.',
    tip: 'Stortorget data del siglo XIII; allí fue el Baño de Sangre de 1520, que provocó el levantamiento contra los daneses.',
    nombra: ['osm:w387682052@1', 'b:wd-Q579854', 'osm:w1167934252@0.171', 'osm:w332635708@0.166', 'b:wd-Q750444'],
    hechos: [
      { dato: 'Stortorget es la plaza más antigua de Estocolmo (siglo XIII); en 1520 fue el escenario del Baño de Sangre de Estocolmo, que provocó el levantamiento contra los daneses', fuente: 'wikivoyage:en:Stockholm/Gamla stan' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-estocolmo-ayuntamiento-riddarholmen-stortorget',
    nombre: 'Del Ayuntamiento a Gamla Stan por Riddarholmen',
    wiki: 'Stockholm City Hall',
    anclas: ['osm:w680061606@0.951', 'osm:w8048909@0.898', 'osm:w332635708@0.166'],
    desde: 'Ayuntamiento de Estocolmo', hasta: 'Plaza Stortorget',
    desc: 'Entre el Ayuntamiento y la plaza Stortorget: los puentes hasta la isla de Riddarholmen, su iglesia medieval y las calles de Gamla Stan.',
    tip: 'La iglesia de Riddarholmen, medieval y muy bien conservada, guarda las tumbas de muchos reyes suecos; hoy funciona como museo.',
    nombra: ['b:wd-Q648483', 'b:wd-Q657118', 'osm:w332635708@0.166'],
    hechos: [
      { dato: 'La iglesia de Riddarholmen es una iglesia medieval muy bien conservada, con las tumbas de muchos reyes suecos; hoy es un museo', fuente: 'wikivoyage:en:Stockholm/Gamla stan' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-estocolmo-strandvagen-vasa-skansen',
    nombre: 'Por Strandvägen hasta el museo Vasa y Skansen',
    wiki: 'Vasa Museum',
    anclas: ['osm:w177560550@0', 'osm:w1088248978@0.439', 'osm:w1184834889@0', 'osm:w41573291@0.063'],
    desde: 'Strandvägen', hasta: 'Skansen',
    desc: 'Entre Strandvägen y Skansen, cruzando el puente de Djurgården: la elegante avenida junto al agua, el Museo Nórdico, el museo del barco Vasa y el parque al aire libre.',
    tip: 'El Vasa, hundido en 1628 en su viaje inaugural y rescatado en 1961, está casi entero; Skansen, fundado en 1891, reúne casas antiguas.',
    nombra: ['osm:w177560550@0', 'b:wd-Q1232277', 'b:wd-Q1142142', 'b:wd-Q901371', 'b:wd-Q725108'],
    hechos: [
      { dato: 'El museo Vasa exhibe el buque de guerra que se hundió en el puerto de Estocolmo en su viaje inaugural de 1628 y fue rescatado en 1961 casi entero', fuente: 'wikivoyage:en:Stockholm/Djurgården' },
      { dato: 'Skansen, fundado en 1891, es un museo al aire libre con más de 150 edificios históricos traídos de toda Suecia', fuente: 'wikivoyage:en:Stockholm/Djurgården' },
    ],
    refs: ['Wikivoyage'],
  },
];
