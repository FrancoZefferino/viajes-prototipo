// Paseos a pie de Poznan (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-poznan-castillo-imperial-mercado-fara',
    nombre: 'Del Castillo Imperial a la iglesia Fara',
    wiki: 'Old Market Square, Poznań',
    anclas: ['osm:w918564711@0.145', 'osm:w520965989@0', 'osm:w602205389@0.304', 'osm:w289976084@1'],
    desde: 'Castillo Imperial', hasta: 'Iglesia Fara',
    desc: 'Entre el Castillo Imperial y la iglesia Fara, dedicada a San Estanislao: la calle Święty Marcin y la plaza del Mercado Viejo, con su ayuntamiento renacentista.',
    tip: 'En lo alto del ayuntamiento hay unas cabritas mecánicas que salen una vez por día a chocar las cabezas, doce veces seguidas.',
    nombra: ['b:wd-Q322605', 'osm:w520965989@0', 'b:wd-Q179523', 'b:wd-Q53211', 'b:wd-Q11032351'],
    hechos: [
      { dato: 'La iglesia Fara es la iglesia de San Estanislao y Nuestra Señora', fuente: 'wikivoyage:en:Poznań' },
      { dato: 'El ayuntamiento de la plaza del Mercado Viejo es renacentista', fuente: 'wikivoyage:en:Poznań' },
      { dato: 'Las cabritas mecánicas salen cada día, al mediodía, del techo del ayuntamiento y chocan las cabezas una docena de veces', fuente: 'wikivoyage:en:Poznań' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-poznan-mercado-viejo-ostrow-tumski',
    nombre: 'Del Mercado Viejo a la catedral',
    wiki: 'Ostrów Tumski, Poznań',
    anclas: ['osm:w602205389@0.304', 'osm:w380843636@0.673', 'osm:w28672444@0.551', 'osm:w847785633@0.581'],
    desde: 'Plaza del Mercado Viejo', hasta: 'Catedral de Poznań',
    desc: 'Entre la plaza del Mercado Viejo y la catedral, del otro lado del río Warta: Wielka, Chwaliszewo y la isla de Ostrów Tumski, donde nació la ciudad.',
    tip: 'Poznań nació como un poblado fortificado en la isla de Ostrów Tumski, donde se levantó la primera catedral de Polonia.',
    nombra: ['b:wd-Q179523', 'osm:w380843636@0.673', 'osm:w28672444@0.551', 'b:wd-Q7107952', 'b:wd-Q2064095'],
    hechos: [
      { dato: 'Poznań fue uno de los primeros centros de poder de Polonia: se levantó como poblado fortificado en Ostrów Tumski, con la primera catedral del país', fuente: 'wikivoyage:en:Poznań' },
    ],
    refs: ['Wikivoyage'],
  },
];
