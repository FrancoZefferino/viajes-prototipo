// Paseos a pie de Cascais. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados (no se aflojó ningún límite):
//  · Prolongar el paseo del Paredão hasta el Forte de São Teodósio da Cadaveira: los últimos 150 m van por pasos sin nombre, con rodeo 1,34 y un rulo; el paseo termina en el Forte de São Pedro.
//  · Anclar adentro de la Cidadela (Praça de Armas): el servicio de rutas daba una vuelta de unos 800 m por el fuerte; se ancla en las calles que la rodean.
//  · Terminar la caminata de la Boca do Inferno en el punto de OpenStreetMap de la roca (a 33 m del camino, aviso de ancla): termina en el mirador (osm:n2513790846), que está sobre el camino.
//  · Nombrar el Farol de Santa Marta: queda a unos 104 m de la traza (más de 100 m es aviso); no se nombra.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-cascais-praca-5-de-outubro-boca-do-inferno',
    nombre: 'Cascais: de la Praça 5 de Outubro a la Boca do Inferno',
    wiki: 'Boca do Inferno',
    anclas: ['osm:w1297793011@0.374', 'osm:w22874456@0.807', 'osm:w24005210@0.789', 'osm:w147322661@0.5', 'osm:w147322659@0.5', 'osm:w23824625@0.5', 'osm:w1073244167@0.5', 'osm:w23824628@0.8', 'osm:w23824628@0.722', 'osm:n2513790846'],
    desde: 'Praça 5 de Outubro', hasta: 'Boca do Inferno',
    desc: 'Entre la Praça 5 de Outubro y la Boca do Inferno, el paseo recorre la Avenida Rei Humberto II de Itália y pasa junto a la Cidadela, el fuerte que destaca en Cascais junto con la bahía, por el Palácio dos Condes de Castro Guimarães y por la Casa de Santa Maria, obra del arquitecto Raul Lino. La Boca do Inferno es famosa por el estruendo y la rociada que levanta el mar al chocar contra la roca en los días agitados.',
    tip: 'El Palácio dos Condes de Castro Guimarães se puede visitar y guarda una colección propia de más de veinticinco mil libros.',
    nombra: ['osm:w147322664', 'b:wd-Q17390148', 'osm:w23824625', 'b:wd-Q10344066', 'b:wd-osmw556173472', 'b:wd-osmw1452983198'],
    hechos: [
      { dato: 'Cascais está dominada por la bahía y por el imponente fuerte de la Cidadela', fuente: 'wikivoyage:en:Cascais' },
      { dato: 'La Casa de Santa Maria es una casa de estilo mediterráneo proyectada por el arquitecto portugués Raul Lino', fuente: 'wikivoyage:en:Cascais' },
      { dato: 'En la Boca do Inferno, cuando el mar está agitado, golpea la roca con un estruendo y levanta una espectacular nube de gotas', fuente: 'wikivoyage:en:Cascais' },
      { dato: 'El Palácio dos Condes de Castro Guimarães está abierto al público y exhibe su propia gran colección privada, con más de veinticinco mil libros', fuente: 'wikivoyage:en:Cascais' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-cascais-praia-da-rainha-paredao-sao-pedro',
    nombre: 'Cascais: de la Praia da Rainha al Forte de São Pedro por el Paredão',
    wiki: 'Fort of São Pedro',
    anclas: ['osm:w147322697@0.983', 'osm:w545544484@0.129', 'osm:w545544484@0.431', 'osm:w545544484@0.807', 'osm:w1138379604@0.47', 'osm:w495845273@0.5', 'osm:w495845276@0.654', 'osm:w495845276@0.835'],
    desde: 'Largo da Praia da Rainha', hasta: 'Forte de São Pedro',
    desc: 'Entre el Largo da Praia da Rainha y el Forte de São Pedro, el paseo pasa por el Palácio dos Duques de Loulé, recorre el Paredão y pasa por el Pontão do Tamariz.',
    tip: 'Quien recorra la explanada frente a la playa entre Cascais y Estoril pasará por muchos locales de playa donde comer y beber.',
    nombra: ['osm:w147322697', 'b:wd-osmw545625565', 'osm:w495845273', 'osm:w1454544680', 'b:wd-osmw183133732'],
    hechos: [
      { dato: 'Entre Cascais y Estoril se puede caminar por la explanada frente a la playa, entre muchos bares y restaurantes de playa', fuente: 'wikivoyage:en:Cascais' },
    ],
    refs: ['Wikivoyage'],
  },
];
