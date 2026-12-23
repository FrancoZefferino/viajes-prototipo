// Paseos a pie de Gotemburgo (v58.42). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-gotemburgo-jarntorget-haga-gotaplatsen',
    nombre: 'De Järntorget a Götaplatsen por el barrio de Haga',
    wiki: 'Haga Church',
    anclas: ['osm:w166511769@0.196', 'osm:w194541151@0.907', 'osm:w4770756@0.905', 'osm:w231094774@0.196'],
    desde: 'Järntorget', hasta: 'Götaplatsen',
    desc: 'Entre Järntorget y Götaplatsen: la calle Haga Nygata y las casas de madera de Haga, la iglesia del barrio y el bulevar hasta la plaza de los museos.',
    tip: 'Haga tiene casas de madera pintorescas del siglo XIX; cerca, las calles Långgatan tienen un aire más bohemio.',
    nombra: ['osm:w166511769@0.196', 'osm:w194541151@0.907', 'b:wd-Q5638502', 'b:wd-Q1559698'],
    hechos: [
      { dato: 'Haga es un barrio de casas de madera pintorescas del siglo XIX, y las calles Långgatan, cercanas, son más bohemias', fuente: 'wikivoyage:en:Gothenburg' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-gotemburgo-gotaplatsen-avenyn-tradgard',
    nombre: 'Por la Avenyn: de Götaplatsen a los jardines del centro',
    wiki: 'Götaplatsen',
    anclas: ['osm:w231094774@0.196', 'osm:w28456028@0.089', 'osm:w28618081@0.365', 'osm:w300184722@0.387'],
    desde: 'Götaplatsen', hasta: 'Trädgårdsföreningen',
    desc: 'Entre Götaplatsen y el parque Trädgårdsföreningen, por la Avenyn, la gran avenida de la ciudad, pasando por Kungsportsplatsen hasta los jardines con su rosaleda.',
    tip: 'Trädgårdsföreningen es un jardín pintoresco en pleno centro, con una colección de rosas muy linda.',
    nombra: ['b:wd-Q1559698', 'b:wd-Q2905032', 'osm:w28618081@0.365', 'b:wd-Q3141469'],
    hechos: [
      { dato: 'Trädgårdsföreningen es un jardín pintoresco en el centro de Gotemburgo, con una muy buena colección de rosas', fuente: 'wikivoyage:en:Gothenburg' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-gotemburgo-kungsportsplatsen-catedral-kronhuset',
    nombre: 'Por el centro histórico: de Kungsportsplatsen a Kronhuset',
    wiki: 'Gothenburg Cathedral',
    anclas: ['osm:w28618081@0.365', 'osm:w304998012@0.274', 'osm:w166331028@1', 'osm:w151339453@0.612'],
    desde: 'Kungsportsplatsen', hasta: 'Kronhuset',
    desc: 'Entre Kungsportsplatsen y Kronhuset, por el centro de la ciudad: la catedral, la plaza Gustaf Adolfs torg y el museo de la ciudad, junto al canal.',
    tip: 'Kronhuset se construyó entre 1643 y 1655: es uno de los testimonios más antiguos del centro de Gotemburgo.',
    nombra: ['osm:w28618081@0.365', 'b:wd-Q1236650', 'b:wd-Q5620963', 'b:wd-Q3107846', 'b:wd-Q4572534'],
    hechos: [
      { dato: 'Kronhuset se construyó entre 1643 y 1655', fuente: 'wikivoyage:en:Gothenburg' },
    ],
    refs: ['Wikivoyage'],
  },
];
