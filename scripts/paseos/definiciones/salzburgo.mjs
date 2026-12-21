// Paseos a pie de Salzburgo (v58.24). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: la fortaleza con la Nonnberg (el recorrido pide una ida y vuelta al espolón), la Hellbrunner Allee (hay un hueco de más de un kilómetro sin vías en lo bajado), Leopoldskron (sus caminos no tienen nombre) y la ribera del Salzach.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-salzburgo-altstadt',
    nombre: 'La Altstadt: de la Kapitelplatz al Festspielhaus',
    wiki: 'Getreidegasse',
    anclas: ['osm:w24411904@0.9', 'osm:w166441114@0.5', 'osm:w166441108@0.5', 'osm:w166441119@0.5', 'osm:w166441112@0.5', 'osm:w161998871@0.5', 'osm:w104908655@0.02', 'b:wd-Q3327039', 'osm:w178268653@0.9', 'osm:w64132700@0.6'],
    desde: 'Kapitelplatz', hasta: 'Hofstallgasse (Festspielhaus)',
    desc: 'El casco antiguo de punta a punta: sale de la Kapitelplatz, bordea la catedral hasta la Mozartplatz, cruza la Residenzplatz y el Alter Markt, recorre la Getreidegasse, con la casa donde nació Mozart, y sigue por la Hofstallgasse, junto al Festspielhaus.',
    tip: 'En la Getreidegasse conviene mirar hacia arriba: los comercios cuelgan sobre la calle carteles de oficio al estilo antiguo.',
    nombra: ['osm:w24411904', 'b:wd-Q258908', 'b:wd-Q1951321', 'b:wd-Q875360', 'wd:Q438094', 'b:wd-Q688477', 'b:wd-Q3327039', 'osm:w64132700', 'b:wd-Q669768'],
    hechos: [
      { dato: 'El casco antiguo de Salzburgo es Patrimonio de la Humanidad y se destaca por su arquitectura barroca bien conservada', fuente: 'wikivoyage:en:Salzburg' },
      { dato: 'Pasada la catedral, alejándose del río, hay un tablero de ajedrez gigante pintado en el suelo', fuente: 'wikivoyage:en:Salzburg' },
      { dato: 'El mercado navideño ocupa las tres plazas que rodean la catedral: Domplatz, Kapitelplatz y Residenzplatz', fuente: 'wikivoyage:en:Salzburg' },
      { dato: 'La Mozartplatz tiene un monumento a Mozart y la Residenzplatz es conocida por su fuente', fuente: 'wikivoyage:en:Salzburg' },
      { dato: 'En el Alter Markt hay comercios antiguos, entre ellos una farmacia cuyo interior vale la pena mirar', fuente: 'wikivoyage:en:Salzburg' },
      { dato: 'La Getreidegasse es una calle larga y angosta, paralela al río, llena de tiendas y famosa por los carteles de oficio que cuelgan de cada comercio', fuente: 'wikivoyage:en:Salzburg' },
      { dato: 'Mozart nació el 27 de enero de 1756 en la casa de la Getreidegasse 9, donde su familia vivió entre 1747 y 1773; hoy es un museo', fuente: 'wikivoyage:en:Salzburg' },
      { dato: 'El Festival de Salzburgo lo fundaron en 1920 Hugo von Hofmannsthal, Max Reinhardt y Richard Strauss', fuente: 'wikivoyage:en:Salzburg' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-salzburgo-monchsberg',
    nombre: 'El Mönchsberg: de la fortaleza al Museum der Moderne',
    wiki: 'Mönchsberg',
    anclas: ['osm:w114584724@0.5', 'osm:w777253890@0.5', 'osm:w38029084@0.5', 'osm:w37976325@0.5', 'osm:n3809979231', 'b:wd-Q1775271'],
    desde: 'Fortaleza de Hohensalzburg', hasta: 'Museum der Moderne (Mönchsberg)',
    desc: 'Por la cresta del Mönchsberg, el monte rocoso que domina el casco antiguo: sale de la fortaleza de Hohensalzburg, sigue por el Oskar-Kokoschka-Weg, pasa por el mirador de la Richterhöhe y por el Dr.-Ludwig-Prähauser-Weg hasta el Museum der Moderne, sobre el acantilado.',
    tip: 'En la Richterhöhe hay un mirador: vale la pena detenerse y mirar la ciudad desde arriba.',
    nombra: ['b:wd-Q679292', 'osm:w37976325', 'osm:n3809979231', 'osm:w177378542', 'b:wd-Q1775271'],
    hechos: [
      { dato: 'El Mönchsberg es una montaña dentro de la ciudad de Salzburgo', fuente: 'wikidata:Q1329815' },
      { dato: 'Hohensalzburg se construyó en 1077 y se amplió en los siglos siguientes; es uno de los mayores castillos medievales de Europa', fuente: 'wikivoyage:en:Salzburg' },
      { dato: 'Desde la fortaleza hay vistas de Salzburgo y de los Alpes', fuente: 'wikivoyage:en:Salzburg' },
      { dato: 'La Richterhöhe figura como mirador (tourism=viewpoint)', fuente: 'osm:n3809979231' },
      { dato: 'El Museum der Moderne está sobre el acantilado que domina el casco antiguo y muestra arte de los siglos XX y XXI', fuente: 'wikivoyage:en:Salzburg' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
  {
    id: 'w-salzburgo-mirabell-kapuzinerberg',
    nombre: 'De los jardines de Mirabell al Kapuzinerberg',
    wiki: 'Mirabell Palace',
    anclas: ['b:wd-Q250852', 'osm:w489519548', 'osm:w24411874@0.5', 'osm:w24661707@1', 'osm:w110562121@0.182', 'osm:w118514418@0.292', 'osm:w118514421@0.771', 'osm:w118514075@0.979', 'osm:w118514075@0.592', 'osm:w118514075@0.399', 'osm:w118514075@0.012', 'osm:n1575992395'],
    desde: 'Mirabellgarten', hasta: 'Franziskischlössl',
    desc: 'Del palacio de Mirabell al bosque del Kapuzinerberg: sale de sus jardines, cruza la Makartplatz y la Dreifaltigkeitsgasse hasta la Linzer Gasse, la calle peatonal, y sigue por el Stefan-Zweig-Weg hasta el mirador del Franziskischlössl.',
    tip: 'En el Kapuzinerberg hay varios miradores a lo largo del camino: vale la pena parar en cada uno para ver la ciudad y los Alpes.',
    nombra: ['b:wd-Q250852', 'osm:w489519548', 'osm:w24411874', 'osm:w24661707', 'osm:w118514421', 'osm:n1575992395'],
    hechos: [
      { dato: 'El palacio de Mirabell lo hizo construir un arzobispo para su amante; sus jardines tienen un Jardín de los Enanos y un Jardín de las Rosas', fuente: 'wikivoyage:en:Salzburg' },
      { dato: 'La casa de Mozart de la Makartplatz fue reconstruida tras la Segunda Guerra Mundial y abrió al público en 1996', fuente: 'wikivoyage:en:Salzburg' },
      { dato: 'La Linzer Gasse es una calle peatonal', fuente: 'osm:w24661707' },
      { dato: 'Al Kapuzinerberg se entra por la Linzer Gasse, en la parte vieja de la ciudad', fuente: 'wikivoyage:en:Salzburg' },
      { dato: 'Hasta la cima hay varios caminos: una calle pavimentada sin tránsito o un sendero de bosque con escalones, con varios miradores en el trayecto', fuente: 'wikivoyage:en:Salzburg' },
      { dato: 'En lo alto del Kapuzinerberg está el fortín Franziskischlössl, hoy un restaurante', fuente: 'wikivoyage:en:Salzburg' },
      { dato: 'El Franziskischlössl figura como mirador (tourism=viewpoint)', fuente: 'osm:n1575992395' },
    ],
    refs: ['Wikivoyage'],
  },
];
