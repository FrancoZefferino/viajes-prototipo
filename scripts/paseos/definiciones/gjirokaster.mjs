// Paseos a pie de Gjirokastra (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-gjirokaster-museo-etnografico-bazar-plaza-topulli',
    nombre: 'Gjirokastra: del museo etnográfico a la plaza Topulli',
    wiki: 'Ethnographic Museum of Gjirokastër',
    anclas: ['b:wd-Q15221722', 'b:wd-osmw236110436', 'b:wd-Q809777', 'b:wd-Q13043649', 'b:wd-Q8077670'],
    desde: 'Museo Etnográfico', hasta: 'Plaza Çerçiz Topulli',
    desc: 'Entre el museo etnográfico y la plaza Çerçiz Topulli, por las calles empinadas de la ciudad vieja: la casa tradicional de Skënduli, el bazar y el obelisco de la enseñanza.',
    tip: 'El museo etnográfico está donde estuvo la casa de Enver Hoxha y muestra ropa, utensilios de cocina y herramientas tradicionales.',
    nombra: ['b:wd-osmw236110436', 'b:wd-Q15221722', 'b:wd-Q809777', 'b:wd-Q13043649', 'b:wd-Q8077670'],
    hechos: [
      { dato: 'La ciudad vieja tiene calles empedradas y empinadas', fuente: 'wikivoyage:en:Gjirokastër' },
      { dato: 'El bazar viejo sigue siendo el centro social y comercial de la ciudad vieja, rodeado de casas de los siglos XVIII a XX', fuente: 'wikivoyage:en:Gjirokastër' },
      { dato: 'El museo etnográfico ocupa el lugar de la casa de Enver Hoxha y muestra ropa, utensilios de cocina y herramientas', fuente: 'wikivoyage:en:Gjirokastër' },
    ],
    refs: ['Wikivoyage'],
  },
];
