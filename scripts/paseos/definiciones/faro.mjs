// Paseos a pie de Faro. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: un segundo paseo por el puerto, la Rua de Santo António y los museos de la ciudad: de esos lugares en lo bajado solo hay
// nombres de OpenStreetMap, sin ningún hecho de Wikivoyage ni de Wikidata que el texto pueda contar, y por lo chico del casco antiguo recorrería
// casi el mismo suelo que el paseo de arriba (con un 40 % o más de solapamiento el generador lo rechaza); no se probó con el servicio de rutas.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-faro-porta-nova-igreja-carmo',
    nombre: 'Faro: de la Porta Nova a la Igreja do Carmo por el centro',
    wiki: 'Faro Cathedral',
    anclas: ['osm:w122996122@1', 'osm:w182976319@0.894', 'osm:w93610222@0.453', 'osm:w927364788@0.307', 'osm:w122996123@0.5', 'osm:w93542629@0.368', 'osm:w182993687@0.603'],
    desde: 'Porta Nova', hasta: 'Igreja do Carmo',
    desc: 'Entre la Porta Nova y la Igreja do Carmo, con la Capela dos Ossos, el paseo pasa por la Catedral de Faro, el Arco da Vila, el Jardim Manuel Bívar y la Igreja Matriz de São Pedro.',
    tip: 'La Capela dos Ossos, dentro de la Igreja do Carmo, está hecha casi por completo con huesos de un antiguo cementerio de monjes.',
    nombra: ['osm:n446488261', 'b:wd-Q648397', 'b:wd-Q11906389', 'osm:w182775845', 'osm:w182995375', 'osm:w295463814', 'b:wd-Q38857497'],
    hechos: [
      { dato: 'La Capela dos Ossos está dentro de la Igreja do Carmo y está hecha casi por completo con huesos tomados de un antiguo cementerio de monjes (artículo, Bone Chapel: «Capela dos Ossos (inside Igreja do Carmo)»; «almost completely made of bones taken from a former monk graveyard»)', fuente: 'wikivoyage:en:Faro' },
    ],
    refs: ['Wikivoyage'],
  },
];
