// Paseos a pie de Cannes (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-cannes-croisette-palais-suquet',
    nombre: 'Cannes: de la Croisette al Suquet por el Palais des Festivals',
    wiki: 'Promenade de la Croisette',
    anclas: ['b:wd-Q2455184', 'b:wd-osmw64947425', 'b:wd-Q2386851'],
    desde: 'Promenade de la Croisette', hasta: 'Notre-Dame de l\'Espérance',
    desc: 'Entre la Croisette, la gran avenida junto al mar, y el barrio viejo del Suquet, con la iglesia de Notre-Dame de l\'Espérance, el paseo pasa por el Palais des Festivals.',
    tip: 'Los escalones de entrada al Palais des Festivals son el lugar clásico para sacarse una foto.',
    nombra: ['b:wd-Q2455184', 'b:wd-osmw64947425', 'b:wd-Q2386851'],
    hechos: [
      { dato: 'La Croisette es el paseo de moda de Cannes junto al mar, el centro de la actividad turística de la ciudad, con hoteles de lujo y tiendas elegantes', fuente: 'wikivoyage:en:Cannes' },
      { dato: 'El Palais des Festivals, al final de la Croisette, es donde se reúnen las estrellas de cine durante el festival, y resulta irresistible sacarse una foto en sus escalones de entrada', fuente: 'wikivoyage:en:Cannes' },
      { dato: 'El Suquet es un barrio con una gran vista sobre la ciudad', fuente: 'wikivoyage:en:Cannes' },
      { dato: 'Notre-Dame de l\'Espérance es una iglesia gótica provenzal, en lo alto de la colina del Suquet, con una vista de la ciudad y de la bahía', fuente: 'wikivoyage:en:Cannes' },
    ],
    refs: ['Wikivoyage'],
  },
];
