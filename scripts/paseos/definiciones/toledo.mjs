// Paseos a pie de Toledo (v58.26). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-toledo-catedral-juderia',
    nombre: 'Toledo: de la Catedral a la judería y San Juan de los Reyes',
    wiki: 'Toledo Cathedral',
    anclas: ['b:wd-Q1123180', 'b:wd-Q5116861', 'b:wd-Q3139146', 'b:wd-Q1811506', 'b:wd-Q1568115', 'b:wd-Q1289106'],
    desde: 'Catedral de Toledo', hasta: 'San Juan de los Reyes',
    desc: 'De la Catedral hacia el oeste por el barrio judío: la iglesia del Salvador, Santo Tomé con su cuadro de El Greco, las dos sinagogas y el monasterio de San Juan de los Reyes.',
    tip: 'Conviene dejar tiempo para el tramo del barrio judío: las dos sinagogas y San Juan de los Reyes quedan muy cerca unas de otras.',
    nombra: ['b:wd-Q1123180', 'b:wd-Q5116861', 'b:wd-Q3139146', 'b:wd-Q1811506', 'b:wd-Q1568115', 'b:wd-Q1289106'],
    hechos: [
      { dato: 'La Catedral está en lo alto de la colina y es engañosamente grande; detrás del altar mayor tiene el Transparente, barroco, y una galería con obras de Rafael, Rubens, Goya, Tiziano y El Greco', fuente: 'wikivoyage:en:Toledo' },
      { dato: 'La iglesia del Salvador, como el Cristo de la Luz, es una mezquita convertida en iglesia, pero su arquitectura es más variada: mezcla elementos mudéjares, visigodos y romanos', fuente: 'wikivoyage:en:Toledo' },
      { dato: 'Santo Tomé guarda El entierro del conde de Orgaz, una de las obras más famosas y reconocidas de El Greco', fuente: 'wikivoyage:en:Toledo' },
      { dato: 'Santa María la Blanca es una de las tres sinagogas que quedan en España de antes de la expulsión de los judíos en el siglo XVI; dos de ellas están en Toledo y la tercera en Córdoba', fuente: 'wikivoyage:en:Toledo' },
      { dato: 'San Juan de los Reyes es una iglesia del siglo XVI en el barrio judío que mandaron construir Fernando e Isabel para guardar sus tumbas; tras la conquista de Granada decidieron que los enterraran en esa ciudad', fuente: 'wikivoyage:en:Toledo' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-toledo-bisagra-cristo-de-la-luz-alcazar',
    nombre: 'Toledo: de las puertas de Bisagra al Alcázar',
    wiki: 'Alcázar of Toledo',
    anclas: ['b:wd-Q7258531', 'b:wd-Q1112621', 'b:wd-Q1112601', 'b:wd-Q1324080', 'b:wd-Q2884002', 'osm:w264243877@0.037'],
    desde: 'Puerta Antigua de Bisagra', hasta: 'Alcázar de Toledo',
    desc: 'Se empieza en la Puerta Antigua de Bisagra y se pasa por la Puerta Nueva; luego vienen la Puerta del Sol y la antigua mezquita del Cristo de la Luz, y se sigue por la plaza de Zocodover hasta el pie del Alcázar, el gran edificio cuadrado del casco.',
    tip: 'El Cristo de la Luz es pequeño: se visita rápido, y queda justo al lado de la Puerta del Sol.',
    nombra: ['b:wd-Q7258531', 'b:wd-Q1112621', 'b:wd-Q1112601', 'b:wd-Q1324080', 'b:wd-Q2884002', 'b:wd-Q1326589'],
    hechos: [
      { dato: 'El Cristo de la Luz se construyó hace unos mil años como una pequeña mezquita y unos doscientos años después se convirtió en iglesia; su arquitectura es sobre todo mudéjar y conserva pinturas cristianas tempranas en los muros', fuente: 'wikivoyage:en:Toledo' },
      { dato: 'El Alcázar es un gran edificio cuadrado; su origen se remonta a un campamento romano del siglo III, y los musulmanes levantaron allí una fortaleza que Alfonso VI y Alfonso X transformaron en el primer Alcázar', fuente: 'wikivoyage:en:Toledo' },
    ],
    refs: ['Wikivoyage'],
  },
];
