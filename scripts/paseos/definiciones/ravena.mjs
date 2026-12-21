// Paseos a pie de Rávena (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-ravena-san-vital-dante',
    nombre: 'De San Vital a la tumba de Dante, entre mosaicos',
    wiki: 'Basilica of San Vitale',
    anclas: ['b:wd-Q721817', 'b:wd-Q644288', 'osm:w30201685', 'b:wd-Q1256487', 'b:wd-Q1138006'],
    desde: 'Basílica de San Vital', hasta: 'Tumba de Dante',
    desc: 'Un paseo por la Rávena bizantina: de la basílica de San Vital y el Mausoleo de Gala Placidia a la Domus dei Tappeti di Pietra, el Baptisterio Neoniano y la capilla arzobispal, hasta la tumba de Dante junto a la basílica de San Francesco.',
    tip: 'Los monumentos de San Vital, Gala Placidia, el baptisterio y la capilla arzobispal son pequeños y están muy cerca unos de otros: conviene mirarlos con calma, uno por uno.',
    nombra: ['b:wd-Q721817', 'b:wd-Q644288', 'b:wd-osmn4031165344', 'b:wd-Q1256487', 'b:wd-Q600062', 'b:wd-Q1138006', 'b:wd-Q959119'],
    hechos: [
      { dato: 'La basílica de San Vital tiene mosaicos por todas partes; se construyó en el año 547 y se la considera un monumento mayor de la historia del arte occidental', fuente: 'wikivoyage:en:Ravenna' },
      { dato: 'El Mausoleo de Gala Placidia es una pequeña construcción en forma de cruz con tres sarcófagos; Gala Placidia, que murió en el año 450, fue una de las mujeres más poderosas de la historia', fuente: 'wikivoyage:en:Ravenna' },
      { dato: 'La Domus dei Tappeti di Pietra es una casa de catorce habitaciones y tres patios que se excavó a comienzos de los años noventa; sus pisos subterráneos están cubiertos de mosaicos de colores, y de ahí el nombre de «alfombras de piedra»', fuente: 'wikivoyage:en:Ravenna' },
      { dato: 'El Baptisterio Neoniano, construido hacia el año 430, es el edificio más antiguo de Rávena', fuente: 'wikivoyage:en:Ravenna' },
      { dato: 'La capilla arzobispal es de comienzos del siglo VI y la única capilla arzobispal que conservó su aspecto original; está en el edificio que aloja el museo arzobispal', fuente: 'wikivoyage:en:Ravenna' },
      { dato: 'Junto a la basílica de San Francesco, levantada entre los siglos X y XI y con una cripta que está siempre inundada de agua, se encuentra la tumba de Dante Alighieri, a la izquierda de la fachada', fuente: 'wikivoyage:en:Ravenna' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-ravena-apolinar-teodorico',
    nombre: 'Los mosaicos arrianos y San Apolinar Nuovo',
    wiki: "Basilica of Sant'Apollinare Nuovo",
    anclas: ['b:wd-Q1449217', 'b:wd-Q1139330', 'osm:w956045398@0.46', 'b:wd-Q747427', 'osm:w24559876@0.67', 'b:wd-Q832278', 'b:wd-Q1521593', 'osm:w389249405@0.487'],
    desde: 'Baptisterio Arriano', hasta: 'Santa María in Porto',
    desc: 'El lado este del centro de Rávena, donde reinó Teodorico: del Baptisterio Arriano y la iglesia del Espíritu Santo a San Juan Evangelista, la basílica de San Apolinar Nuovo, las ruinas del Palacio de Teodorico y la barroca Santa María in Porto.',
    tip: 'La basílica de San Apolinar Nuovo es la parada más importante de este lado de la ciudad: sus mosaicos justifican quedarse un buen rato.',
    nombra: ['b:wd-Q1449217', 'b:wd-Q1139330', 'b:wd-Q747427', 'b:wd-Q832278', 'b:wd-Q1521593', 'b:wd-Q3635774'],
    hechos: [
      { dato: 'El Baptisterio Arriano lo hizo construir el rey ostrogodo Teodorico el Grande entre fines del siglo V y comienzos del VI', fuente: 'wikivoyage:en:Ravenna' },
      { dato: 'La iglesia del Espíritu Santo se levantó en el siglo VI como catedral arriana; la transformaron mucho desde entonces y hoy muestra una fachada barroca', fuente: 'wikivoyage:en:Ravenna' },
      { dato: 'La iglesia de San Juan Evangelista la construyó en el siglo V la princesa imperial romana Gala Placidia; estuvo decorada con mosaicos, pero casi ninguno se conservó', fuente: 'wikivoyage:en:Ravenna' },
      { dato: 'La basílica de San Apolinar Nuovo es del siglo VI y tiene unos mosaicos extraordinarios', fuente: 'wikivoyage:en:Ravenna' },
      { dato: 'Las ruinas conocidas como Palacio de Teodorico fueron una entrada a una antigua iglesia; en 1923 se instalaron allí pisos de mosaico procedentes de las excavaciones del palacio propiamente dicho', fuente: 'wikivoyage:en:Ravenna' },
      { dato: 'Santa María in Porto es una iglesia barroca con una rica fachada del siglo XVIII', fuente: 'wikivoyage:en:Ravenna' },
    ],
    refs: ['Wikivoyage'],
  },
];
