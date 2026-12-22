// Paseos a pie de Berlín (v58.38): los 6 de siempre, revisados con el método de la v58.21. Conservan su id (deSiempre) y su orden.
// Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-be-linden', deSiempre: true,
    nombre: 'Unter den Linden: de Brandeburgo a la Isla de los Museos',
    wiki: 'Unter den Linden',
    anclas: ['osm:w24240315@0.03', 'osm:w1077923225@0.481', 'osm:w205728152@0.126', 'osm:w4611699@0.919', 'osm:w1462815777@0.056'],
    desde: 'Puerta de Brandeburgo', hasta: 'Catedral de Berlín',
    desc: 'Por Unter den Linden, entre la Puerta de Brandeburgo y la Catedral de Berlín: la Bebelplatz, la Ópera Estatal y el antiguo arsenal, hoy Museo de Historia Alemana.',
    tip: 'En la Bebelplatz mirá el suelo: bajo una placa transparente hay una sala con estanterías vacías, en memoria de los libros quemados en 1933.',
    nombra: ['b:be-brandeburgo', 'b:wd-Q699504', 'b:wd-Q312576', 'b:be-dhm', 'b:be-catedral'],
    hechos: [
      { dato: 'La Puerta de Brandeburgo es la única puerta de la ciudad que queda en pie y ahí la avenida 17 de Junio pasa a ser Unter den Linden', fuente: 'wikivoyage:en:Berlin/Mitte' },
      { dato: 'En la Bebelplatz, el 10 de mayo de 1933, se quemaron miles de libros; bajo el suelo, visible por una placa transparente, hay una sala de estanterías vacías', fuente: 'wikivoyage:es:Mitte' },
      { dato: 'El edificio del Museo de Historia Alemana fue el arsenal (Zeughaus) hasta 1876', fuente: 'wikivoyage:en:Berlin/Mitte' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-be-muro', deSiempre: true,
    nombre: 'El Muro: de Checkpoint Charlie a Potsdamer Platz',
    wiki: 'Berlin Wall',
    anclas: ['osm:w327979624@0.501', 'osm:w4396528@0.615', 'osm:w67718316@0.512'],
    desde: 'Checkpoint Charlie', hasta: 'Potsdamer Platz',
    desc: 'Entre Checkpoint Charlie y la Potsdamer Platz, siguiendo la huella del Muro: el antiguo paso fronterizo, la Topografía del Terror y la Niederkirchnerstraße.',
    tip: 'En la Niederkirchnerstraße, junto a la Topografía del Terror, queda en pie un tramo del Muro.',
    nombra: ['b:be-checkpoint', 'b:be-topografia', 'b:wd-Q152252'],
    hechos: [
      { dato: 'Checkpoint Charlie fue el único paso entre Berlín Este y Oeste para extranjeros', fuente: 'wikivoyage:en:Berlin/East Central' },
      { dato: 'La Topografía del Terror está donde estaban las sedes de la Gestapo y las SS durante el nazismo', fuente: 'wikivoyage:en:Berlin/East Central' },
      { dato: 'Junto a la Topografía del Terror, sobre la Niederkirchnerstraße, queda un tramo del Muro', fuente: 'wikivoyage:en:Berlin' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-be-eastside', deSiempre: true,
    nombre: 'East Side Gallery y el puente Oberbaum',
    wiki: 'East Side Gallery',
    anclas: ['osm:w819029011@1', 'osm:w431356093@0.851', 'osm:w4686103@0.42'],
    desde: 'Mühlenstraße', hasta: 'Puente Oberbaum',
    desc: 'Entre la Mühlenstraße y el puente Oberbaum, junto al río Spree: la East Side Gallery, el tramo más largo del Muro que sigue en pie, pintado por artistas.',
    tip: 'El puente Oberbaum une Friedrichshain con Kreuzberg, y en los alrededores hay varios bares.',
    nombra: ['osm:w819029011@1', 'b:be-eastside', 'b:wd-Q695082'],
    hechos: [
      { dato: 'La East Side Gallery es el tramo más largo del Muro que sigue en pie; la pintaron artistas en 1991 y se restauró en 2009, sobre la Mühlenstraße, junto al Spree', fuente: 'wikivoyage:en:Berlin/East Central' },
      { dato: 'El puente Oberbaum une Friedrichshain y Kreuzberg y es un símbolo de la reunificación', fuente: 'wikivoyage:en:Berlin/East Central' },
      { dato: 'Alrededor del puente Oberbaum hay varios bares', fuente: 'wikivoyage:es:Berlín' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-be-mitte', deSiempre: true,
    nombre: 'Mitte: de Alexanderplatz a la Isla de los Museos',
    wiki: 'Mitte',
    anclas: ['osm:w346206374@0', 'b:wd-Q650657', 'b:be-hackesche', 'osm:w23852053@0.763', 'osm:w339201177@0.463'],
    desde: 'Alexanderplatz', hasta: 'Isla de los Museos',
    desc: 'Entre Alexanderplatz y la Isla de los Museos, por el centro de Berlín: la Torre de TV, la iglesia de Santa María, los patios Hackesche Höfe y la orilla del río.',
    tip: 'Los Hackesche Höfe son ocho patios conectados entre sí, con tiendas de diseño: vale la pena meterse a recorrerlos.',
    nombra: ['b:wd-Q152783', 'b:be-tv', 'b:wd-Q679101', 'b:be-hackesche', 'b:be-neues'],
    hechos: [
      { dato: 'La iglesia de Santa María es gótica y la segunda más antigua del centro histórico de Berlín', fuente: 'wikivoyage:en:Berlin/Mitte' },
      { dato: 'Los Hackesche Höfe son un conjunto de ocho patios conectados con tiendas de diseño', fuente: 'wikivoyage:en:Berlin/Mitte' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-be-tiergarten', deSiempre: true,
    nombre: 'Tiergarten: de Brandeburgo a la Columna de la Victoria',
    wiki: 'Berlin Victory Column',
    anclas: ['osm:w24240315@0.03', 'osm:w78298215@0.132', 'osm:w1465102567@0.792', 'b:wd-Q154987'],
    desde: 'Puerta de Brandeburgo', hasta: 'Columna de la Victoria',
    desc: 'Por la avenida 17 de Junio, a través del Tiergarten, entre la Puerta de Brandeburgo y la Columna de la Victoria, con el monumento soviético a un costado.',
    tip: 'El mirador de la columna no tiene ascensor: se llega solo por la escalera.',
    nombra: ['b:be-brandeburgo', 'b:wd-Q32660126', 'b:wd-Q154987'],
    hechos: [
      { dato: 'La Columna de la Victoria conmemora las guerras contra Dinamarca, Austria y Francia, y su mirador no tiene ascensor', fuente: 'wikivoyage:en:Berlin/Mitte' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-be-gendarmen', deSiempre: true,
    nombre: 'Del Reichstag al Gendarmenmarkt',
    wiki: 'Gendarmenmarkt',
    anclas: ['osm:w1304568760@0.548', 'osm:w24240315@0.03', 'b:be-holocausto', 'b:be-gendarmen'],
    desde: 'Reichstag', hasta: 'Gendarmenmarkt',
    desc: 'Entre el Reichstag y el Gendarmenmarkt: la Puerta de Brandeburgo, el Memorial del Holocausto y la plaza de las catedrales Alemana y Francesa y el Konzerthaus.',
    tip: 'En el Memorial del Holocausto los bloques crecen hacia el centro y el suelo baja: vale la pena adentrarse entre ellos.',
    nombra: ['b:be-reichstag', 'b:be-brandeburgo', 'b:be-holocausto', 'b:be-gendarmen'],
    hechos: [
      { dato: 'El Reichstag se terminó en 1894 y es la sede del Parlamento alemán', fuente: 'wikivoyage:en:Berlin/Mitte' },
      { dato: 'El Memorial del Holocausto, de Peter Eisenman, tiene bloques que crecen hacia el centro, donde el suelo baja', fuente: 'wikivoyage:en:Berlin/Mitte' },
      { dato: 'En el Gendarmenmarkt están el Konzerthaus y las catedrales Alemana y Francesa', fuente: 'wikivoyage:en:Berlin/Mitte' },
    ],
    refs: ['Wikivoyage'],
  },
];
