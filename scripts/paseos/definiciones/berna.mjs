// Paseos a pie de Berna. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados (detalle en notas/berna.md):
//  - Rosengarten solo, desde la Nydeggbrücke: menos de 0,8 km.
//  - Bundesplatz, Kochergasse y museos: zigzags en la Kochergasse (tramo cerca del límite de rodeo) y un bucle en el final; lo reemplaza el paseo de la Bundesterrasse.
//  - Münster, Matte y Münsterplattform: unos 0,65 km, con escaleras y ascensor; demasiado corto.
//  - Junkerngasse como paseo propio: queda dentro del casco antiguo (superposición de más del 40 %).
//  - Zentrum Paul Klee, Gurten y Tierpark: fuera del centro; anclas a más de 1,2 km unas de otras.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-berna-zytglogge-munster-nydegg',
    nombre: 'Berna: de la Heiliggeistkirche a la Nydeggbrücke por el Zytglogge',
    wiki: 'Zytglogge',
    anclas: ['osm:w148218646@0.3', 'b:wd-Q1588585', 'b:wd-Q246105', 'osm:w4682098@0.44', 'osm:w225818272@0.5', 'osm:w306997716@0.122', 'osm:w4707429@0.9', 'osm:w89436339@0.4', 'osm:w89436339@0.95', 'osm:w4684618@0.5', 'osm:w4684618@1'],
    desde: 'Heiliggeistkirche', hasta: 'Nydeggbrücke',
    desc: 'Entre la Heiliggeistkirche y la Nydeggbrücke, el paseo recorre el casco antiguo, Patrimonio de la Humanidad, por la Spitalgasse, la Marktgasse, la Kramgasse y la Junkerngasse, con soportales, fuentes, el Käfigturm, el Zytglogge, la catedral y la Einsteinhaus, donde vivió Einstein.',
    tip: 'El reloj astronómico del Zytglogge marca, además de la hora, el mes, el signo del zodíaco y la fase de la luna.',
    nombra: ['b:wd-Q1595348', 'b:wd-Q1588585', 'b:wd-Q246105', 'b:wd-Q688315', 'b:wd-Q390003', 'b:wd-Q458115'],
    hechos: [
      { dato: 'El casco antiguo de Berna figura en la lista del Patrimonio Mundial de la UNESCO', fuente: 'wikivoyage:en:Bern' },
      { dato: 'Las calles del casco antiguo tienen soportales y están adornadas con fuentes y torres con reloj', fuente: 'wikivoyage:en:Bern' },
      { dato: 'Albert Einstein alquiló el departamento de la Kramgasse 49 mientras trabajaba en la oficina suiza de patentes; hoy es la Einsteinhaus', fuente: 'wikivoyage:en:Bern' },
      { dato: 'El reloj astronómico del Zytglogge indica, además de la hora, el mes, el día, el signo del zodíaco y la fase de la luna', fuente: 'wikivoyage:en:Bern' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-berna-botanischer-garten-barenpark-rosengarten',
    nombre: 'Berna: del Botanischer Garten al Rosengarten por el BärenPark',
    wiki: 'Bern Botanical Garden',
    anclas: ['b:wd-Q894639', 'osm:w23455684@0.6', 'osm:w25695248@0.02', 'osm:w25695248@0.55', 'osm:w45820819@0.5', 'osm:w25695249@0.9', 'osm:w990143363@0.5', 'osm:w268434719@0.5', 'osm:w667535642@0.5', 'osm:n32606783'],
    desde: 'Botanischer Garten', hasta: 'Rosengarten',
    desc: 'Entre el Botanischer Garten y el Rosengarten, el paseo pasa por la Altenbergstrasse, junto a la Untertorbrücke y al BärenPark, con vistas al casco antiguo desde el Rosengarten.',
    tip: 'El BärenPark ofrece a los osos un recinto sobre la orilla del Aare, donde pueden recorrer el lugar y nadar.',
    nombra: ['b:wd-Q894639', 'b:wd-Q665373', 'osm:w523340227', 'b:wd-Q2167108'],
    hechos: [
      { dato: 'El Rosengarten es un parque con una gran vista sobre el casco antiguo', fuente: 'wikivoyage:en:Bern' },
      { dato: 'El BärenPark es un recinto arbolado a lo largo de la ladera del río Aare, donde los osos pueden recorrer el lugar y nadar', fuente: 'wikivoyage:en:Bern' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-berna-bundesterrasse-kirchenfeld-museos',
    nombre: 'Berna: de la Bundesterrasse a los museos por la Kirchenfeldbrücke',
    wiki: 'Federal Palace of Switzerland',
    anclas: ['osm:w219338353@0.3', 'osm:w27132775@0.5', 'osm:w27132775@0.97', 'osm:w306671301@0.5', 'osm:w312023466@0.5', 'osm:w312022667@0.5', 'osm:w250133220@0.5', 'osm:w536897929@0.5', 'osm:w536853481@0.95'],
    desde: 'Bundesterrasse', hasta: 'Naturhistorisches Museum Bern',
    desc: 'Entre la Bundesterrasse, junto al Palacio Federal, sede del gobierno y del parlamento suizos, y el Naturhistorisches Museum Bern, el paseo pasa por la Kirchenfeldbrücke y la Helvetiaplatz, donde están el Bernisches Historisches Museum y el museo ALPS.',
    tip: 'El ALPS, o Museo Alpino Suizo, presenta las montañas del país: su geología, los glaciares, el clima, la fauna y el alpinismo.',
    nombra: ['b:wd-Q30911', 'wd:Q1743111', 'osm:w266767212', 'b:wd-Q670058', 'b:wd-Q452375', 'b:wd-Q1286799'],
    hechos: [
      { dato: 'El Palacio Federal es la sede del gobierno suizo (Consejo Federal) y del parlamento (Consejo Nacional y Consejo de los Estados)', fuente: 'wikivoyage:es:Berna' },
      { dato: 'El Bernisches Historisches Museum (Bern Historical Museum) está en la Helvetiaplatz 5', fuente: 'wikivoyage:en:Bern' },
      { dato: 'El ALPS (Swiss Alpine Museum, Museo Alpino Suizo) está en la Helvetiaplatz 4 y trata de las montañas suizas: geología, glaciares, clima, fauna y alpinismo', fuente: 'wikivoyage:en:Bern' },
    ],
    refs: ['Wikivoyage'],
  },
];
