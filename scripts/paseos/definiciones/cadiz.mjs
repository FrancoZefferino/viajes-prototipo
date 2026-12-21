// Paseos a pie de Cádiz (v58.26). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-cadiz-san-juan-de-dios-catedral-tavira',
    nombre: 'Cádiz: San Juan de Dios, la Catedral, Torre Tavira y el Museo',
    wiki: 'Cádiz Cathedral',
    anclas: ['osm:w39724020', 'b:wd-Q97688631', 'osm:w756247890', 'b:wd-Q9088848', 'osm:w23950205', 'b:wd-Q11694568'],
    desde: 'Plaza de San Juan de Dios', hasta: 'Museo de Cádiz',
    desc: 'Por el casco antiguo, de la plaza de San Juan de Dios al barrio del Pópulo y a la Catedral, y de la Torre Tavira y el Oratorio de San Felipe Neri a la plaza de San Antonio y el Museo de Cádiz.',
    tip: 'La plaza de la Catedral es peatonal y empedrada, y queda al norte de la catedral: un buen sitio para parar a mirar la cúpula amarilla.',
    nombra: ['osm:w39724020', 'b:wd-Q97688631', 'b:wd-Q650007', 'osm:w756247890', 'b:wd-Q9088848', 'b:wd-Q3896772', 'osm:w23950205', 'b:wd-Q11694568'],
    hechos: [
      { dato: 'La plaza de San Juan de Dios se construyó a partir del siglo XV sobre terreno ganado al mar y se amplió en 1906, cuando se derribaron las murallas; en su extremo sur está el Ayuntamiento', fuente: 'wikivoyage:en:Cádiz' },
      { dato: 'El barrio del Pópulo es el núcleo antiguo de la ciudad: lo rodeaban murallas interiores, de las que se ven algunos tramos', fuente: 'wikivoyage:en:Cádiz' },
      { dato: 'La Catedral, de cúpula amarilla, se empezó en 1722 con un diseño barroco y rococó, pero las obras duraron 116 años y se terminó en 1838 en estilo neoclásico', fuente: 'wikivoyage:en:Cádiz' },
      { dato: 'La Torre Tavira es una torre de vigía terminada en 1778 para observar los barcos que se acercaban al puerto; lo más destacado es la cámara oscura, que proyecta un panorama de la ciudad sobre un disco', fuente: 'wikivoyage:en:Cádiz' },
      { dato: 'El Oratorio de San Felipe Neri es una iglesia ornamentada levantada entre 1685 y 1719; sirvió de parlamento durante la ocupación napoleónica y en ella se firmó la Constitución de 1812', fuente: 'wikivoyage:en:Cádiz' },
      { dato: 'La plaza de San Antonio tomó su forma actual en el siglo XVIII y era entonces la plaza principal de la ciudad: en ella se proclamó la Constitución de 1812', fuente: 'wikivoyage:en:Cádiz' },
      { dato: 'El Museo de Cádiz ocupa el antiguo convento de San Francisco y tiene una colección de arte con dos sarcófagos fenicios, una estatua del emperador romano Trajano y obras de Zurbarán, Murillo y Rubens', fuente: 'wikivoyage:en:Cádiz' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-cadiz-san-sebastian-caleta-candelaria',
    nombre: 'Cádiz: de San Sebastián a la Candelaria por la costa',
    wiki: 'Castle of San Sebastián',
    anclas: ['b:wd-Q5050414', 'osm:w963789535@0.748', 'b:wd-Q8342552', 'b:wd-Q18015670', 'b:wd-osmr18680645'],
    desde: 'Castillo de San Sebastián', hasta: 'Baluarte de la Candelaria',
    desc: 'Por la costa oeste del casco antiguo: del castillo de San Sebastián, en un islote, por la playa de La Caleta hasta el castillo de Santa Catalina, y de ahí por el Parque Genovés al baluarte de la Candelaria.',
    tip: 'La playa de La Caleta queda entre los dos castillos, San Sebastián y Santa Catalina, así que este paseo la recorre de un extremo al otro.',
    nombra: ['b:wd-Q5050414', 'b:wd-Q24022072', 'b:wd-Q8342552', 'b:wd-Q18015670', 'b:wd-osmr18680645'],
    hechos: [
      { dato: 'El castillo de San Sebastián está en un islote al que se llega por una calzada, en el extremo sur de la playa de La Caleta; en la Edad Media tuvo una ermita y en 1706 la reemplazó una fortaleza', fuente: 'wikivoyage:en:Cádiz' },
      { dato: 'La playa de La Caleta está en el borde oeste del casco antiguo, entre los baluartes de San Sebastián y de Santa Catalina', fuente: 'wikivoyage:en:Cádiz' },
      { dato: 'El castillo de Santa Catalina se construyó en 1598 en el extremo norte de la playa de La Caleta; tiene un pequeño museo y una capilla, pero se usa sobre todo para exposiciones y conciertos', fuente: 'wikivoyage:en:Cádiz' },
      { dato: 'El Parque Genovés se extiende a lo largo de las murallas marinas, entre las defensas de la Candelaria y de Santa Catalina; lo trazó en el siglo XIX un vecino ilustre de la ciudad apellidado Genovés, no los genoveses', fuente: 'wikivoyage:en:Cádiz' },
      { dato: 'El baluarte de la Candelaria se construyó en 1672 como punto de artillería para dominar los accesos al puerto', fuente: 'wikivoyage:en:Cádiz' },
    ],
    refs: ['Wikivoyage'],
  },
];
