// Paseos a pie de Dresde (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: la Neustadt desde el Palacio Japonés por el Goldener Reiter (rodeo de 1,67 y recorrido de menos de 0,8 km).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-dresde-kreuzkirche-frauenkirche-semperoper',
    nombre: 'Dresde: de la Kreuzkirche a la Frauenkirche y la Semperoper',
    wiki: 'Frauenkirche, Dresden',
    anclas: ['b:wd-Q301607', 'b:wd-Q157229', 'b:wd-Q127097'],
    desde: 'Kreuzkirche', hasta: 'Semperoper',
    desc: 'El paseo sale de la Kreuzkirche, junto al Altmarkt, llega a la Frauenkirche, reconstruida después de la guerra, sigue por el casco antiguo junto a la Hofkirche y al Residenzschloss, y termina en la Semperoper, la ópera de Dresde.',
    tip: 'La Frauenkirche, reconstruida y terminada en 2005, es el monumento más famoso de Dresde.',
    nombra: ['b:wd-Q301607', 'b:wd-Q21161975', 'b:wd-Q157229', 'b:wd-Q666935', 'b:wd-Q167314', 'b:wd-Q127097'],
    hechos: [
      { dato: 'La Frauenkirche original quedó completamente destruida en la Segunda Guerra Mundial; se reconstruyó y su reconstrucción terminó en 2005', fuente: 'wikivoyage:en:Dresden' },
      { dato: 'La Semperoper se reconstruyó en 1985, y el Zwinger, cerca de ella, en 1964', fuente: 'wikivoyage:en:Dresden' },
      { dato: 'En el bombardeo de febrero de 1945 el interior del Residenzschloss, el palacio real, quedó casi destruido por el fuego', fuente: 'wikivoyage:en:Dresden' },
    ],
    refs: ['Wikivoyage'],
  },
];
