// Paseos a pie de Alicante (v58.26). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: la subida al castillo de Santa Bárbara (el servicio de rutas a pie solo conoce, desde cualquier punto del casco antiguo, un camino sin nombre de unos 900 m que sale de la calle de Sant Antoni, y con eso el recorrido mide entre 2,5 y 4 veces la línea recta; hacerlo pediría un límite de rodeo más flojo y no se cambió).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-alicante-explanada-concatedral-santa-maria',
    nombre: 'Alicante: de la Explanada a la Concatedral y Santa María',
    wiki: 'Basilica of Santa Maria, Alicante',
    anclas: ['osm:w22737059@0', 'osm:w1360123597@0.886', 'b:wd-Q2942405', 'osm:w418977265', 'b:wd-Q3395771'],
    desde: 'Explanada de España', hasta: 'Basílica de Santa María',
    desc: 'Entre un tramo de la Explanada de España, el paseo junto al puerto, y la Basílica de Santa María, por el casco antiguo: la Concatedral de San Nicolás y la plaza del Ayuntamiento, con el museo de arte contemporáneo al lado de la Basílica y el palacio Gravina muy cerca.',
    tip: 'La Basílica, el museo de arte contemporáneo y el palacio Gravina quedan muy juntos, en el corazón del casco antiguo: conviene dejar tiempo para entrar a alguno.',
    nombra: ['osm:w1360123597@0.886', 'b:wd-Q2942405', 'osm:w418977265', 'b:wd-Q3395771', 'b:wd-Q4725678', 'b:wd-Q3821731'],
    hechos: [
      { dato: 'El casco antiguo es más o menos el triángulo que forman la Rambla de Méndez Núñez, la Explanada de España y el monte Benacantil; sus calles estrechas se disfrutan siempre que uno no se pierda, y ahí están el ayuntamiento, la catedral, un antiguo convento y varios museos de arte', fuente: 'wikivoyage:en:Alicante' },
      { dato: 'La Basílica de Santa María se empezó en el siglo XIV sobre los restos de una antigua mezquita y se terminó en el XVI; combina elementos góticos y barrocos, y por dentro tiene un coro gótico, un altar rococó y un órgano barroco de 1653', fuente: 'wikivoyage:en:Alicante' },
      { dato: 'El museo de arte contemporáneo expone obras de artistas del siglo XX como Picasso, Braque, Julio González, Juan Gris y Miró, además de las colecciones de dos artistas locales, Eusebio Sempere y Juana Francés', fuente: 'wikivoyage:en:Alicante' },
      { dato: 'El museo de Bellas Artes Gravina ocupa un palacio del siglo XVIII y muestra, repartidas en tres plantas, obras de artistas españoles', fuente: 'wikivoyage:en:Alicante' },
    ],
    refs: ['Wikivoyage'],
  },
];
