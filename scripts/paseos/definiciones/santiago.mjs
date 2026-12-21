// Paseos a pie de Santiago de Compostela (v58.26). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: el convento de Santa Clara (queda en un fondo de saco y el recorrido retrocede un 18 %; sin un trazado propio que lo justifique).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-santiago-obradoiro-catedral-quintana',
    nombre: 'Santiago: del Obradoiro a la Catedral, Praterías y la Quintana',
    wiki: 'Santiago de Compostela Cathedral',
    anclas: ['b:wd-Q155443', 'b:wd-Q7638209', 'b:wd-Q31281632', 'b:wd-Q12398104', 'b:wd-Q18464845'],
    desde: 'Hostal dos Reis Católicos', hasta: 'Iglesia de la Compañía',
    desc: 'Del Hostal dos Reis Católicos a la plaza del Obradoiro y la Catedral, por Praterías y su fuente de los Caballos hasta la plaza de la Quintana, y de ahí a la iglesia de la Compañía.',
    tip: 'Praterías ofrece una buena vista de la Catedral; las bocas de su fuente son caballos.',
    nombra: ['b:wd-Q155443', 'b:wd-Q7638209', 'b:wd-Q205136', 'b:wd-Q31281632', 'b:wd-Q12398104', 'b:wd-Q18464845'],
    hechos: [
      { dato: 'El Hostal dos Reis Católicos, plateresco, en el lado norte de la plaza del Obradoiro, alojaba a los peregrinos y hoy es un parador', fuente: 'wikivoyage:en:Santiago de Compostela' },
      { dato: 'La plaza del Obradoiro debe su nombre al taller de sus canteros; a un lado del Pórtico de la Gloria está el Palacio de Gelmírez y al otro el museo de la catedral', fuente: 'wikivoyage:en:Santiago de Compostela' },
      { dato: 'La Catedral se empezó en 1075 y se consagró en 1211; es sobre todo románica, pero la fachada del Obradoiro es barroca del siglo XVIII, con un par de torres; la cripta bajo el altar mayor guarda el supuesto sepulcro de Santiago', fuente: 'wikivoyage:en:Santiago de Compostela' },
      { dato: 'La parte baja de la plaza de la Quintana fue cementerio hasta 1611 y todavía se la llama Quintana de Mortos; unas escaleras llevan a la Quintana de Vivos, más pequeña', fuente: 'wikivoyage:en:Santiago de Compostela' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-santiago-san-martino-bonaval-cgac',
    nombre: 'Santiago: de la Quintana a Bonaval y el CGAC',
    wiki: 'Centro Galego de Arte Contemporánea',
    anclas: ['b:wd-Q12398104', 'osm:w39253861', 'b:wd-Q2889253', 'b:wd-Q3397844'],
    desde: 'Plaza de la Quintana', hasta: 'Centro Galego de Arte Contemporánea',
    desc: 'De la plaza de la Quintana, junto a la Catedral, por el monasterio de San Martiño Pinario a Santo Domingo de Bonaval, con el Museo do Pobo Galego, y de ahí al Centro Galego de Arte Contemporánea.',
    tip: 'Santo Domingo de Bonaval queda sobre una colina, fuera de las antiguas murallas de la ciudad, junto al camino de peregrinación.',
    nombra: ['b:wd-Q12398104', 'b:wd-Q3398340', 'b:wd-Q2889253', 'b:wd-Q3089563', 'b:wd-Q3397844'],
    hechos: [
      { dato: 'San Martiño Pinario es un monasterio benedictino reconstruido en el siglo XVI y cerrado en el XIX; después fue seminario y museo, y también tiene un hotel sencillo', fuente: 'wikivoyage:en:Santiago de Compostela' },
      { dato: 'El Museo do Pobo Galego está en el antiguo convento de Santo Domingo de Bonaval, sobre una colina fuera de las antiguas murallas y junto al camino de peregrinación; en el cementerio del convento están enterradas varias figuras gallegas, y es famoso por su escalera triple helicoidal, obra de Domingo de Andrade', fuente: 'wikivoyage:en:Santiago de Compostela' },
      { dato: 'El Centro Galego de Arte Contemporánea lo diseñó el arquitecto portugués Álvaro Siza y muestra exposiciones temporales de arte contemporáneo gallego e internacional', fuente: 'wikivoyage:en:Santiago de Compostela' },
    ],
    refs: ['Wikivoyage'],
  },
];
