// Paseos a pie de Marsella (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: el Vallon des Auffes desde el Palais du Pharo (el Pharo queda en una punta: el recorrido entra y sale y repite el 12 % del camino, y comparte el 40 % con el paseo del Pharo; hacerlo pediría un límite más flojo y no se cambió).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-marsella-panier-charite-major',
    nombre: 'Marsella: del Vieux-Port al Panier y la Vieille Charité',
    wiki: 'Vieille Charité',
    anclas: ['wd:Q2422203', 'osm:w32063098@0.568', 'wd:Q1065120', 'osm:w442019509@0.154'],
    desde: 'Hôtel de Ville', hasta: 'Place de la Major',
    desc: 'El paseo sale del Hôtel de Ville, sobre el Vieux-Port, recorre las calles del Panier, el barrio más antiguo de la ciudad, pasa por la Vieille Charité y termina en la plaza de la catedral de la Major.',
    tip: 'Las calles del Panier son angostas y empinadas; conviene ir con calzado cómodo.',
    nombra: ['wd:Q2422203', 'wd:Q1065120', 'b:wd-Q1419757'],
    hechos: [
      { dato: 'Le Panier es el centro histórico de la ciudad y un barrio de calles angostas y empinadas', fuente: 'wikivoyage:en:Marseille' },
      { dato: 'La Vieille Charité es un viejo monumento, antes un alojamiento de caridad para los pobres y hoy sede de museos y exposiciones', fuente: 'wikivoyage:en:Marseille' },
      { dato: 'La catedral de la Major es una catedral de estilo bizantino-romano, en el lado oeste del barrio de Le Panier', fuente: 'wikivoyage:en:Marseille' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-marsella-vieux-port-saint-victor-pharo',
    nombre: 'Marsella: del Vieux-Port a Saint-Victor y al Palais du Pharo',
    wiki: 'Palais du Pharo',
    anclas: ['b:wd-Q2121984', 'b:wd-Q1858504', 'b:wd-Q1906882'],
    desde: 'Quai des Belges', hasta: 'Palais du Pharo',
    desc: 'El paseo sale del Quai des Belges, en el Vieux-Port, pasa por la abadía de Saint-Victor y llega al Palais du Pharo, con su vista sobre el puerto.',
    tip: 'Desde el Palais du Pharo hay una linda vista del puerto.',
    nombra: ['b:wd-Q2121984', 'b:wd-Q1858504', 'b:wd-Q1906882'],
    hechos: [
      { dato: 'En el Vieux-Port, ver a los pescadores vender su pesca en subasta es algo que no hay que perderse', fuente: 'wikivoyage:en:Marseille' },
      { dato: 'Desde el Palais du Pharo hay una linda vista del puerto', fuente: 'wikivoyage:en:Marseille' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-marsella-canebiere-longchamp',
    nombre: 'Marsella: de la Canebière al Palais Longchamp',
    wiki: 'Palais Longchamp',
    anclas: ['b:wd-Q2121984', 'b:wd-Q2554649', 'osm:w34962297@0.855', 'b:wd-Q1619084'],
    desde: 'Quai des Belges', hasta: 'Palais Longchamp',
    desc: 'Del Quai des Belges, en el Vieux-Port, por la Canebière y el Boulevard Longchamp, hasta el Palais Longchamp, con sus museos y el parque que lo rodea.',
    tip: 'Alrededor del Palais Longchamp hay un parque catalogado como uno de los jardines notables de Francia.',
    nombra: ['b:wd-Q2121984', 'b:wd-Q2554649', 'osm:w34962297@0.855', 'b:wd-Q1619084'],
    hechos: [
      { dato: 'La Canebière es la famosa avenida que baja derecho hasta el puerto', fuente: 'wikivoyage:en:Marseille' },
      { dato: 'El Palais Longchamp alberga el Museo de Bellas Artes y el Museo de Historia Natural de la ciudad', fuente: 'wikivoyage:en:Marseille' },
      { dato: 'El parque que rodea al Palais Longchamp está catalogado por el Ministerio de Cultura francés como uno de los jardines notables de Francia', fuente: 'wikivoyage:en:Marseille' },
      { dato: 'El Boulevard Longchamp conecta el Palais Longchamp con el centro de la ciudad', fuente: 'wikivoyage:en:Marseille' },
    ],
    refs: ['Wikivoyage'],
  },
];
