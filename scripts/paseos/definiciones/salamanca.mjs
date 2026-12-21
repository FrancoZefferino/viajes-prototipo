// Paseos a pie de Salamanca (v58.26). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-salamanca-plaza-mayor-catedrales-puente-romano',
    nombre: 'Salamanca: de la Plaza Mayor a las Catedrales y el Puente Romano',
    wiki: 'Plaza Mayor, Salamanca',
    anclas: ['b:wd-Q1561555', 'b:wd-Q1046564', 'osm:w48657776', 'b:wd-Q5839387', 'b:wd-Q6091642'],
    desde: 'Plaza Mayor de Salamanca', hasta: 'Puente romano de Salamanca',
    desc: 'De la Plaza Mayor a la Casa de las Conchas y la Clerecía, que se miran de frente, y a las dos Catedrales; después, las Escuelas Mayores de la universidad y, por el sur, el Puente Romano sobre el Tormes.',
    tip: 'La fachada de la universidad tiene una rana escondida entre sus adornos: vale la pena buscarla.',
    nombra: ['b:wd-Q1561555', 'b:wd-Q1046564', 'b:wd-Q5912788', 'b:wd-Q2462558', 'b:wd-Q3047420', 'b:wd-Q5839387', 'b:wd-Q6091642'],
    hechos: [
      { dato: 'La Plaza Mayor se trazó entre 1730 y 1755 y tiene placas de monarcas y nobles', fuente: 'wikivoyage:en:Salamanca' },
      { dato: 'La Casa de las Conchas se construyó entre 1493 y 1517 para Rodrigo Arias de Maldonado, caballero de la Orden de Santiago, cuyo símbolo es la concha; su fachada está tallada con 350 conchas de piedra', fuente: 'wikivoyage:en:Salamanca' },
      { dato: 'La Clerecía está frente a la Casa de las Conchas; fue un colegio jesuita y hoy forma parte de la Universidad Pontificia, fundada en 1940', fuente: 'wikivoyage:en:Salamanca' },
      { dato: 'Las dos Catedrales están unidas: la Nueva se levantó entre los siglos XVI y XVIII y su interior es barroco y churrigueresco; la Vieja es del siglo XII, sobre todo románica, con muchos frescos', fuente: 'wikivoyage:en:Salamanca' },
      { dato: 'La universidad se constituyó en 1254; de sus salas se destacan la biblioteca, la escalera grande y el aula de Fray Luis de León', fuente: 'wikivoyage:en:Salamanca' },
      { dato: 'El Puente Romano cruza el Tormes y se construyó probablemente en el siglo I a. C.; el tramo norte, cercano a la ciudad, parece el más antiguo, mientras que el tramo sur, dañado por las crecidas, es medieval', fuente: 'wikivoyage:en:Salamanca' },
    ],
    refs: ['Wikivoyage'],
  },
];
