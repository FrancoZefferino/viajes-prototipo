// Paseos a pie de Évora. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: la Universidade (Colégio do Espírito Santo) como principio del primer paseo (entre el Largo dos Colegiais y la Sé el recorrido
// mide 1,59 veces la línea recta, porque las calles dan la vuelta por el Largo de São Miguel y la Rua da Freiria de Cima); el Palácio de Dom Manuel y el
// Jardim Público como final (el palacio queda a unos 113 m de la Rua da República y los caminos del jardín no tienen nombre en lo bajado); el Percurso da Água
// de Prata (3,9 km en pleno campo, lejos del casco histórico; el segundo paseo usa solo su primer tramo, junto a la ciudad).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-evora-templo-se-giraldo-sao-francisco',
    nombre: 'Évora: del Paço dos Duques de Cadaval a la Rua da República',
    wiki: 'Roman Temple of Évora',
    anclas: ['osm:w194705396@0.654', 'osm:w162269430@0.649', 'osm:w162562570@0.5', 'osm:w301153761@0.5', 'osm:w298149958@0.5', 'osm:w154409863@0.5', 'osm:w27775494@0.1'],
    desde: 'Paço dos Duques de Cadaval', hasta: 'Rua da República',
    desc: 'Entre el Paço dos Duques de Cadaval, palacio con elementos manuelinos y moriscos, y la Rua da República, el paseo pasa por el Templo romano, uno de los monumentos más conocidos de Évora; por la Sé de Évora, catedral gótica; por la Rua 5 de Outubro, peatonal, que une la Sé con la Praça do Giraldo, y por la Igreja de São Francisco, con la Capela dos Ossos.',
    tip: 'El Templo romano se conservó porque quedó incorporado a una construcción medieval.',
    nombra: ['b:wd-Q7126267', 'b:wd-Q737441', 'b:wd-Q650037', 'osm:w298149958', 'osm:w221910079', 'b:wd-Q1085296', 'b:wd-Q2561983', 'osm:w154409863'],
    hechos: [
      { dato: 'El palacio de los Duques de Cadaval incluye elementos arquitectónicos manuelinos y moriscos', fuente: 'wikivoyage:en:Évora' },
      { dato: 'El Templo romano es el monumento más famoso de Évora', fuente: 'wikivoyage:en:Évora' },
      { dato: 'El Templo romano sobrevivió a la destrucción porque quedó incorporado a una construcción medieval', fuente: 'wikivoyage:en:Évora' },
      { dato: 'La Sé es uno de los monumentos góticos más importantes de Portugal', fuente: 'wikivoyage:en:Évora' },
      { dato: 'La Rua 5 de Outubro va de la Praça do Giraldo a la Sé y es una calle peatonal con varias tiendas pequeñas', fuente: 'wikivoyage:en:Évora' },
      { dato: 'La Igreja de São Francisco tiene muchas capillas barrocas, entre ellas la Capela dos Ossos, totalmente cubierta de huesos humanos', fuente: 'wikivoyage:en:Évora' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-evora-giraldo-aqueduto-agua-de-prata',
    nombre: 'Évora: de la Praça do Giraldo al Aqueduto da Água de Prata',
    wiki: 'Água de Prata Aqueduct',
    anclas: ['osm:w808910963@0.5', 'osm:w365212941@0.5', 'osm:w48296905@1', 'osm:w78337900@1', 'osm:w78337900@0.5', 'osm:w78337900@0.05', 'osm:w499205915@0.5', 'osm:w548907480@0.5'],
    desde: 'Praça do Giraldo', hasta: 'Aqueduto da Água de Prata',
    desc: 'Entre la Praça do Giraldo, hasta donde llegaba el acueducto, y los arcos del Aqueduto da Água de Prata, el paseo pasa por la Rua João de Deus, la Rua do Cano y la Porta da Lagoa, una de las puertas de la ciudad, y por ciclovías sin nombre, en un sendero de caminata junto al acueducto. En la zona de la Rua do Salvador, la Travessa das Nunes y la Rua do Cano hay casas, tiendas y cafés construidos entre los arcos.',
    tip: 'El acueducto lo proyectó Francisco de Arruda, el arquitecto militar que antes había diseñado la Torre de Belém.',
    nombra: ['osm:w221910079', 'osm:w365212941', 'osm:w48296905', 'osm:w48296915', 'osm:w78337900', 'osm:n5310712504', 'b:wd-Q8187810'],
    hechos: [
      { dato: 'El acueducto se prolongaba hasta la Praça do Giraldo y atravesaba la ciudad', fuente: 'wikivoyage:en:Évora' },
      { dato: 'Entre los arcos del acueducto se construyeron casas, tiendas y cafés, por ejemplo en la zona de la Rua do Cano, la Travessa das Nunes y la Rua do Salvador', fuente: 'wikivoyage:en:Évora' },
      { dato: 'El acueducto lo diseñó el arquitecto militar Francisco de Arruda, que antes había diseñado la Torre de Belém ("Designed by military architect Francisco de Arruda (who previously designed the Belém Tower")', fuente: 'wikivoyage:en:Évora' },
      { dato: 'La Porta da Lagoa es una puerta de la ciudad (historic=city_gate)', fuente: 'osm:n5310712504' },
      { dato: 'Un tramo del recorrido es una ciclovía de hormigón sin nombre (highway=cycleway)', fuente: 'osm:w499205915' },
      { dato: 'Otro tramo del recorrido es una ciclovía sin nombre (highway=cycleway)', fuente: 'osm:w548907480' },
      { dato: 'Las dos ciclovías forman parte del sendero de caminata Percurso da Água de Prata, también llamado Trilho do Aqueduto Água de Prata (route=hiking en OpenStreetMap)', fuente: 'osm:r17932646' },
    ],
    refs: ['Wikivoyage'],
  },
];
