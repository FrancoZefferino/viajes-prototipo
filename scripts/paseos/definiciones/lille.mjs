// Paseos a pie de Lille (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-lille-campanario-grand-place-hospice-comtesse',
    nombre: 'Lille: del campanario a la Grand Place y al Hospice Comtesse',
    wiki: 'Place du Général-de-Gaulle (Lille)',
    anclas: ['b:wd-Q1996107', 'b:wd-Q3390627', 'b:wd-Q3140928'],
    desde: 'Campanario de Lille', hasta: 'Hospice Comtesse',
    desc: 'Entre el campanario del ayuntamiento de Lille y el Hospice Comtesse, a pasos de la catedral de Notre-Dame de la Treille, el paseo pasa por la Grand Place, o Place du Général-de-Gaulle, la plaza principal, junto a la Vieille Bourse.',
    tip: 'La Grand Place está rodeada de restaurantes, bares y centros comerciales.',
    nombra: ['b:wd-Q1996107', 'b:wd-Q3390627', 'b:wd-osmr1624692', 'b:wd-Q3140928', 'b:wd-Q1671011'],
    hechos: [
      { dato: 'El ayuntamiento y su campanario son monumento histórico y Patrimonio Mundial de la UNESCO', fuente: 'wikivoyage:en:Lille' },
      { dato: 'La Place du Général-de-Gaulle, conocida como la Grand Place, es la plaza principal de Lille; la rodean edificios de inspiración flamenca, como la sede del diario La Voix du Nord, y una fuente con la estatua de una diosa, la Grande Déesse, de 1843', fuente: 'wikivoyage:en:Lille' },
      { dato: 'La catedral de Notre-Dame de la Treille se empezó a construir en 1854 y recién se terminó en 1999', fuente: 'wikivoyage:en:Lille' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-lille-hospice-comtesse-monnaie-de-gaulle',
    nombre: 'Lille: del Hospice Comtesse a Saint-André, por la casa de De Gaulle',
    wiki: 'Birthplace of Charles de Gaulle',
    anclas: ['b:wd-Q3140928', 'b:wd-Q3280225', 'b:wd-osmw842348295'],
    desde: 'Hospice Comtesse', hasta: 'Église Saint-André',
    desc: 'Entre el Hospice Comtesse, en el Vieux-Lille, el barrio histórico, y la iglesia de Saint-André, el paseo pasa por la casa natal de Charles de Gaulle.',
    tip: 'La casa natal de Charles de Gaulle hoy es un museo.',
    nombra: ['b:wd-Q3140928', 'b:wd-Q3280225', 'b:wd-osmw842348295'],
    hechos: [
      { dato: 'El Hospice Comtesse es un antiguo hospicio histórico de Lille que hoy funciona como museo', fuente: 'wikidata:Q3140928' },
      { dato: 'La casa natal de Charles de Gaulle, líder de la Resistencia francesa y más tarde presidente de Francia', fuente: 'wikivoyage:en:Lille' },
      { dato: 'La casa natal de Charles de Gaulle es hoy un museo', fuente: 'wikidata:Q3280225' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
