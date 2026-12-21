// Paseos a pie de Palma de Mallorca (v58.26). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: el Castell de Bellver (está en una colina fuera del casco antiguo, sin continuidad con este paseo; no se intentó un recorrido propio).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-palma-baluard-catedral-san-francisco',
    nombre: 'La Palma antigua: de Es Baluard a la Catedral y San Francisco',
    wiki: 'Palma Cathedral',
    anclas: ['b:wd-Q357917', 'b:wd-Q8462260', 'osm:w28915808@0.5', 'osm:w173188623@0.914', 'b:wd-Q557702', 'b:wd-Q355575'],
    desde: 'Es Baluard', hasta: 'Basílica de San Francisco',
    desc: 'De Es Baluard, el museo de arte contemporáneo, por el Consulado del Mar hasta la Catedral y el Palacio de la Almudaina. Siguen los Baños Árabes, el Museo de Mallorca y la Basílica de San Francisco, ya dentro del casco antiguo.',
    tip: 'El Palacio de la Almudaina está en el lado oeste de la catedral, así que los dos edificios se ven en una misma parada del paseo.',
    nombra: ['b:wd-Q357917', 'b:wd-Q8462260', 'b:wd-Q1298819', 'b:wd-Q3176377', 'b:wd-Q557702', 'b:wd-Q355575'],
    hechos: [
      { dato: 'Es Baluard reúne en tres plantas obras de los siglos XIX y XX de artistas de las islas Baleares', fuente: 'wikivoyage:en:Palma de Mallorca' },
      { dato: 'La Catedral se empezó en 1229 y no se terminó hasta 1601, en estilo mayormente gótico; Gaudí intentó mejorarla, pero dejó el proyecto; la Capilla Real guarda a los reyes Jaime II y Jaime III', fuente: 'wikivoyage:en:Palma de Mallorca' },
      { dato: 'El Palacio de la Almudaina viene de una fortaleza que se remonta a la época romana, pero lo que se ve es una reconstrucción de 1309; fue sede de los reyes de Mallorca y todavía lo usa como residencia la familia real española', fuente: 'wikivoyage:en:Palma de Mallorca' },
      { dato: 'Los Baños Árabes son unos baños de sauna del siglo X, con calefacción bajo el suelo; es el único edificio de Palma de la época de los árabes, y tiene un patio-jardín agradable', fuente: 'wikivoyage:en:Palma de Mallorca' },
      { dato: 'La Basílica de San Francisco es una iglesia con claustro fundada en 1281, de estilo parecido al de la catedral, pero sin tanta multitud de turistas', fuente: 'wikivoyage:en:Palma de Mallorca' },
    ],
    refs: ['Wikivoyage'],
  },
];
