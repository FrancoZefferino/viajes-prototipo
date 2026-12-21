// Paseos a pie de Düsseldorf (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-dusseldorf-koenigsallee-altstadt-burgplatz',
    nombre: 'Düsseldorf: de la Königsallee a la Altstadt y al Burgplatz',
    wiki: 'Königsallee (Düsseldorf)',
    anclas: ['b:wd-Q694675', 'osm:w147842146@0.5', 'osm:w1395686741@0.207'],
    desde: 'Königsallee', hasta: 'Burgplatz',
    desc: 'El paseo sale de la Königsallee, el bulevar comercial de Düsseldorf, entra en la Altstadt por la Bolkerstraße, una calle peatonal llena de restaurantes y bares, cruza el Marktplatz, con el Rathaus y la estatua de Jan Wellem, y termina en el Burgplatz, junto al Rin, donde estuvo el castillo de los condes de Berg.',
    tip: 'En la Altstadt conviene pedir una «Alt», la cerveza oscura típica de Düsseldorf, y no una «Kölsch», que es de Colonia.',
    nombra: ['b:wd-Q694675', 'b:wd-osmw331961681', 'b:wd-Q1272393'],
    hechos: [
      { dato: 'El Burgplatz está en el límite de la ciudad vieja, junto al Rin; aquí estuvo el castillo de los condes de Berg y luego de los duques de Jülich-Kleve-Berg', fuente: 'wikivoyage:en:Düsseldorf' },
      { dato: 'Delante del ayuntamiento está el monumento al elector Juan Guillermo II a caballo, al que los vecinos llaman Jan Wellem', fuente: 'wikivoyage:en:Düsseldorf' },
      { dato: 'La Altstadt es la cuna de la «Alt», la cerveza oscura de alta fermentación de Düsseldorf; la «Kölsch» es la cerveza de Colonia', fuente: 'wikivoyage:en:Düsseldorf' },
    ],
    refs: ['Wikivoyage'],
  },
];
