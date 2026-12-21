// Paseos a pie de Friburgo de Brisgovia (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-friburgo-schwabentor-munster-colombischloessle',
    nombre: 'Friburgo: de la Schwabentor al Münster y al Colombischlössle',
    wiki: 'Freiburg Minster',
    anclas: ['b:wd-Q2252613', 'b:wd-Q250212', 'b:wd-Q328965', 'b:wd-Q329255'],
    desde: 'Schwabentor', hasta: 'Colombischlössle',
    desc: 'El paseo sale de la Schwabentor, una de las dos puertas que quedan de la antigua muralla, atraviesa el casco antiguo hasta el Münster y su plaza, sigue hasta la Martinstor, la otra puerta de la ciudad, y termina en el Colombischlössle, el palacete que hoy es museo arqueológico.',
    tip: 'Por las calles del centro corren los Bächle, pequeños canales; la tradición dice que quien pisa uno por accidente se casará con alguien de Friburgo.',
    nombra: ['b:wd-Q2252613', 'b:wd-Q250212', 'b:wd-Q328965', 'b:wd-Q329255'],
    hechos: [
      { dato: 'La Schwabentor es una de las dos puertas antiguas que quedan de la ciudad y está decorada con un gran cuadro pintado por Matthias Schwäri en 1572', fuente: 'wikivoyage:en:Freiburg' },
      { dato: 'El Münster es la mayor atracción de Friburgo y sus gárgolas merecen una mirada atenta', fuente: 'wikivoyage:en:Freiburg' },
      { dato: 'La Martinstor es la otra puerta antigua que se conserva de la ciudad', fuente: 'wikivoyage:en:Freiburg' },
      { dato: 'El Colombischlössle se construyó en 1861 y hoy muestra hallazgos arqueológicos de la región', fuente: 'wikivoyage:en:Freiburg' },
    ],
    refs: ['Wikivoyage'],
  },
];
