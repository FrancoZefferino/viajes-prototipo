// Paseos a pie de Niza (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: la Colline du Château (la subida es por caminos sin nombre que el servicio de rutas a pie no ve: el recorrido da rodeos muy por encima del máximo; hacerlo pediría un límite más flojo y no se hizo).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-niza-masena-saleya-lascaris-colina',
    nombre: 'Niza: de la Place Masséna al Vieux Nice y el Quai Rauba-Capeù',
    wiki: 'Place Masséna',
    anclas: ['b:wd-Q3389982', 'osm:w244179937@0.5', 'b:wd-Q3360882', 'b:wd-Q3323294'],
    desde: 'Place Masséna', hasta: 'Monumento de Rauba-Capeù',
    desc: 'De la Place Masséna se entra en el Vieux Nice por el Cours Saleya, con su mercado diario de flores y frutas, y se pasa por la catedral y el Palais Lascaris hasta el monumento de Rauba-Capeù, al este del casco antiguo.',
    tip: 'Si las puertas de la catedral están abiertas, vale la pena entrar a mirar el interior y las pinturas.',
    nombra: ['b:wd-Q3389982', 'osm:w244179937@0.5', 'b:wd-Q1084011', 'b:wd-Q3360882', 'b:wd-Q3323294'],
    hechos: [
      { dato: 'El Vieux Nice es un laberinto de calles y callejones con casas pintorescas, tiendas y el mercado diario de flores y frutas del Cours Saleya', fuente: 'wikivoyage:en:Nice' },
      { dato: 'La catedral de Sainte-Réparate, barroca, está en el corazón del Vieux Nice', fuente: 'wikivoyage:en:Nice' },
      { dato: 'Niza perteneció al Ducado de Saboya y al Reino de Cerdeña hasta que se cedió a Francia en 1860', fuente: 'wikivoyage:en:Nice' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-niza-chagall-cimiez-matisse',
    nombre: 'Niza: de Cimiez al Museo Matisse y al Museo Chagall',
    wiki: 'Musée Matisse (Nice)',
    anclas: ['b:wd-Q1563354', 'osm:w164214569@0.677', 'b:wd-Q3329265'],
    desde: 'Musée Matisse', hasta: 'Museo Marc-Chagall',
    desc: 'Desde Cimiez, el barrio alto y antiguo de Niza, y el Musée Matisse, junto a las ruinas galorromanas, por el Boulevard de Cimiez cuesta abajo hasta el Museo Marc-Chagall.',
    tip: 'En Cimiez conviene mirar las ruinas galorromanas, junto al Musée Matisse, antes de bajar.',
    nombra: ['b:wd-Q1563354', 'osm:w164214569@0.677', 'b:wd-Q3329265'],
    hechos: [
      { dato: 'Los orígenes de Niza están en las ruinas galorromanas de Cimiez, en las colinas sobre el centro', fuente: 'wikivoyage:en:Nice' },
      { dato: 'El Musée Matisse reúne pinturas, dibujos y esculturas en una villa genovesa del siglo XVII', fuente: 'wikivoyage:en:Nice' },
      { dato: 'El Museo Marc Chagall incluye vitrales del artista', fuente: 'wikivoyage:en:Nice' },
    ],
    refs: ['Wikivoyage'],
  },
];
