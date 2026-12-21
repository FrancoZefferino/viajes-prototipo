// Paseos a pie de Asís (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-asis-san-rufino-san-francisco',
    nombre: 'De San Rufino a la Basílica de San Francisco',
    wiki: 'Basilica of Saint Francis of Assisi',
    anclas: ['b:wd-Q1433207', 'b:wd-Q11836', 'b:wd-Q207486'],
    desde: 'Catedral de San Rufino', hasta: 'Basílica de San Francisco',
    desc: 'El corazón de Asís de punta a punta: de la catedral de San Rufino a la plaza del Comune, con el templo romano de Minerva, y de ahí por las calles de tiendas hasta la basílica de San Francisco, en el extremo oeste del pueblo.',
    tip: 'Dentro de la basílica no te vayas sin bajar a la iglesia inferior y a la tumba de san Francisco.',
    nombra: ['b:wd-Q1433207', 'b:wd-Q11836', 'b:wd-Q17413896', 'b:wd-Q207486'],
    hechos: [
      { dato: 'La catedral de San Rufino tiene probablemente la fachada más hermosa de todas las iglesias del pueblo', fuente: 'wikivoyage:en:Assisi' },
      { dato: 'La Piazza del Comune es el centro del pueblo; tiene una pequeña fuente conocida como la fuente de los leones, el palacio del Capitano del Popolo con su torre del reloj y la iglesia de Santa Maria sopra Minerva, con imponentes columnas romanas', fuente: 'wikivoyage:en:Assisi' },
      { dato: 'Asís fue una ciudad romana y tuvo su propio templo dedicado a Minerva, la diosa de la sabiduría; con la llegada del cristianismo lo transformaron en la iglesia de Santa Maria sopra Minerva', fuente: 'wikivoyage:en:Assisi' },
      { dato: 'La basílica de San Francisco se terminó en 1253; las paredes y los techos de la iglesia superior tienen frescos de la escuela de Giotto, y el santuario inferior guarda la tumba de san Francisco', fuente: 'wikivoyage:en:Assisi' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-asis-santa-clara-san-damian',
    nombre: 'De San Francesco Piccolino a San Damián, por Santa Clara',
    wiki: 'San Damiano, Assisi',
    anclas: ['b:wd-osmn539477550', 'b:wd-Q810106', 'b:wd-Q793909'],
    desde: 'Oratorio San Francesco Piccolino', hasta: 'San Damián',
    desc: 'Del pequeño oratorio de San Francesco Piccolino, donde la leyenda dice que nació Francisco, a la basílica de Santa Clara, y de ahí fuera de las murallas, a media ladera, hasta la iglesita de San Damián.',
    tip: 'La plaza frente a la basílica de Santa Clara tiene unas vistas muy lindas del valle.',
    nombra: ['b:wd-osmn539477550', 'b:wd-Q810106', 'b:wd-Q793909'],
    hechos: [
      { dato: 'Desde la calle de las tiendas que sale de la plaza del Comune, unos pocos escalones llevan a una capillita diminuta donde, según la leyenda, nació san Francisco', fuente: 'wikivoyage:en:Assisi' },
      { dato: 'En la basílica de Santa Clara está el crucifijo original que, según se cuenta, le habló a san Francisco; la plaza de enfrente tiene unas vistas muy lindas del valle', fuente: 'wikivoyage:en:Assisi' },
      { dato: 'San Damián es una iglesita que queda fuera de las murallas, a mitad de la colina, y se llega por la puerta de la muralla que está cerca de la basílica de Santa Clara; según los biógrafos del santo, aquí Francisco recibió el mensaje de «reconstruir la iglesia»', fuente: 'wikivoyage:en:Assisi' },
    ],
    refs: ['Wikivoyage'],
  },
];
