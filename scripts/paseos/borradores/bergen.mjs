// Paseos a pie de Bergen (v58.42). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-bergen-torget-bryggen-bergenhus',
    nombre: 'Del mercado de pescado a la fortaleza por Bryggen',
    wiki: 'Bryggen',
    anclas: ['osm:w1079331872@0.477', 'osm:w9649862@0.615', 'osm:w719637467@1', 'osm:w916559355@0.953'],
    desde: 'Mercado de pescado', hasta: 'Fortaleza de Bergenhus',
    desc: 'Entre el mercado de pescado y la fortaleza de Bergenhus: el muelle hanseático de Bryggen, con sus casas de madera, y la iglesia de Santa María.',
    tip: 'Las casas de madera de Bryggen se levantaron después del gran incendio de 1702; entre 1350 y 1750 fue el muelle de la liga hanseática.',
    nombra: ['osm:w1079331872@0.477', 'b:wd-Q153430', 'b:wd-Q571683', 'b:wd-Q583428'],
    hechos: [
      { dato: 'Entre 1350 y 1750 Bryggen fue un muelle hanseático; las casas de madera actuales se construyeron tras el incendio de 1702', fuente: 'wikivoyage:en:Bergen' },
      { dato: 'Bergenhus, sede del rey en otro tiempo, es una de las fortalezas más antiguas y mejor conservadas de Noruega', fuente: 'wikivoyage:en:Bergen' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-bergen-ole-bull-johanneskirken-nygardsparken',
    nombre: 'De Ole Bulls plass al parque de Nygård',
    wiki: 'St John\'s Church, Bergen',
    anclas: ['osm:w482668893@1', 'osm:w4192210@1', 'osm:w391264726@0.51', 'osm:w165510867@0.904'],
    desde: 'Ole Bulls plass', hasta: 'Parque de Nygård',
    desc: 'Entre Ole Bulls plass y el parque de Nygård, subiendo a la colina de la universidad: los museos KODE, la iglesia de San Juan, con su vista, y el parque de estilo inglés.',
    tip: 'La iglesia de San Juan domina Nygårdshøyden, la colina de la universidad, y ofrece una linda vista del centro; KODE tiene obras de Munch.',
    nombra: ['osm:w482668893@1', 'b:wd-Q12715958', 'b:wd-Q1778619', 'osm:w165510867@0.904'],
    hechos: [
      { dato: 'La iglesia de San Juan domina Nygårdshøyden, la colina donde está la universidad, con una linda vista del centro', fuente: 'wikivoyage:en:Bergen' },
      { dato: 'Los museos KODE reúnen arte del Renacimiento y contemporáneo, incluidas varias obras de Edvard Munch', fuente: 'wikivoyage:en:Bergen' },
      { dato: 'El parque de Nygård se trazó a fines del siglo XIX al estilo inglés', fuente: 'wikivoyage:en:Bergen' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-bergen-torget-nordnes-acuario',
    nombre: 'Del mercado de pescado al acuario por Nordnes',
    wiki: 'Bergen Aquarium',
    anclas: ['osm:w1079331872@0.477', 'osm:w477137679@0.17', 'osm:w4709241@0.413', 'osm:w391237392@1'],
    desde: 'Mercado de pescado', hasta: 'Acuario de Bergen',
    desc: 'Entre el mercado de pescado y el acuario, en la punta de la península de Nordnes: la orilla de Vågen por Strandkaien y las casitas de madera del barrio.',
    tip: 'Más allá del acuario, en la punta de la península, el parque de Nordnes es un lindo lugar para descansar frente al mar.',
    nombra: ['osm:w1079331872@0.477', 'osm:w477137679@0.17', 'b:wd-Q29329'],
    hechos: [
      { dato: 'Nordnes es la península al oeste de Vågen, con muchas casitas residenciales de madera', fuente: 'wikivoyage:en:Bergen' },
      { dato: 'El parque de Nordnes, más allá del acuario, es un parque agradable en la punta de la península', fuente: 'wikivoyage:en:Bergen' },
    ],
    refs: ['Wikivoyage'],
  },
];
