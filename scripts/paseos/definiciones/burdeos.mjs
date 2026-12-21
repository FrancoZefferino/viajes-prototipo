// Paseos a pie de Burdeos (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-burdeos-quinconces-bourse-san-miguel',
    nombre: 'Burdeos: de la Place des Quinconces a la basílica de San Miguel',
    wiki: 'Place de la Bourse, Bordeaux',
    anclas: ['b:wd-Q1431600', 'b:wd-Q3390346', 'b:wd-Q2105012', 'b:wd-Q2887024'],
    desde: 'Place des Quinconces', hasta: 'Basílica de San Miguel',
    desc: 'Se arranca en la gran Place des Quinconces, se sigue por la ribera del Garona hasta la Place de la Bourse y la Porte Cailhau y se termina en la basílica de San Miguel, con su campanario separado.',
    tip: 'Se puede entrar en la Porte Cailhau, aunque adentro hay poco para ver y la vista es limitada.',
    nombra: ['b:wd-Q1431600', 'b:wd-Q3390346', 'b:wd-Q2105012', 'b:wd-Q2887024'],
    hechos: [
      { dato: 'La Place des Quinconces es una plaza amplia y arbolada, con el monumento a los Girondinos, que recuerda a los guillotinados allí en 1793; hoy es un nudo de transporte', fuente: 'wikivoyage:en:Bordeaux' },
      { dato: 'El Port de la Lune es la media luna elegante de la ribera, centrada en la Place des Quinconces, que le valió a Burdeos su inscripción en la lista de la UNESCO', fuente: 'wikivoyage:en:Bordeaux' },
      { dato: 'La Place de la Bourse está rodeada de grandes edificios, que se reflejan en el espejo de agua, una capa fina de agua al otro lado del bulevar', fuente: 'wikivoyage:en:Bordeaux' },
      { dato: 'La Porte Cailhau es una de las antiguas puertas de la ciudad', fuente: 'wikivoyage:en:Bordeaux' },
      { dato: 'La basílica de San Miguel es una iglesia gótica flamígera de los siglos XIV a XVI, con un campanario separado', fuente: 'wikivoyage:en:Bordeaux' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-burdeos-victoria-sainte-catherine-catedral',
    nombre: 'Burdeos: de la Victoire a la catedral por Sainte-Catherine',
    wiki: 'Bordeaux Cathedral',
    anclas: ['b:wd-Q3390464', 'osm:w193492320@0.125', 'b:wd-Q656738'],
    desde: 'Place de la Victoire', hasta: 'Catedral de Burdeos',
    desc: 'De la Place de la Victoire, con su arco, por la Rue Sainte-Catherine, la gran calle peatonal de las compras, hasta la catedral de Saint-André y su campanario de Pey-Berland.',
    tip: 'Se puede subir al campanario de Pey-Berland, que está separado de la catedral.',
    nombra: ['b:wd-Q3390464', 'osm:w193492320@0.125', 'b:wd-Q656738'],
    hechos: [
      { dato: 'La Place de la Victoire, con un arco, está al pie de la Rue Sainte-Catherine, la principal calle comercial peatonal', fuente: 'wikivoyage:en:Bordeaux' },
      { dato: 'La Rue Sainte-Catherine es la calle peatonal más larga de Europa y el mejor lugar para las compras', fuente: 'wikivoyage:en:Bordeaux' },
      { dato: 'La catedral de Saint-André se empezó a construir en 1170 en estilo gótico, la Revolución la dañó mucho y se restauró desde 1803', fuente: 'wikivoyage:en:Bordeaux' },
    ],
    refs: ['Wikivoyage'],
  },
];
