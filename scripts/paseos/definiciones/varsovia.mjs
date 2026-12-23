// Paseos a pie de Varsovia (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-varsovia-castillo-camino-real-ostrogski',
    nombre: 'El Camino Real: del castillo a Chopin',
    wiki: 'Royal Castle, Warsaw',
    anclas: ['osm:w1288490428@0.288', 'osm:w306458016@0.257', 'osm:w137020852@0.132', 'osm:w137020852@0.786', 'osm:w965431797@1', 'osm:w241755474@0.645'],
    desde: 'Plaza del Castillo', hasta: 'Palacio Ostrogski',
    desc: 'Entre la plaza del Castillo y el palacio Ostrogski, por el Camino Real: la columna de Segismundo, Krakowskie Przedmieście, la Santa Cruz y el monumento a Copérnico.',
    tip: 'En 1596 Segismundo III Vasa, el rey de la columna, decidió mudar la corte al castillo y Varsovia pasó a ser de hecho la capital.',
    nombra: ['b:wd-Q958585', 'osm:w306458016@0.257', 'b:wd-Q1440735', 'b:wd-Q3671990', 'b:wd-Q1478810'],
    hechos: [
      { dato: 'El museo de Frédéric Chopin está en el castillo Ostrogski', fuente: 'wikivoyage:en:Warsaw' },
      { dato: 'En 1596 el rey Segismundo III Vasa decidió mudarse al castillo real de Varsovia, que pasó a ser de hecho la capital', fuente: 'wikivoyage:en:Warsaw' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-varsovia-castillo-barbacana-ciudad-nueva',
    nombre: 'Del castillo a la Ciudad Nueva',
    wiki: 'Old Town, Warsaw',
    anclas: ['osm:w1288490428@0.288', 'osm:w435853839@0.967', 'osm:w445490207@0.398', 'osm:w38789052@0.315', 'osm:w1071082891@0.744', 'osm:w13035642@0.241'],
    desde: 'Plaza del Castillo', hasta: 'Iglesia de la Visitación',
    desc: 'Entre la plaza del Castillo y la iglesia de la Visitación, por el casco viejo: la catedral de San Juan, la Barbacana, el museo de Marie Curie y el Mercado Nuevo.',
    tip: 'El casco antiguo se reconstruyó desde los escombros después de la Segunda Guerra Mundial y hoy es Patrimonio de la Humanidad.',
    nombra: ['b:wd-Q648754', 'b:wd-Q1108269', 'b:wd-Q3559646', 'osm:w1071082891@0.744', 'b:wd-Q1801296'],
    hechos: [
      { dato: 'Varsovia se reconstruyó desde un campo de escombros después de la guerra, con su núcleo histórico recreado', fuente: 'wikivoyage:en:Warsaw' },
      { dato: 'El casco antiguo de Varsovia está en la lista del Patrimonio Mundial de la UNESCO', fuente: 'wikivoyage:en:Warsaw' },
    ],
    refs: ['Wikivoyage'],
  },
];
