// Paseos a pie de Alberobello (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-alberobello-trulli-basilica',
    nombre: 'Entre los trulli: del Trullo Sovrano al barrio de los Monti',
    wiki: 'Trullo',
    anclas: ['b:wd-osmn2407325812', 'b:wd-Q1256444', 'b:wd-Q16913064', 'b:wd-osmw409658272'],
    desde: 'Trullo Sovrano', hasta: "Iglesia de Sant'Antonio",
    desc: "Un paseo corto por la capital de los trulli: del Trullo Sovrano a la basílica de los santos Cosme y Damián, y de ahí al conjunto de trulli, patrimonio de la humanidad, hasta la iglesia de Sant'Antonio.",
    tip: 'Muchos trulli siguen habitados y sus vecinos suelen ser muy amables con los visitantes: conviene caminar con respeto.',
    nombra: ['b:wd-osmn2407325812', 'b:wd-Q1256444', 'b:wd-Q16913064', 'b:wd-osmw409658272'],
    hechos: [
      { dato: 'Alberobello es conocida como la capital de los trulli; el trullo es una construcción típica de esta zona de Apulia, un edificio con techo cónico hecho sin mortero', fuente: 'wikivoyage:en:Alberobello' },
      { dato: 'Alberobello es patrimonio de la humanidad de la UNESCO porque su conjunto de unos 1.500 trulli dentro de un entorno urbano es único', fuente: 'wikivoyage:en:Alberobello' },
      { dato: 'Algunos trulli se usan hoy como tiendas, restaurantes y alojamientos, pero muchos siguen habitados por los vecinos', fuente: 'wikivoyage:en:Alberobello' },
      { dato: 'El pueblo es el centro de una peregrinación anual a la basílica dedicada a los santos mártires Cosme y Damián', fuente: 'wikivoyage:en:Alberobello' },
    ],
    refs: ['Wikivoyage'],
  },
];
