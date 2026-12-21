// Paseos a pie de Aix-en-Provence (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-aixenprovence-mirabeau-albertas-saint-sauveur',
    nombre: 'Aix-en-Provence: del Cours Mirabeau a la catedral de Saint-Sauveur',
    wiki: 'Fontaine de la Rotonde',
    anclas: ['b:wd-Q39363', 'osm:w1378398507@0.5', 'b:wd-Q3076210', 'b:wd-Q3390189', 'b:wd-Q1539168'],
    desde: 'Place des Quatre-Dauphins', hasta: 'Catedral de Saint-Sauveur',
    desc: 'El paseo recorre el Cours Mirabeau, la gran avenida de Aix, hasta la fuente de la Rotonde, sigue por la Place d\'Albertas y termina en la catedral de Saint-Sauveur.',
    tip: 'La catedral de Saint-Sauveur conserva columnas romanas y partes del baptisterio de una iglesia cristiana del siglo VI.',
    nombra: ['b:wd-Q39363', 'osm:w1378398507@0.5', 'b:wd-Q3076210', 'b:wd-Q3390189', 'b:wd-Q1539168'],
    hechos: [
      { dato: 'El Cours Mirabeau es el paseo principal de la ciudad', fuente: 'wikivoyage:en:Aix-en-Provence' },
      { dato: 'La fuente de la Rotonde es la más grande de Aix', fuente: 'wikivoyage:en:Aix-en-Provence' },
      { dato: 'La catedral de Saint-Sauveur se construyó y se reconstruyó entre el siglo XII y el XIX, con elementos románicos, góticos y neogóticos, columnas romanas y partes del baptisterio de una iglesia cristiana del siglo VI; es monumento nacional de Francia', fuente: 'wikivoyage:en:Aix-en-Provence' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-aixenprovence-saint-sauveur-cezanne',
    nombre: 'Aix-en-Provence: de la catedral al taller de Cézanne',
    wiki: 'Cézanne\'s studio',
    anclas: ['b:wd-Q1326970', 'b:wd-Q1539168', 'osm:w171797146@0.248', 'b:wd-Q754053'],
    desde: 'Hôtel de Ville', hasta: 'Atelier Cézanne',
    desc: 'El paseo va del Hôtel de Ville a la catedral de Saint-Sauveur y sigue por la Avenue Paul Cézanne hasta el Atelier Cézanne, el estudio del pintor.',
    tip: 'El Atelier Cézanne ofrece visitas guiadas y audioguía en inglés.',
    nombra: ['b:wd-Q1326970', 'b:wd-Q1539168', 'osm:w171797146@0.248', 'b:wd-Q754053'],
    hechos: [
      { dato: 'El Atelier Cézanne es el estudio de Cézanne; ofrece visitas guiadas y audioguía en inglés', fuente: 'wikivoyage:en:Aix-en-Provence' },
      { dato: 'La catedral de Saint-Sauveur se construyó y se reconstruyó entre el siglo XII y el XIX, con elementos románicos, góticos y neogóticos, columnas romanas y partes del baptisterio de una iglesia cristiana del siglo VI; es monumento nacional de Francia', fuente: 'wikivoyage:en:Aix-en-Provence' },
    ],
    refs: ['Wikivoyage'],
  },
];
