// Paseos a pie de Marbella (v58.26). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-marbella-avenida-del-mar-naranjos-murallas',
    nombre: 'Marbella: de la Avenida del Mar a los Naranjos y las murallas',
    wiki: 'Plaza de los Naranjos',
    anclas: ['b:wd-osmw178410359', 'osm:w48346761', 'b:wd-Q7203701', 'b:wd-Q5992055', 'b:wd-osmr12926734', 'b:wd-Q5696382'],
    desde: 'Avenida del Mar', hasta: 'Murallas de Marbella',
    desc: 'Desde la Avenida del Mar, la calle peatonal con las esculturas de Dalí, se sigue por el parque de la Alameda hasta la Plaza de los Naranjos, en el corazón del casco antiguo. Después vienen la iglesia de la Encarnación, el Museo del Grabado y los restos de las murallas.',
    tip: 'Las esculturas de Dalí están a lo largo de la Avenida del Mar; la Plaza de los Naranjos es el lugar más animado para parar a comer o tomar algo.',
    nombra: ['b:wd-osmw178410359', 'osm:n614452754', 'osm:w48346761', 'b:wd-Q7203701', 'b:wd-Q5992055', 'b:wd-osmr12926734', 'b:wd-Q5696382'],
    hechos: [
      { dato: 'La Avenida del Mar es una calle peatonal que baja desde el parque hasta el Mediterráneo; en ella se ven diez esculturas del famoso artista surrealista español Salvador Dalí', fuente: 'wikivoyage:en:Marbella' },
      { dato: 'El parque de la Alameda es un parque pequeño en medio de la ciudad, con bancos muy lindos y una fuente decorada con azulejos pintados', fuente: 'wikivoyage:en:Marbella' },
      { dato: 'La Plaza de los Naranjos está rodeada por el ayuntamiento, naranjos, restaurantes y bares; se construyó después de la reconquista cristiana y es un ejemplo de arquitectura renacentista', fuente: 'wikivoyage:en:Marbella' },
      { dato: 'La iglesia de Nuestra Señora de la Encarnación es barroca, de 1618, y por dentro es muy colorida', fuente: 'wikivoyage:en:Marbella' },
      { dato: 'De la antigua fortaleza, que se remonta al siglo X, el casco antiguo conserva las murallas y otros restos de la alcazaba de la medina medieval', fuente: 'wikivoyage:en:Marbella' },
    ],
    refs: ['Wikivoyage'],
  },
];
