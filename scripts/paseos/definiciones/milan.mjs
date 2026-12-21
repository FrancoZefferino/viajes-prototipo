// Paseos a pie de Milán (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-milan-duomo-scala-brera',
    nombre: 'Del Duomo a La Scala y a Brera, por la Galleria Vittorio Emanuele II',
    wiki: 'Milan Cathedral',
    anclas: ['b:wd-Q18068', 'b:wd-Q51112', 'b:wd-Q5471', 'b:wd-Q1190657', 'b:wd-Q150066'],
    desde: 'Catedral de Milán', hasta: 'Pinacoteca de Brera',
    desc: 'Del Duomo, por la galería comercial del siglo XIX, a la Piazza della Scala, y de ahí por la Via Manzoni, con el Museo Poldi Pezzoli, hasta la Pinacoteca de Brera.',
    tip: 'La Piazza della Scala, pegada a la galería, es un buen lugar para sacar fotos.',
    nombra: ['b:wd-Q18068', 'b:wd-Q51112', 'b:wd-Q5471', 'b:wd-Q1190657', 'b:wd-Q150066'],
    hechos: [
      { dato: 'La Piazza del Duomo es la plaza más grandiosa de Milán y su corazón cultural y social: ahí están la catedral, la galería y el Palacio Real del siglo XVIII', fuente: 'wikivoyage:en:Milan/Centro Storico' },
      { dato: 'La Galleria Vittorio Emanuele II es una galería comercial con arcadas del siglo XIX, pegada a la Piazza della Scala', fuente: 'wikivoyage:en:Milan' },
      { dato: 'La Piazza della Scala es una plaza chica pero imponente, rodeada de palacios, entre ellos el del ayuntamiento y el de un banco; ahí están la estatua de Leonardo da Vinci y el teatro de La Scala', fuente: 'wikivoyage:en:Milan/Centro Storico' },
      { dato: 'La Via Manzoni es una calle elegante, con edificios de departamentos aristocráticos e iglesias ostentosas; hoy es también una de las calles de compras de Milán y ahí queda el Museo Poldi Pezzoli', fuente: 'wikivoyage:en:Milan/Centro Storico' },
      { dato: 'El Museo Poldi Pezzoli reúne arte de los siglos XIV al XIX, con armaduras, relojes, porcelanas y tapices; es museo desde 1881 y la casa fue bombardeada en 1943', fuente: 'wikivoyage:en:Milan/Centro Storico' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-milan-via-dante-castillo-arco',
    nombre: 'Por la Via Dante al Castillo Sforzesco y al Arco della Pace',
    wiki: 'Sforza Castle',
    anclas: ['b:wd-Q929968', 'b:wd-Q2071624', 'osm:w338328046@0.418', 'osm:w89873771@0.333', 'b:wd-Q776576'],
    desde: 'Piazza dei Mercanti', hasta: 'Arco della Pace',
    desc: 'Desde la pequeña Piazza dei Mercanti, por la Piazza Cordusio y la peatonal Via Dante, al Castillo Sforzesco, y de ahí hasta el Arco della Pace, al otro lado del Parque Sempione.',
    tip: 'La Via Dante termina frente al castillo: conviene dejar un rato para mirar el patio y sus museos.',
    nombra: ['b:wd-Q929968', 'b:wd-Q2071624', 'b:wd-Q23354', 'b:wd-Q776576'],
    hechos: [
      { dato: 'La Piazza dei Mercanti es una plaza medieval diminuta, escondida entre grandes palacios en pleno centro de Milán', fuente: 'wikivoyage:en:Milan/Centro Storico' },
      { dato: 'La Piazza Cordusio, a pasos del Duomo, fue y en parte sigue siendo un centro económico, con sedes de empresas, bancos y correos', fuente: 'wikivoyage:en:Milan/Centro Storico' },
      { dato: 'La Via Dante es una avenida peatonal que va de la Piazza Cordusio al Largo Cairoli, justo frente al castillo, con vendedores ambulantes y mesas de restaurantes y cafés', fuente: 'wikivoyage:en:Milan/Centro Storico' },
      { dato: 'El Castillo Sforzesco encierra un gran patio con césped y varios museos: de artes aplicadas, de arte antiguo, de instrumentos musicales históricos, de prehistoria, de arte egipcio y de bellas artes', fuente: 'wikivoyage:en:Milan/Centro Storico' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-milan-san-maurizio-san-lorenzo',
    nombre: 'De San Maurizio a San Lorenzo, por la basílica de San Ambrosio',
    wiki: 'Basilica of San Lorenzo, Milan',
    anclas: ['b:wd-Q1255890', 'osm:w175263035@0.355', 'osm:w286590825@0.193'],
    desde: 'San Maurizio al Monastero Maggiore', hasta: 'Columnas de San Lorenzo',
    desc: 'Un paseo por el Milán más antiguo: de la iglesia de San Maurizio, cubierta de frescos del Renacimiento, a la basílica de San Ambrosio y de ahí a la basílica de San Lorenzo y sus columnas romanas.',
    tip: 'La basílica de San Lorenzo es famosa por su patio, con las columnas romanas enfrente: vale la pena mirarlas con calma.',
    nombra: ['b:wd-Q1255890', 'b:wd-Q1071570', 'b:wd-Q810080', 'b:wd-Q1053483', 'b:wd-Q604908'],
    hechos: [
      { dato: 'San Maurizio al Monastero Maggiore es una iglesia renacentista totalmente cubierta de frescos, la mayoría obra de Bernardino Luini', fuente: 'wikivoyage:en:Milan/Centro Storico' },
      { dato: 'El Museo Arqueológico Cívico guarda antigüedades romanas de Milán y de sus alrededores', fuente: 'wikivoyage:en:Milan/Centro Storico' },
      { dato: 'La basílica de San Lorenzo es del siglo IV y quizá una de las más antiguas de Europa occidental; es famosa por su patio, con columnas de época romana y una estatua del emperador Constantino', fuente: 'wikivoyage:en:Milan/Centro Storico' },
      { dato: 'Las Colonne di San Lorenzo son un resto de la Mediolanum romana, del siglo III', fuente: 'wikivoyage:en:Milan/Centro Storico' },
    ],
    refs: ['Wikivoyage'],
  },
];
