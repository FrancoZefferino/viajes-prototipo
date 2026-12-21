// Paseos a pie de Lübeck (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-lubeck-holstentor-marienkirche-dom',
    nombre: 'Lübeck: del Holstentor a la Marienkirche y al Dom',
    wiki: 'Holsten Gate',
    anclas: ['b:wd-Q321229', 'b:wd-Q695065', 'b:wd-Q3916007'],
    desde: 'Holstentor', hasta: 'Dom de Lübeck',
    desc: 'El paseo sale del Holstentor, la puerta que es símbolo de la ciudad, junto a los antiguos almacenes de sal, pasa por la Petrikirche y llega a la plaza del Rathaus y a la Marienkirche, y de ahí sigue hasta el Dom, en el extremo sur de la isla del casco antiguo.',
    tip: 'La torre de la Petrikirche tiene ascensor y ofrece una buena vista de la ciudad.',
    nombra: ['b:wd-Q321229', 'b:wd-Q657603', 'b:wd-Q896458', 'b:wd-Q538453', 'b:wd-Q695065', 'b:wd-Q3916007'],
    hechos: [
      { dato: 'El Holstentor es el monumento más reconocido de Lübeck y aparecía en el billete alemán de 50 marcos anterior a la reunificación', fuente: 'wikivoyage:en:Lübeck' },
      { dato: 'La Marienkirche, construida entre 1277 y 1351, es la iglesia más grande de Lübeck y un ejemplo clave del gótico de ladrillo', fuente: 'wikivoyage:en:Lübeck' },
      { dato: 'El Dom se fundó en 1173 por Enrique el León y guarda una gran cruz triunfal tardogótica de Bernt Notke', fuente: 'wikivoyage:en:Lübeck' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-lubeck-burgtor-katharinenkirche-buddenbrookhaus',
    nombre: 'Lübeck: del Burgtor a la Katharinenkirche y la Buddenbrookhaus',
    wiki: 'St. Catherine\'s Church, Lübeck',
    anclas: ['b:wd-Q538276', 'b:wd-Q317388', 'b:wd-Q315187'],
    desde: 'Burgtor', hasta: 'Buddenbrookhaus',
    desc: 'El paseo sale del Burgtor, la puerta norte del casco antiguo, sigue por la Königstraße con la Jakobikirche, la iglesia de los marinos, a un paso, pasa por la Katharinenkirche, la antigua iglesia del convento franciscano, y termina en la Buddenbrookhaus, junto a la Marienkirche.',
    tip: 'Fuera de la Katharinenkirche hay esculturas de Ernst Barlach y Gerhard Marcks.',
    nombra: ['b:wd-Q538276', 'b:wd-Q375042', 'b:wd-Q317388', 'b:wd-Q315187', 'b:wd-Q695065'],
    hechos: [
      { dato: 'El Burgtor y el Holstentor son las dos puertas que quedan de las cuatro originales de la muralla de Lübeck', fuente: 'wikivoyage:en:Lübeck' },
      { dato: 'La Katharinenkirche es la única iglesia conventual que se conserva en el casco antiguo y hoy funciona como museo', fuente: 'wikivoyage:en:Lübeck' },
      { dato: 'La Buddenbrookhaus está dedicada a los hermanos Thomas y Heinrich Mann, que pasaron allí su juventud', fuente: 'wikivoyage:en:Lübeck' },
    ],
    refs: ['Wikivoyage'],
  },
];
