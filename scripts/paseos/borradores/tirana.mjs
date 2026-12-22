// Paseos a pie de Tirana (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-tirana-skanderbeg-bulevar-madre-teresa',
    nombre: 'Tirana: el bulevar de la plaza Skanderbeg a la plaza Madre Teresa',
    wiki: 'Dëshmorët e Kombit Boulevard',
    anclas: ['b:wd-Q609528', 'b:wd-Q177335', 'b:wd-Q3372379'],
    desde: 'Plaza Skanderbeg', hasta: 'Plaza Madre Teresa',
    desc: 'El gran eje de Tirana: de la plaza Skanderbeg hacia el sur por el bulevar de los Mártires de la Nación, trazado por los italianos en los años 30, pasando el parque Rinia y la Pirámide hasta la plaza Madre Teresa.',
    tip: 'A lo largo del bulevar se mezclan edificios de la época fascista, de la comunista y modernos: mirá para arriba mientras caminás.',
    nombra: ['b:wd-Q609528', 'b:wd-Q195228', 'b:wd-Q177335', 'b:wd-Q3372379'],
    hechos: [
      { dato: 'El bulevar Dëshmorët e Kombit fue construido por los italianos en los años 30 y sale de la plaza Skanderbeg hacia el sur, con edificios fascistas, comunistas y modernos', fuente: 'wikivoyage:en:Tirana' },
      { dato: 'La calle pasa por el parque Rinia, la Pirámide y la oficina presidencial', fuente: 'wikivoyage:en:Tirana' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-tirana-pazari-i-ri-puente-tabak-skanderbeg',
    nombre: 'Del Nuevo Bazar a la plaza Skanderbeg por el puente de los Curtidores',
    wiki: 'Tanners\' Bridge',
    anclas: ['b:wd-Q13047909', 'osm:w172206427@0.5', 'b:wd-Q1630016', 'b:wd-Q1106373', 'b:wd-Q798610'],
    desde: 'Mezquita Kokonozi', hasta: 'Mezquita Et\'hem Bey',
    desc: 'Desde la mezquita Kokonozi, junto al Nuevo Bazar, al puente otomano de los Curtidores, los restos del castillo por la peatonal Murat Toptani y la mezquita Et\'hem Bey en la plaza Skanderbeg.',
    tip: 'La mezquita Et\'hem Bey, terminada en 1821 después de casi 28 años de obra, es de las más lindas del país por sus pinturas.',
    nombra: ['b:wd-Q13047909', 'b:wd-Q1630016', 'b:wd-Q1106373', 'b:wd-Q798610'],
    hechos: [
      { dato: 'La mezquita Et\'hem Bey se terminó en 1821 tras unos 28 años de obra y es famosa por sus decoraciones', fuente: 'wikivoyage:en:Tirana' },
      { dato: 'La calle Murat Toptani es peatonal, junto a las murallas del castillo de Tirana', fuente: 'wikivoyage:en:Tirana' },
    ],
    refs: ['Wikivoyage'],
  },
];
