// Paseos a pie de Lagos. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: (1) el paseo por la marina y la ribera del Bensafrim: en lo bajado no hay una calle ni un camino con nombre que lo sostenga
// (solo tramos sin nombre) y lo que cuenta Wikivoyage de la marina son excursiones en barco, que el texto no puede mencionar; (2) un paseo por las
// playas, Meia Praia o Monte Molião: quedan fuera del casco antiguo, a más de 1 km entre anclas, y de esos lugares solo hay nombres de Wikidata, sin
// un hecho que se pueda contar; (3) el sendero del borde del acantilado junto a la Ponta da Piedade: Wikivoyage lo describe con un poste
// sin nombre y avisa que puede ser peligroso, y en lo bajado no hay un camino con nombre que lo una al resto, así que no se probó con el servicio de rutas; (4) una variante de la Ponta da Piedade que terminaba en el edificio del faro: el último tramo daba un rodeo
// de 1,6 (falla, tope 1,5) y dejaba un lugar nombrado a 125 m de la traza; se terminó en el mirador.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-lagos-capela-ossos-forte-bandeira',
    nombre: 'Lagos: de la Capela dos Ossos al Forte da Ponta da Bandeira',
    wiki: 'Fort of Ponta da Bandeira',
    anclas: ['osm:w64182659@0.38', 'osm:w61952227@0', 'osm:w466391797@0.5', 'osm:w466341522@0.171', 'osm:w93264430@0', 'osm:w1517324537@1', 'osm:n851554517', 'osm:w93107066@0.349'],
    desde: 'Capela dos Ossos', hasta: 'Forte da Ponta da Bandeira',
    desc: 'Entre la Capela dos Ossos, una pequeña capilla de huesos, y el Forte da Ponta da Bandeira, antigua fortificación que controlaba la entrada del puerto, el paseo pasa por el Mercado Municipal, la Praça Gil Eannes, la Igreja de Santo António, el Museu de Lagos Doutor José Formosinho, la puerta de São Gonçalo y el Antigo Mercado dos Escravos, con un pequeño museo sobre la esclavitud.',
    tip: 'La Capela dos Ossos es una de varias capillas de huesos del Algarve; hay otras en Faro y en Alcantarilha.',
    nombra: ['osm:w1564511525', 'osm:n3087567321', 'osm:w1512595018', 'osm:w96585011', 'b:wd-Q5994200', 'b:wd-osmn4230513320', 'osm:n851554517', 'b:wd-Q10283735'],
    hechos: [
      { dato: 'El Forte da Ponta da Bandeira es una antigua fortificación costera que controlaba la entrada del puerto de Lagos (artículo: «Coastal fortification to control the entrance to the port»; «The old fortress at the port entrance»)', fuente: 'wikivoyage:en:Lagos (Portugal)' },
      { dato: 'La Capela dos Ossos de Lagos es una pequeña capilla de huesos, una de varias del Algarve (otras en Faro y Alcantarilha) (artículo, Bone Chapel (Capela dos Ossos): «There is a small bone chapel on the side of this church, and one of several in the Algarve region (others at Faro and Alcantarilha)»)', fuente: 'wikivoyage:en:Lagos (Portugal)' },
      { dato: 'El Antigo Mercado dos Escravos, en la Rua da Senhora da Graça, tiene un pequeño museo sobre la esclavitud (artículo, Mercado de Escravos, R. da Sra. da Graça 26: «A tiny museum of slavery inside a historical building»)', fuente: 'wikivoyage:en:Lagos (Portugal)' },
      { dato: 'La puerta de São Gonçalo es una puerta de la ciudad', fuente: 'osm:n851554517' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-lagos-praia-dona-ana-ponta-piedade',
    nombre: 'Lagos: de la Praia Dona Ana a la Ponta da Piedade',
    wiki: 'Ponta da Piedade',
    anclas: ['osm:w29344042@0.901', 'osm:w1265782434@0', 'osm:w1305100575@0.5', 'osm:w1495637283@0.5', 'osm:w815947690@1', 'osm:n790970296'],
    desde: 'Praia Dona Ana', hasta: 'Miradouro da Ponta da Piedade',
    desc: 'Entre la Praia Dona Ana y el Miradouro da Ponta da Piedade, el paseo recorre la Estrada da Ponta da Piedade y pasa por el Farol de Ponta da Piedade, en la costa de acantilados de Lagos.',
    tip: 'Hay varios senderos bonitos por lo alto de los acantilados; quien los recorra debe saber que tal vez no sean seguros.',
    nombra: ['osm:n1904336139', 'osm:w94834690', 'osm:n790970296', 'osm:w815947690'],
    hechos: [
      { dato: 'Lagos está dominada por acantilados de piedra caliza y arenisca (artículo: «dominated by up to 50 metre high limestone and sandstone cliffs»)', fuente: 'wikivoyage:en:Lagos (Portugal)' },
      { dato: 'La Ponta da Piedade es un lugar con un faro (artículo: «Ponta da Piedade is a beautiful spot with a nice lighthouse»)', fuente: 'wikivoyage:en:Lagos (Portugal)' },
      { dato: 'Hay varios paseos bonitos, aunque quizá peligrosos, por lo alto de los acantilados (artículo: «a number of beautiful, although perhaps dangerous, walks along the top of the cliffs»)', fuente: 'wikivoyage:en:Lagos (Portugal)' },
    ],
    refs: ['Wikivoyage'],
  },
];
