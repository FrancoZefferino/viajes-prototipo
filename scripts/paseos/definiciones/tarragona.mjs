// Paseos a pie de Tarragona (v58.26). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: recorrer el Passeig Arqueològic sobre las murallas (el servicio de rutas a pie no lo transita y el recorrido se iba por las calles del casco antiguo; queda como lugar nombrado junto al Portal del Roser).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-tarragona-balco-anfiteatro-circo-catedral',
    nombre: 'Tarragona: del Balcó al Anfiteatro, el Circo y la Catedral',
    wiki: 'Tarragona Amphitheatre',
    anclas: ['b:wd-osmn1512085710', 'b:wd-Q2746482', 'b:wd-Q2629538', 'osm:w713932217@0.162'],
    desde: 'Balcó del Mediterrani', hasta: 'Catedral de Tarragona',
    desc: 'Se parte del Balcó del Mediterrani, el mirador al final de la Rambla, y se sigue hasta el anfiteatro romano, que mira al mar; después viene el circo romano y, por las calles de la ciudad vieja, la catedral.',
    tip: 'El anfiteatro queda junto al mar, muy cerca del Balcó; en el circo se pueden recorrer algunos pasadizos y bóvedas del subsuelo.',
    nombra: ['b:wd-osmn1512085710', 'b:wd-Q2746482', 'b:wd-Q2629538', 'b:wd-Q974716'],
    hechos: [
      { dato: 'El Balcó del Mediterrani es una plaza elevada en el extremo sureste de la Rambla, con vistas al mar y al puerto sin la carretera ni las vías del tren de la costa; la estatua es del almirante Roger de Llúria, que sirvió a Aragón y derrotó a los franceses', fuente: 'wikivoyage:en:Tarragona' },
      { dato: 'El anfiteatro romano se construyó hacia el año 100, mira al mar y dejó de usarse en el siglo IV, cuando se levantaron dentro una iglesia y un cementerio visigodos; fue restaurado en parte', fuente: 'wikivoyage:en:Tarragona' },
      { dato: 'El circo, una pista de carreras de carros, se construyó a fines del siglo I, en el reinado de Domiciano; queda solo una parte de la estructura, pero se ven algunos pasadizos y bóvedas del subsuelo', fuente: 'wikivoyage:en:Tarragona' },
      { dato: 'La catedral mezcla diseño románico y gótico, se levantó entre los siglos XII y XIV y tiene unas diecinueve capillas; el claustro tiene un trabajo en piedra románico excelente y alberga el Museo Diocesano', fuente: 'wikivoyage:en:Tarragona' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-tarragona-roser-castellarnau-sant-antoni',
    nombre: 'Tarragona: del Portal del Roser a Sant Antoni por el casco antiguo',
    wiki: 'Tarragona Cathedral',
    anclas: ['osm:n9872339930', 'b:wd-osmw106474109', 'b:wd-osmw78239217', 'osm:w713932217@0.162', 'b:wd-Q4895510'],
    desde: 'Portal del Roser', hasta: 'Portal de Sant Antoni',
    desc: 'Se arranca en el Portal del Roser, la puerta noroeste de la ciudad vieja, y se cruza el casco antiguo por la Casa Castellarnau y la plaza de la catedral hasta el Portal de Sant Antoni, donde queda la Casa Canals. Fuera del Portal del Roser empieza el Passeig Arqueològic, el sendero sobre las murallas, que este recorrido no incluye.',
    tip: 'La Casa Canals, junto al Portal de Sant Antoni, es una mansión decorada al estilo recargado del siglo XIX.',
    nombra: ['osm:n9872339930', 'osm:w1073495452@0', 'b:wd-osmw106474109', 'b:wd-osmw78239217', 'b:wd-Q974716', 'b:wd-osmw106474111', 'b:wd-Q4895510'],
    hechos: [
      { dato: 'El Portal del Roser es la puerta noroeste de la ciudad vieja y el lugar natural para iniciar una visita a su historia romana', fuente: 'wikivoyage:en:Tarragona' },
      { dato: 'El Passeig Arqueològic recorre la mejor sección de las murallas de la ciudad, levantadas en el siglo II y modificadas en la Edad Media y en el siglo XVIII', fuente: 'wikivoyage:en:Tarragona' },
      { dato: 'La Casa Castellarnau es una mansión del siglo XV con una mezcla de estilos', fuente: 'wikivoyage:en:Tarragona' },
      { dato: 'La Casa Canals es una mansión decorada al estilo recargado del siglo XIX para mostrar la riqueza de la familia Canals y alojar a su huésped, el rey Carlos IV', fuente: 'wikivoyage:en:Tarragona' },
      { dato: 'El Museo de Arte Moderno muestra pintura y escultura del siglo XX en un conjunto de casas del siglo XVIII unidas entre sí', fuente: 'wikivoyage:en:Tarragona' },
    ],
    refs: ['Wikivoyage'],
  },
];
