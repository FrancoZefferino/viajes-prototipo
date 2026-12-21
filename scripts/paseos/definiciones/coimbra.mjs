// Paseos a pie de Coímbra. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: la Baixa sola (Largo da Portagem, Rua Ferreira Borges, Porta Férrea: 0,60 km, menos del mínimo); la subida a Santa Clara-a-Nova por la
// Calçada de Santa Isabel (entre la Rua António Augusto Gonçalves y la Travessa de Santa Isabel el recorrido mide 1,93 veces la línea recta); el paseo por la orilla
// del Mondego (el Parque Verde tiene caminos sin nombre, que lo bajado no trae); el Jardim Botânico y el Aqueduto de São Sebastião (sin calles con nombre que los unan a la Alta).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-coimbra-santa-cruz-se-velha-universidade',
    nombre: 'Coímbra: de Santa Cruz a la Universidade por la Sé Velha',
    wiki: 'University of Coimbra',
    anclas: ['osm:w223287108@0.5', 'osm:w1432675965@0.5', 'osm:w15228018@0.5', 'osm:w1165517465@0.5', 'osm:w121298533@0.5', 'osm:w1128379641@0.5', 'osm:w411360582@0.5', 'osm:w44624620@0.5', 'osm:w266491531@0.5', 'osm:n3496226629', 'osm:n2117270107'],
    desde: 'Mosteiro de Santa Cruz', hasta: 'Universidade de Coimbra',
    desc: 'Entre el Mosteiro de Santa Cruz, donde están enterrados los dos primeros reyes de Portugal, y la Universidade de Coimbra, el paseo pasa por el Arco de Almedina, la Rua de Quebra-Costas, la Sé Velha, catedral románica, el Museu Machado de Castro, antiguo palacio del obispo de Coímbra, y la Porta Férrea.',
    tip: 'En la Biblioteca Joanina, dentro de la universidad, se destacan la decoración de maderas tropicales y la de los techos.',
    nombra: ['b:wd-Q2499524', 'osm:w121298535', 'osm:w1128379641', 'b:wd-Q2351947', 'b:wd-Q6974439', 'osm:n3496226629', 'wd:Q368643', 'b:wd-osmw51293313'],
    hechos: [
      { dato: 'En el Mosteiro de Santa Cruz, monumento nacional, están enterrados Afonso Henriques y Sancho I, los dos primeros reyes de Portugal', fuente: 'wikivoyage:en:Coimbra' },
      { dato: 'La Sé Velha es una catedral románica', fuente: 'wikivoyage:en:Coimbra' },
      { dato: 'El edificio del Museu Machado de Castro fue el palacio del obispo de Coímbra', fuente: 'wikivoyage:en:Coimbra' },
      { dato: 'La Biblioteca Joanina es uno de los edificios del campus de la Universidade de Coimbra', fuente: 'wikivoyage:en:Coimbra' },
      { dato: 'La decoración de la Biblioteca Joanina está hecha con maderas tropicales y también se destaca la de sus techos', fuente: 'wikivoyage:es:Coímbra' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-coimbra-ponte-santa-clara-pequenitos',
    nombre: 'Coímbra: de la Rua Ferreira Borges a Portugal dos Pequenitos',
    wiki: 'Monastery of Santa Clara-a-Velha',
    anclas: ['osm:w122702013@0.8', 'osm:w122702013@0.3', 'osm:w781938394@0.5', 'osm:w20001256@0.5', 'osm:w114451936@0.7', 'osm:w17737018@0.226'],
    desde: 'Rua Ferreira Borges', hasta: 'Portugal dos Pequenitos',
    desc: 'Entre la Rua Ferreira Borges y Portugal dos Pequenitos, el paseo pasa por el Largo da Portagem y la Ponte de Santa Clara y, en la otra orilla del río Mondego, por la Praça das Cortes de Coimbra y el Mosteiro de Santa Clara-a-Velha, monasterio gótico junto al río.',
    tip: 'Portugal dos Pequenitos reúne reproducciones de monumentos y pueblos portugueses a escala infantil.',
    nombra: ['osm:w122702013', 'osm:w781938394', 'osm:w20001256', 'osm:w691448619', 'b:wd-Q66942037', 'b:wd-Q2669590'],
    hechos: [
      { dato: 'Santa Clara está al otro lado del río Mondego', fuente: 'wikivoyage:en:Coimbra' },
      { dato: 'El Mosteiro de Santa Clara-a-Velha es un monasterio gótico a orillas del río Mondego', fuente: 'wikivoyage:en:Coimbra' },
      { dato: 'Portugal dos Pequenitos es un parque temático con reproducciones de tamaño infantil de monumentos y pueblos portugueses, entre ellas piezas de la propia Coímbra', fuente: 'wikivoyage:en:Coimbra' },
    ],
    refs: ['Wikivoyage'],
  },
];
