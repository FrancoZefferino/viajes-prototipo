// Paseos a pie de Cetinje (v58.45). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-cetinje-iglesia-vlach-monasterio-palacio-azul',
    nombre: 'La vieja capital: del monasterio al Palacio Azul',
    wiki: 'Cetinje Monastery',
    anclas: ['osm:w36457142@0.347', 'osm:w36557080@0.574', 'osm:w36557080@1', 'osm:w28433550@0.5', 'osm:w257352341@0.407'],
    desde: 'Iglesia de Vlach', hasta: 'Palacio Azul',
    desc: 'Entre la iglesia de Vlach y el Palacio Azul: el Museo Nacional, el monasterio de Cetinje, el palacio del rey Nikola y la peatonal Njegoševa, por el centro histórico.',
    tip: 'En el monasterio de Cetinje, el más famoso de Montenegro, se venera la mano derecha de san Juan Bautista; la iglesia de Vlach es de 1450.',
    nombra: ['b:wd-Q12013586', 'b:wd-Q2265459', 'b:wd-Q770580', 'b:wd-osmw167047295', 'osm:w28433550@0.5', 'b:wd-osmw93195628'],
    hechos: [
      { dato: 'El monasterio de Cetinje es el monasterio ortodoxo más famoso de Montenegro y guarda, entre otras reliquias, la mano derecha de san Juan Bautista y los restos de san Pedro de Cetinje', fuente: 'wikivoyage:en:Cetinje' },
      { dato: 'La iglesia de Vlach se construyó en 1450', fuente: 'wikivoyage:en:Cetinje' },
    ],
    refs: ['Wikivoyage'],
  },
];
