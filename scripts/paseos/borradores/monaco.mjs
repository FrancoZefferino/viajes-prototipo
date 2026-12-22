// Paseos a pie de Mónaco (v58.44). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-monaco-rampe-roca-oceanografico',
    nombre: 'Subida a la Roca hasta el Museo Oceanográfico',
    wiki: 'Prince\'s Palace of Monaco',
    anclas: ['osm:w168897628@0.05', 'osm:w168897628@0.6', 'osm:w1089844297@0.5', 'osm:w4227155@0.432', 'osm:w167625726@0', 'osm:w850261577@1', 'osm:w168890944@0.893', 'osm:w158007917@0.555'],
    desde: 'Place d\'Armes', hasta: 'Museo Oceanográfico',
    desc: 'Entre la Place d\'Armes y el Museo Oceanográfico: las escaleras de la Rampe Major hasta la Roca, el palacio del príncipe, la catedral y los jardines Saint-Martin.',
    tip: 'Desde el palacio del príncipe hay una vista amplísima sobre el puerto y Montecarlo.',
    nombra: ['osm:w4227203', 'osm:w168897628@0.6', 'b:wd-Q1164788', 'b:wd-Q667450', 'b:wd-Q16900477', 'b:wd-Q851527'],
    hechos: [
      { dato: 'El palacio del príncipe, en el viejo Monaco-Ville, ofrece una vista panorámica del puerto y de Montecarlo', fuente: 'wikivoyage:en:Monaco' },
      { dato: 'Monaco-Ville, «la Roca», conserva el trazado de pueblo medieval, casi todo peatonal', fuente: 'wikivoyage:en:Monaco' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-monaco-santa-devota-casino-jardin-japones',
    nombre: 'De Santa Devota al casino y el jardín japonés',
    wiki: 'Japanese Garden, Monaco',
    anclas: ['osm:w334361297@0.779', 'osm:w808387086@0.878', 'osm:w1202451511@0.885'],
    desde: 'Santa Devota', hasta: 'Jardín japonés',
    desc: 'Entre la capilla de Santa Devota y el jardín japonés: la subida a Montecarlo, la plaza del Casino, con la ópera, y la bajada hacia la costa.',
    tip: 'El Casino de Montecarlo comparte edificio con la Ópera de Mónaco y las oficinas de los Ballets de Montecarlo.',
    nombra: ['b:wd-Q584191', 'b:wd-osmn4416197079', 'b:wd-Q1577048', 'b:wd-Q15229360'],
    hechos: [
      { dato: 'El complejo del Casino de Montecarlo incluye el casino, la Ópera de Mónaco y las oficinas de los Ballets de Montecarlo', fuente: 'wikivoyage:en:Monaco' },
    ],
    refs: ['Wikivoyage'],
  },
];
