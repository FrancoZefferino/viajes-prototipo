// Paseos a pie de Mont-Saint-Michel (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-montsaintmichel-pasarela-abadia',
    nombre: 'Mont-Saint-Michel: de la pasarela a la abadía por la Grande Rue',
    wiki: 'Mont-Saint-Michel Abbey',
    anclas: ['osm:w691240312@0.085', 'b:wd-Q20882471', 'b:wd-Q651388'],
    desde: 'Pasarela de acceso', hasta: 'Abbaye du Mont-Saint-Michel',
    desc: 'El paseo cruza la pasarela que une el continente con el Mont-Saint-Michel, entra a la isla por la Porte de l\'Avancée, la puerta principal, y sigue por la Grande Rue hasta la iglesia de Saint-Pierre y la abadía, en lo alto.',
    tip: 'La Grande Rue está llena de comercios y de visitantes; las murallas, a las que se llega por una escalera, dan vistas a las marismas y suelen estar menos concurridas.',
    nombra: ['b:wd-Q20882471', 'b:wd-Q651388'],
    hechos: [
      { dato: 'Ya no se puede llegar en auto hasta el Mont: hay un estacionamiento en el continente y la isla se alcanza a pie por la calzada o en autobuses lanzadera', fuente: 'wikivoyage:en:Mont Saint-Michel' },
      { dato: 'La Porte de l\'Avancée es la puerta principal y da directo a la Grande Rue, llena de tiendas de recuerdos; desde ahí hay otros dos caminos, por las murallas y por la Porte Échauguette, y los tres confluyen en la abadía', fuente: 'wikivoyage:en:Mont Saint-Michel' },
      { dato: 'Durante la Revolución Francesa la abadía se usó como prisión; se conservan algunas piezas de esa época, como la rueda de hámster humana con la que se subían las provisiones', fuente: 'wikivoyage:en:Mont Saint-Michel' },
    ],
    refs: ['Wikivoyage'],
  },
];
