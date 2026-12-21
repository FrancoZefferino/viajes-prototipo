// Paseos a pie de Venecia (v58.25): los 5 de siempre, revisados con el método de la v58.21. Conservan su id (deSiempre) y su orden.
// Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-v-rialto', deSiempre: true,
    nombre: 'De San Marcos a Rialto por las Mercerie',
    wiki: 'Mercerie',
    anclas: ['b:v-marcos', 'b:wd-Q966625', 'b:v-mercerie', 'b:wd-Q3654613', 'b:v-rialto', 'b:wd-Q922677'],
    desde: 'Basílica de San Marcos', hasta: 'San Giacomo de Rialto',
    desc: 'De la Basílica de San Marcos, por la plaza, la Torre del Reloj y las Mercerie, hasta el puente de Rialto y la iglesia de San Giacomo, pasando por el Campo San Bartolomeo.',
    tip: 'Al otro lado del puente de Rialto está el mercado, ya en San Polo.',
    nombra: ['b:v-marcos', 'b:v-piazza', 'b:wd-Q966625', 'b:v-mercerie', 'b:wd-Q3654613', 'b:v-rialto', 'b:wd-Q922677'],
    hechos: [
      { dato: 'La Torre del Reloj estuvo cerrada muchos años por restauración y hoy vuelve a verse su reloj astronómico', fuente: 'wikivoyage:en:Venice/San Marco' },
      { dato: 'El puente de Rialto actual se terminó en 1591 y reemplazó a uno de madera que se cayó en 1524', fuente: 'wikivoyage:en:Venice/San Marco' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-v-dorsoduro', deSiempre: true,
    nombre: 'Dorsoduro: de las Zattere a la Salute, por la Accademia',
    wiki: 'Peggy Guggenheim Collection',
    anclas: ['b:wd-Q1093909', 'osm:w118714115@0.685', 'b:v-guggenheim', 'b:wd-Q3654655'],
    desde: 'Iglesia de los Gesuati (Zattere)', hasta: 'Campo della Salute',
    desc: 'Desde las Zattere y la iglesia de los Gesuati, por la Gallerie dell’Accademia y la colección Peggy Guggenheim, hasta la iglesia de la Salute, entre el Gran Canal y el canal de la Giudecca.',
    tip: 'Las Zattere dan al sur, al canal de la Giudecca, y están protegidas del viento frío del norte: es un buen lugar para caminar con sol.',
    nombra: ['b:wd-Q1093909', 'b:v-accademia', 'b:v-guggenheim', 'b:v-salute', 'b:wd-Q3654655'],
    hechos: [
      { dato: 'La iglesia de los Gesuati, sobre el canal de la Giudecca, es dominica y del siglo XVIII: se empezó en 1725 y se consagró en 1743, y conserva intacta su distribución original y su decoración rococó', fuente: 'wikivoyage:en:Venice/Dorsoduro' },
      { dato: 'La Gallerie dell’Accademia es el museo de arte más importante de Venecia y uno de los mejores de Italia', fuente: 'wikivoyage:en:Venice/Dorsoduro' },
      { dato: 'La colección Peggy Guggenheim tiene un jardín de esculturas y obras de Picasso, Kandinsky, Tanguy, Duchamp, Pollock, Dalí y Mondrian', fuente: 'wikivoyage:en:Venice/Dorsoduro' },
      { dato: 'La Salute, entre el Gran Canal y el canal de la Giudecca, tiene una cúpula que se volvió un emblema del perfil de Venecia', fuente: 'wikivoyage:en:Venice/Dorsoduro' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-v-cannaregio', deSiempre: true,
    nombre: 'Cannaregio y el Gueto',
    wiki: 'Campo del Ghetto Novo',
    anclas: ['b:wd-Q748689', 'b:wd-Q106351867', 'b:wd-Q861436', 'b:v-oro'],
    desde: 'Iglesia de los Descalzos', hasta: 'Ca’ d’Oro',
    desc: 'Desde la iglesia de los Descalzos, junto a la estación de tren, por el barrio más tranquilo: el Gueto judío, la iglesia de la Madonna dell’Orto y la Ca’ d’Oro, sobre el Gran Canal.',
    tip: 'Las fondamenta de Cannaregio se recorren bien a pie: es de los barrios con menos visitantes.',
    nombra: ['b:wd-Q748689', 'b:wd-Q106351867', 'b:wd-Q861436', 'b:v-oro'],
    hechos: [
      { dato: 'La iglesia de los Scalzi (descalzos) es la sede de los carmelitas descalzos; se construyó a mediados del siglo XVII según los planos de Baldassarre Longhena', fuente: 'wikivoyage:en:Venice/Cannaregio' },
      { dato: 'El Gueto de Venecia fue el primero en llamarse «ghetto», por una palabra veneciana que nombraba la fundición de hierro que antes estaba en el lugar', fuente: 'wikivoyage:en:Venice/Cannaregio' },
      { dato: 'La Madonna dell’Orto guarda la tumba de Tintoretto y diez de sus pinturas', fuente: 'wikivoyage:en:Venice/Cannaregio' },
      { dato: 'La Galleria Franchetti, en la Ca’ d’Oro, reúne pinturas y esculturas en un palacio del siglo XV, uno de los mejores ejemplos del gótico veneciano', fuente: 'wikivoyage:en:Venice/Cannaregio' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-v-castello', deSiempre: true,
    nombre: 'Castello: por la Riva degli Schiavoni a los Giardini',
    wiki: 'Bridge of Sighs',
    anclas: ['b:v-suspiros', 'b:wd-Q794876', 'b:wd-Q1954326', 'b:v-giardini'],
    desde: 'Puente de los Suspiros', hasta: 'Giardini della Biennale',
    desc: 'Del Puente de los Suspiros, junto al Palacio Ducal, por la Riva degli Schiavoni y el Arsenal hasta los Giardini, donde se hace la Bienal.',
    tip: 'Los Giardini son la mayor zona verde del centro histórico de Venecia: un buen lugar para sentarse un rato.',
    nombra: ['b:v-suspiros', 'b:wd-Q794876', 'b:wd-Q1784082', 'b:wd-Q1954326', 'b:v-giardini'],
    hechos: [
      { dato: 'El Puente de los Suspiros une el Palacio Ducal con la cárcel; se cruza durante la visita al Palacio Ducal o se mira desde afuera, desde el Ponte della Paglia', fuente: 'wikivoyage:en:Venice/Castello' },
      { dato: 'El Arsenal es el mayor centro de producción preindustrial del mundo y data del siglo XIII', fuente: 'wikivoyage:en:Venice/Castello' },
      { dato: 'Los Giardini son la mayor zona verde del centro histórico y la sede de la Bienal de Arte de Venecia', fuente: 'wikivoyage:en:Venice/Castello' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-v-frari', deSiempre: true,
    nombre: 'De Rialto a los Frari por San Polo',
    wiki: 'Santa Maria Gloriosa dei Frari',
    anclas: ['b:v-rialto', 'b:wd-Q744776', 'b:v-frari'],
    desde: 'Puente de Rialto', hasta: 'Basílica dei Frari',
    desc: 'Desde el puente de Rialto, por los campos de San Polo, hasta la gran basílica gótica de los Frari, a un paso de la Scuola Grande di San Rocco.',
    tip: 'La Scuola Grande di San Rocco queda a pocos pasos de los Frari: vale la pena sumarla.',
    nombra: ['b:v-rialto', 'b:wd-Q744776', 'b:v-frari', 'b:v-rocco'],
    hechos: [
      { dato: 'El Campo San Polo es un campo grande, uno de los más populares durante el Carnaval y usado para conciertos y proyecciones del Festival de Cine', fuente: 'wikivoyage:en:Venice/San Polo' },
      { dato: 'La iglesia de los Frari es una gran iglesia de convento, buen ejemplo del gótico veneciano, con monumentos y pinturas de Tiziano, Bellini y Donatello, entre ellas la famosa Asunta de Tiziano', fuente: 'wikivoyage:en:Venice/San Polo' },
      { dato: 'La Scuola Grande di San Rocco, obra maestra de Tintoretto, ofrece espejos para ver con comodidad los detalles del techo', fuente: 'wikivoyage:en:Venice/San Polo' },
    ],
    refs: ['Wikivoyage'],
  },
];
