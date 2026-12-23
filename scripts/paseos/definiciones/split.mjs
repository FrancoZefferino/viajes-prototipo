// Paseos a pie de Split (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-split-puerta-de-oro-peristilo-marjan',
    nombre: 'Del palacio de Diocleciano a la colina de Marjan',
    wiki: 'Diocletian\'s Palace',
    anclas: ['osm:w119932025@0.524', 'osm:w29704912@0.86', 'osm:w620147478@0.494', 'osm:w142921077@0.555', 'osm:w120705307@1'],
    desde: 'Puerta de Oro', hasta: 'Subida a Marjan',
    desc: 'Entre la Puerta de Oro y las escaleras que suben a Marjan: el Peristilo, la catedral de San Duje, la costanera y la plaza de la República.',
    tip: 'La catedral se levantó como mausoleo del emperador Diocleciano, hacia el año 305: es una mezcla muy bella de templo romano e iglesia.',
    nombra: ['osm:n327191536', 'osm:w29704912@0.86', 'b:wd-Q1268475', 'osm:w620147478@0.494', 'osm:w142921077@0.555', 'b:wd-Q322287'],
    hechos: [
      { dato: 'La catedral de San Duje se construyó hacia el año 305 como mausoleo del emperador Diocleciano y mezcla un templo romano con una iglesia católica', fuente: 'wikivoyage:en:Split' },
      { dato: 'El Peristilo es la plaza principal del palacio de Diocleciano, con la arquitectura romana bien conservada', fuente: 'wikivoyage:en:Split' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-split-veli-varos-galeria-mestrovic',
    nombre: 'De la iglesia de San Francisco a la galería Meštrović, junto al mar',
    wiki: 'Ivan Meštrović Gallery',
    anclas: ['osm:w1307077661@0.851', 'osm:w29883245@0', 'osm:w1182054199@0.888', 'osm:w1182054199@0.566'],
    desde: 'Iglesia de San Francisco', hasta: 'Galería Meštrović',
    desc: 'Entre la iglesia de San Francisco, al final de la costanera, y la galería Meštrović: el Museo de Monumentos Arqueológicos Croatas y el paseo junto al mar.',
    tip: 'La galería reúne obras de Ivan Meštrović, el célebre escultor croata.',
    nombra: ['b:wd-Q26256586', 'b:wd-Q854533', 'b:wd-Q6096967'],
    hechos: [
      { dato: 'La galería Meštrović contiene obras de Ivan Meštrović, famoso escultor croata', fuente: 'wikivoyage:en:Split' },
    ],
    refs: ['Wikivoyage'],
  },
];
