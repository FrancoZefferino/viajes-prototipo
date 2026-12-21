// Paseos a pie de Lucerna (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: el recinto del Löwendenkmal como última ancla (el servicio de rutas a pie no entra al recinto: queda a 53 m de la traza y con el recinto como ancla el rodeo supera 1,5); el
// KKL por su punto central en Belanco (ancla a 30 m y rodeo de 1,50 hacia la Kapellbrücke: se ancla en la Europaplatz); la Jesuitenkirche (a 118 m de la traza del primer paseo, no se nombra).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-lucerna-kkl-kapellbrucke-spreuerbrucke',
    nombre: 'Lucerna: del KKL a la Kapellbrücke y la Spreuerbrücke',
    wiki: 'Kapellbrücke',
    anclas: ['osm:w1077001232@1', 'osm:w265741898@0', 'osm:w265741898@1', 'osm:w388654300@0.5', 'osm:w1323182069@0.5', 'osm:w135207226@0.5', 'b:wd-Q680284'],
    desde: 'KKL Luzern', hasta: 'Spreuerbrücke',
    desc: 'Entre el KKL, el edificio de Jean Nouvel con salas de conciertos, y la Spreuerbrücke, el paseo pasa por la Kapellbrücke, con su torre de agua, y por el casco antiguo de Lucerna, un laberinto de calles, pasajes y plazas muy bien conservado.',
    tip: 'A lo largo de su historia, la torre de la Kapellbrücke tuvo varios usos, entre ellos el de calabozo.',
    nombra: ['b:wd-Q665311', 'b:wd-Q25225', 'b:wd-Q2551817', 'b:wd-Q680284'],
    hechos: [
      { dato: 'El KKL es un edificio espectacular diseñado por Jean Nouvel, con varias salas de conciertos y el Museo de Arte de Lucerna', fuente: 'wikivoyage:en:Lucerne' },
      { dato: 'La Kapellbrücke es un símbolo de Lucerna: sus vigas llevan pinturas de la vida de la ciudad y de la historia suiza, y su torre tuvo varios usos, entre ellos el de calabozo', fuente: 'wikivoyage:en:Lucerne' },
      { dato: 'La Spreuerbrücke es el otro puente peatonal de madera que se conserva en el centro de Lucerna y tiene pinturas de la Danza de la Muerte', fuente: 'wikivoyage:en:Lucerne' },
      { dato: 'El casco antiguo de Lucerna es pequeño pero está muy bien conservado, con un laberinto de calles, pasajes y plazas', fuente: 'wikivoyage:en:Lucerne' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-lucerna-museggmauer-lowendenkmal',
    nombre: 'Lucerna: de la Museggmauer al Löwendenkmal',
    wiki: 'Lion Monument',
    anclas: ['osm:w134989580@1', 'osm:w134989579@0.5', 'osm:w94851948@0.5', 'osm:w134989581@0.5', 'osm:w1420422962@0.651', 'osm:w135207200@1'],
    desde: 'Museggmauer', hasta: 'Löwendenkmal',
    desc: 'Entre la Museggmauer, la muralla medieval que se conserva casi entera, y el Löwendenkmal, el monumento al león, el paseo pasa cerca del Bourbaki Panorama, el Alpineum y el Gletschergarten.',
    tip: 'El Gletschergarten muestra cómo los glaciares labraron la roca y suma un museo de curiosidades y un laberinto de espejos.',
    nombra: ['b:wd-Q1571757', 'b:wd-Q688214', 'b:wd-Q895178', 'b:wd-Q4735602', 'b:wd-Q1531237'],
    hechos: [
      { dato: 'El Löwendenkmal es una escultura de un león herido, diseñada por Bertel Thorvaldsen, que recuerda a los guardias suizos muertos en 1792', fuente: 'wikivoyage:en:Lucerne' },
      { dato: 'La Museggmauer es parte de una muralla levantada en 1386 que se conserva casi entera y tiene un tramo que se puede recorrer', fuente: 'wikivoyage:en:Lucerne' },
      { dato: 'El Gletschergarten muestra el tallado de la roca por los glaciares y suma un museo de curiosidades y un laberinto de espejos', fuente: 'wikivoyage:en:Lucerne' },
      { dato: 'El Alpineum es un museo con un diorama dedicado a los Alpes', fuente: 'wikivoyage:en:Lucerne' },
      { dato: 'El Bourbaki Panorama es una pintura panorámica circular', fuente: 'wikivoyage:en:Lucerne' },
    ],
    refs: ['Wikivoyage'],
  },
];
