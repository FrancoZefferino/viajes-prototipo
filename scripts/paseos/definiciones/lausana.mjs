// Paseos a pie de Lausana. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: Sauvabelin y la Fondation de l'Hermitage (senderos de bosque sin nombre en los datos y subida fuerte);
// de Ouchy al Museo Olímpico (el servicio de rutas da un rodeo de 1,6 entre el puerto y el Vieux-Port y de 1,5 en el tramo final hacia el museo: supera el máximo de 1,5).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-lausana-casco-antiguo-catedral',
    nombre: 'Lausana: de la estación a la catedral y al Château Saint-Maire',
    wiki: 'Lausanne Cathedral',
    anclas: ['osm:w1551304479@0.5', 'osm:w1282103977@1', 'osm:w1330192748@1', 'osm:w86932035@0', 'osm:w5119067@1', 'osm:w5119065@0', 'osm:w5119065@1', 'osm:w44176028@0', 'osm:w302056840@0', 'osm:w126620677@1', 'osm:w5119071@0.33', 'osm:w5119071@1'],
    desde: 'Estación de Lausana', hasta: 'Château Saint-Maire',
    desc: 'Entre la estación de Lausana y el Château Saint-Maire, el paseo pasa por la Rue du Petit-Chêne, la Place Saint-François, la Place de la Palud y el Hôtel de ville, los Escaliers du Marché, una escalera de madera con techo, y la catedral, en lo alto de la Cité.',
    tip: 'La plaza de la catedral ofrece una vista de la ciudad; desde la torre la vista es más amplia.',
    nombra: ['wd:Q669678', 'osm:w86932035', 'osm:r4058624', 'b:wd-Q3146152', 'osm:w23395578', 'b:wd-Q669544', 'b:wd-Q688912'],
    hechos: [
      { dato: 'Los Escaliers du Marché son una escalera de madera con techo', fuente: 'osm:w23395578' },
      { dato: 'La catedral está en lo alto del casco antiguo, en la colina de la Cité, la parte más antigua de la ciudad vieja, donde también está el castillo', fuente: 'wikivoyage:en:Lausanne' },
      { dato: 'La pequeña plaza exterior de la catedral ofrece una vista de la ciudad, y desde la torre la vista es más amplia', fuente: 'wikivoyage:en:Lausanne' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-lausana-ouchy-quai-de-belgique',
    nombre: 'Lausana: por la ribera de Ouchy, del castillo a la Tour Haldimand',
    wiki: 'Château d\'Ouchy',
    anclas: ['osm:w338773145@0.626', 'osm:w72442950@0', 'osm:w72442950@0.3', 'osm:w72442950@0.6', 'osm:w72442950@0.944'],
    desde: 'Château d\'Ouchy', hasta: 'Tour Haldimand',
    desc: 'Entre el Château d\'Ouchy, un castillo convertido en hotel, y las ruinas de la Tour Haldimand, el paseo recorre el Quai de Belgique, la ribera peatonal del lago Lemán en Ouchy, antiguo pueblo de pescadores que se sumó a Lausana como puerto.',
    tip: 'Desde la ribera de Ouchy hay vistas del lago y de los Alpes.',
    nombra: ['b:wd-Q668559', 'osm:w56338479'],
    hechos: [
      { dato: 'Ouchy fue un pueblo de pescadores y se sumó a Lausana en el siglo XIX para servir de puerto sobre el lago Lemán', fuente: 'wikivoyage:en:Lausanne' },
      { dato: 'El Château d\'Ouchy es un castillo que funciona hoy como hotel', fuente: 'osm:w44772362' },
      { dato: 'La Tour Haldimand figura como ruina histórica', fuente: 'osm:w56338479' },
      { dato: 'El Quai de Belgique es una calle peatonal', fuente: 'osm:w72442950' },
      { dato: 'Ouchy tiene vistas del lago y de los Alpes', fuente: 'wikivoyage:en:Lausanne' },
    ],
    refs: ['Wikivoyage'],
  },
];
