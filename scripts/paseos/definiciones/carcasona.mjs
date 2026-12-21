// Paseos a pie de Carcasona (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-carcasona-carnot-pont-vieux-cite',
    nombre: 'Carcasona: de la Place Carnot a la Cité por el Pont Vieux',
    wiki: 'Cité de Carcassonne',
    anclas: ['osm:w23762409@0.037', 'b:wd-Q22953429', 'b:wd-osmw26769971', 'b:wd-osmw1416120409'],
    desde: 'Place Carnot', hasta: 'Château Comtal',
    desc: 'El paseo sale de la Place Carnot, en el centro de la ciudad baja, cruza el Pont Vieux y entra en la Cité por la Porte Narbonnaise hasta el Château Comtal.',
    tip: 'Para fotografiar la Cité, la mejor vista es desde el Pont Neuf y no desde el Pont Vieux.',
    nombra: ['osm:w23762409@0.037', 'b:wd-Q22953429', 'b:wd-osmw1416120409', 'b:wd-osmw26769971'],
    hechos: [
      { dato: 'La ville basse, la ciudad baja, es el centro de la ciudad; data de la Baja Edad Media, la fundaron los habitantes expulsados de la ciudad tras las cruzadas y fue durante siglos su corazón económico', fuente: 'wikivoyage:en:Carcassonne' },
      { dato: 'La Cité de Carcassonne es un asentamiento fortificado medieval con más de dos mil quinientos años de historia; Viollet-le-Duc reconstruyó sus murallas, con 52 torres, en el siglo XIX, y figura en la lista del Patrimonio Mundial de la UNESCO', fuente: 'wikivoyage:en:Carcassonne' },
      { dato: 'El Château Comtal es el castillo y las murallas de la Cité; el castillo está casi vacío, pero el paseo sobre las murallas es espectacular', fuente: 'wikivoyage:en:Carcassonne' },
    ],
    refs: ['Wikivoyage'],
  },
];
