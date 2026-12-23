// Paseos a pie de Ålesund (v58.43). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-alesund-iglesia-brosundet-byparken',
    nombre: 'Art nouveau: de la iglesia de Ålesund al parque de la ciudad',
    wiki: 'Ålesund Church',
    anclas: ['osm:w168922658@0.889', 'osm:w789283311@0.914', 'osm:w25504969@0', 'osm:w25282172@0.055'],
    desde: 'Iglesia de Ålesund', hasta: 'Parque de la ciudad',
    desc: 'Entre la iglesia de Ålesund y el parque de la ciudad, por el centro art nouveau: Apotekergata, el Centro del Art Nouveau, el canal Brosundet y la peatonal Kongens gate.',
    tip: 'Desde el parque de la ciudad salen las escaleras talladas en la roca hasta Fjellstua, en el monte Aksla, con una vista que quita el aliento.',
    nombra: ['b:wd-Q14253859', 'osm:w789283311@0.914', 'b:wd-Q4584312', 'osm:w25504969@0', 'b:wd-osmw230541066'],
    hechos: [
      { dato: 'El centro de Ålesund tiene un conjunto de fachadas art nouveau', fuente: 'wikivoyage:en:Ålesund' },
      { dato: 'Desde el parque de la ciudad se suben las escaleras talladas en el acantilado hasta Fjellstua, en Aksla, con una vista impresionante', fuente: 'wikivoyage:en:Ålesund' },
    ],
    refs: ['Wikivoyage'],
  },
];
