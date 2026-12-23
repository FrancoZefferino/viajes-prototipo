// Paseos a pie de Cork (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-cork-crawford-mercado-ingles-finbar',
    nombre: 'De la galería Crawford a la catedral de San Finbar',
    wiki: 'Saint Fin Barre\'s Cathedral',
    anclas: ['osm:w965387277@1', 'osm:w32787094@0.3', 'osm:w73552050@0.029', 'osm:w20645302@0.551', 'osm:w958532605@0.662', 'osm:w81157532@0.051', 'osm:w22634594@0.758'],
    desde: 'Galería Crawford', hasta: 'Catedral de San Finbar',
    desc: 'Entre la galería de arte Crawford y la catedral de San Finbar: el Mercado Inglés, la Grand Parade, el parque Bishop Lucey y el fuerte de Isabel, al sur del río.',
    tip: 'La galería Crawford puede estar cerrada por obras. La Grand Parade se asienta sobre antiguos brazos del río Lee que se fueron rellenando.',
    nombra: ['b:wd-Q5182821', 'b:wd-Q3054294', 'osm:w73552050@0.029', 'b:wd-osmw22329196', 'b:wd-osmw54598301', 'b:wd-Q2339141'],
    hechos: [
      { dato: 'La galería Crawford está cerrada por obras de reconstrucción hasta mediados de 2028', fuente: 'wikivoyage:en:Cork' },
      { dato: 'La Cork medieval estaba amurallada y muy poblada: varios canales del río se rellenaron y son la base de St Patrick\'s Street, South Mall y la Grand Parade', fuente: 'wikivoyage:en:Cork' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-cork-paul-shandon-santa-maria',
    nombre: 'Shandon, el barrio de las campanas',
    wiki: 'Church of St Anne, Shandon',
    anclas: ['osm:w31312144@0.206', 'osm:w5364457@0.5', 'osm:w127658897@0.5', 'osm:w129111146@0.474', 'osm:w9447595@0', 'osm:w108948450@0.654'],
    desde: 'Paul Street', hasta: 'Catedral de Santa María y Santa Ana',
    desc: 'Entre Paul Street y la catedral de Santa María y Santa Ana: la galería Crawford, el cruce del río Lee y el barrio de Shandon, con la iglesia de las campanas.',
    tip: 'La galería Crawford puede estar cerrada por obras. La torre del reloj de Santa Ana guarda las campanas de Shandon.',
    nombra: ['osm:w31312144@0.206', 'b:wd-Q5182821', 'b:wd-Q3314766', 'b:wd-Q2942485'],
    hechos: [
      { dato: 'La galería Crawford está cerrada por obras de reconstrucción hasta mediados de 2028', fuente: 'wikivoyage:en:Cork' },
      { dato: 'La torre del reloj de la iglesia de Santa Ana guarda las campanas de Shandon', fuente: 'wikivoyage:en:Cork' },
    ],
    refs: ['Wikivoyage'],
  },
];
