// Paseos a pie de Bruselas. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: (1) Barrio Europeo y Parque del Cincuentenario: en lo bajado de OpenStreetMap no hay sendas con nombre dentro del parque
// (solo grandes avenidas), así que no se puede anclar un recorrido con calles nombradas. (2) Parque de Bruselas, Palacio Real y Columna del Congreso:
// los ensayos dieron rodeos de 2,13 (falla) y 1,38 entre anclas y no se resolvió con otro punto de partida en el tiempo disponible.
// Pendiente, sin probar: Santa Catalina, Torre Negra, Béguinage y Bolsa (tercer paseo posible).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-bruselas-manneken-pis-grand-place-mont-des-arts',
    nombre: 'Bruselas: del Manneken Pis a la Grand-Place y al Mont des Arts',
    wiki: 'Grand-Place',
    anclas: [
      'b:wd-Q152072', 'osm:w14391823@0.5', 'osm:w87502295@0.5', 'osm:w13844261@0.5',
      'osm:w448100709@0.5', 'osm:w434851388@0.5', 'osm:w8511786@0.7', 'osm:w1530475429@0.5',
    ],
    desde: 'Manneken Pis', hasta: 'Mont des Arts',
    desc: 'El paseo une el Manneken Pis, una pequeña estatua de bronce, con el Mont des Arts, una plaza, por la Grand-Place, la plaza principal de Bruselas, y por las Galeries Royales Saint-Hubert, unos pasajes cubiertos.',
    tip: 'En la parte más antigua de la ciudad puede haber adoquines irregulares: conviene llevar calzado resistente.',
    nombra: ['b:wd-Q152072', 'b:wd-Q215429', 'b:wd-Q1491935', 'b:wd-Q1865794'],
    hechos: [
      { dato: 'El Manneken Pis es una pequeña estatua de bronce', fuente: 'wikivoyage:es:Bruselas' },
      { dato: 'La Grand-Place es la plaza principal de Bruselas', fuente: 'wikidata:Q215429' },
      { dato: 'Las Galeries Royales Saint-Hubert son unos pasajes cubiertos', fuente: 'wikidata:Q1491935' },
      { dato: 'El Mont des Arts es una plaza de Bruselas', fuente: 'wikidata:Q1865794' },
      { dato: 'En la parte más antigua de la ciudad puede haber caminos de adoquines irregulares ("can have uneven cobblestone roads"), y se recomienda llevar calzado resistente ("wear sturdy shoes suitable for uneven cobblestone paths")', fuente: 'wikivoyage:en:Brussels' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
  {
    id: 'w-bruselas-place-royale-palais-de-justice-marolles',
    nombre: 'Bruselas: de la Place Royale al Palais de Justice y las Marolles',
    wiki: 'Palace of Justice, Brussels',
    anclas: [
      'osm:w1459603986@0.1', 'osm:w307580175@0.5', 'osm:w307580172@0.5', 'osm:w4690688@0.5',
      'osm:w13644415@0.5', 'osm:w13278741@0.5', 'osm:w10684391@0.5',
    ],
    desde: 'Place Royale', hasta: 'Place du Jeu de Balle',
    desc: 'Entre la Place Royale y la Place du Jeu de Balle, donde se hace el mercado de pulgas por el que son conocidas las Marolles, el paseo pasa por la Rue de la Régence, por la iglesia de Notre-Dame du Sablon y cerca del Palais de Justice.',
    tip: 'Quien pase por el Sablon puede curiosear en las tiendas de antigüedades o hacer una pausa en alguno de sus cafés.',
    nombra: ['b:wd-Q1049313', 'osm:w307580175', 'b:wd-Q2002492', 'wd:Q949445', 'wd:Q850537', 'wd:Q2217006', 'wd:Q1986430'],
    hechos: [
      { dato: 'En el barrio del Sablon hay tiendas de antigüedades y numerosos cafés', fuente: 'wikivoyage:es:Bruselas' },
      { dato: 'En la Place du Jeu de Balle se hace el mercado de pulgas por el que son conocidas las Marolles ("The area is best known for the flea market held daily on the Place du Jeu de Balle")', fuente: 'wikivoyage:en:Brussels' },
    ],
    refs: ['Wikivoyage'],
  },
];
