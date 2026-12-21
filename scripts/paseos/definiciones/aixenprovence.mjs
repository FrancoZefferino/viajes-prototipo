// Paseos a pie de Aix-en-Provence (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-aixenprovence-mirabeau-albertas-saint-sauveur',
    nombre: 'Aix-en-Provence: del Cours Mirabeau a la catedral de Saint-Sauveur',
    wiki: 'Fontaine de la Rotonde',
    anclas: ['b:wd-Q3076210', 'osm:w1378398507@0.5', 'b:wd-Q3390189', 'b:wd-Q1539168'],
    desde: 'Fontaine de la Rotonde', hasta: 'Catedral de Saint-Sauveur',
    desc: 'Entre la fuente de la Rotonde y la catedral de Saint-Sauveur, el paseo recorre el Cours Mirabeau, la gran avenida de Aix, y la Place d\'Albertas.',
    tip: 'La catedral de Saint-Sauveur conserva columnas romanas y partes del baptisterio de una iglesia cristiana del siglo VI.',
    nombra: ['b:wd-Q3076210', 'osm:w1378398507@0.5', 'b:wd-Q3390189', 'b:wd-Q1539168'],
    hechos: [
      { dato: 'El Cours Mirabeau es el paseo principal de la ciudad', fuente: 'wikivoyage:en:Aix-en-Provence' },
      { dato: 'La fuente de la Rotonde es la más grande de Aix', fuente: 'wikivoyage:en:Aix-en-Provence' },
      { dato: 'La catedral de Saint-Sauveur, monumento nacional de Francia, combina elementos románicos, góticos y neogóticos y conserva columnas romanas y partes del baptisterio de una iglesia cristiana del siglo VI', fuente: 'wikivoyage:en:Aix-en-Provence' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-aixenprovence-saint-sauveur-cezanne',
    nombre: 'Aix-en-Provence: del Hôtel de Ville al taller de Cézanne',
    wiki: 'Cézanne\'s studio',
    anclas: ['b:wd-Q1326970', 'b:wd-Q1539168', 'osm:w171797146@0.248', 'b:wd-Q754053'],
    desde: 'Hôtel de Ville', hasta: 'Atelier Cézanne',
    desc: 'Entre el Hôtel de Ville y el Atelier Cézanne, el estudio del pintor, el paseo pasa por la catedral de Saint-Sauveur y por la Avenue Paul Cézanne.',
    tip: 'En el Atelier Cézanne se pueden ver algunos de los objetos originales que el pintor incluyó en sus naturalezas muertas.',
    nombra: ['b:wd-Q1326970', 'b:wd-Q1539168', 'osm:w171797146@0.248', 'b:wd-Q754053'],
    hechos: [
      { dato: 'El Atelier Cézanne es el estudio de Cézanne; conserva algunos de los objetos originales que el pintor incluyó en sus naturalezas muertas', fuente: 'wikivoyage:en:Aix-en-Provence' },
      { dato: 'La catedral de Saint-Sauveur, monumento nacional de Francia, mezcla elementos románicos, góticos y neogóticos, resultado de obras entre los siglos XII y XIX', fuente: 'wikivoyage:en:Aix-en-Provence' },
    ],
    refs: ['Wikivoyage'],
  },
];
