// Paseos a pie de Colmar (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-colmar-unterlinden-cabezas-saint-martin-venecia',
    nombre: 'Colmar: de Unterlinden a la Petite Venise por el casco antiguo',
    wiki: 'Unterlinden Museum',
    anclas: ['b:wd-Q1851283', 'b:wd-Q1581390', 'b:wd-osmn4322163862'],
    desde: 'Museo de Unterlinden', hasta: 'La Petite Venise',
    desc: 'El paseo cruza el casco antiguo de Colmar: del museo de Unterlinden a la Maison des Têtes y la colegiata de Saint-Martin, con la Maison Pfister y el Musée Bartholdi a pocos pasos, hasta la Petite Venise.',
    tip: 'La Maison Pfister es una de las casas de madera más antiguas de Colmar.',
    nombra: ['b:wd-Q1851283', 'b:wd-osmn6880877195', 'b:wd-Q1581390', 'b:wd-osmw47576071', 'b:wd-Q3329085', 'b:wd-osmn4322163862'],
    hechos: [
      { dato: 'El museo de Unterlinden muestra objetos muy variados, pero su mayor atractivo es el retablo de Isenheim de Grünewald; la colección incluye también pinturas de Holbein el Viejo, Renoir y Picasso', fuente: 'wikivoyage:en:Colmar' },
      { dato: 'La Maison des Têtes es un edificio renacentista decorado con rostros', fuente: 'wikivoyage:en:Colmar' },
      { dato: 'La colegiata de Saint-Martin es una gran iglesia hecha por completo de piedra rosada', fuente: 'wikivoyage:en:Colmar' },
      { dato: 'La Maison Pfister es una maravillosa casa antigua de madera, una de las más viejas de Colmar', fuente: 'wikivoyage:en:Colmar' },
      { dato: 'El Musée Bartholdi está dedicado al escultor de la Estatua de la Libertad, que nació en Colmar', fuente: 'wikivoyage:en:Colmar' },
      { dato: 'La Petite Venise es un rincón de la ciudad con pequeños canales que recuerdan a Venecia', fuente: 'wikivoyage:en:Colmar' },
    ],
    refs: ['Wikivoyage'],
  },
];
