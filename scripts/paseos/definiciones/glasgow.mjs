// Paseos a pie de Glasgow (v58.40). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-glasgow-buchanan-george-square-necropolis',
    nombre: 'El centro: de Buchanan Street a la Necrópolis',
    wiki: 'Glasgow Cathedral',
    anclas: ['osm:w381202305@0.717', 'osm:w381207142@0.458', 'osm:w4397805@0.137', 'osm:w4991183@0', 'osm:w387047944@0.45'],
    desde: 'Buchanan Street', hasta: 'Necrópolis',
    desc: 'Entre Buchanan Street y la Necrópolis, por el centro: Royal Exchange Square y la Galería de Arte Moderno, George Square, la catedral medieval y el puente peatonal de la colina.',
    tip: 'La catedral está dedicada a San Mungo, patrono de la ciudad, que está enterrado en la cripta; el ayuntamiento de 1888 es de estilo renacentista italiano.',
    nombra: ['osm:w381202305@0.717', 'b:wd-Q3094799', 'b:wd-Q5544754', 'b:wd-Q5566778', 'b:wd-Q1473348', 'b:wd-Q1529512'],
    hechos: [
      { dato: 'La catedral de Glasgow es gótica medieval, está dedicada a San Mungo, patrono de la ciudad, enterrado en la cripta', fuente: 'wikivoyage:en:Glasgow' },
      { dato: 'El ayuntamiento (City Chambers) se construyó en 1888 en estilo renacentista italiano', fuente: 'wikivoyage:en:Glasgow' },
      { dato: 'La Necrópolis está en la colina al este de la catedral y se llega más fácil por un puente peatonal', fuente: 'wikivoyage:en:Glasgow' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-glasgow-kelvingrove-universidad-jardin-botanico',
    nombre: 'West End: del Museo Kelvingrove al Jardín Botánico',
    wiki: 'Kelvingrove Art Gallery and Museum',
    anclas: ['osm:w4340835@0.925', 'osm:w4295443@0.564', 'osm:w1257563765@0.813', 'osm:w177461757@0.252', 'osm:w24233075@0.442'],
    desde: 'Museo Kelvingrove', hasta: 'Jardín Botánico',
    desc: 'Entre el Museo Kelvingrove y el Jardín Botánico, por el West End: el parque Kelvingrove junto al río Kelvin, la Universidad de Glasgow, Byres Road y los invernaderos del jardín.',
    tip: 'El museo Kelvingrove, de arenisca roja, abrió en 1901; la Universidad de Glasgow se fundó en 1451 y es la cuarta más antigua del Reino Unido.',
    nombra: ['b:wd-Q1061094', 'b:wd-Q493929', 'osm:w1257563765@0.813', 'osm:w177461757@0.252', 'b:wd-Q894634'],
    hechos: [
      { dato: 'El museo Kelvingrove, de arenisca roja, abrió en 1901', fuente: 'wikivoyage:en:Glasgow' },
      { dato: 'La Universidad de Glasgow se fundó en 1451 y es la cuarta más antigua del Reino Unido', fuente: 'wikivoyage:en:Glasgow' },
      { dato: 'El río Kelvin atraviesa el parque Kelvingrove', fuente: 'wikivoyage:en:Glasgow' },
      { dato: 'El Jardín Botánico tiene invernaderos, entre ellos el Kibble Palace del siglo XIX', fuente: 'wikivoyage:en:Glasgow' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-glasgow-riverside-science-centre',
    nombre: 'El río Clyde: del Museo Riverside al Centro de Ciencias',
    wiki: 'Riverside Museum',
    anclas: ['osm:w1095863635@0', 'osm:w12085049@0.022', 'osm:w222709052@1'],
    desde: 'Museo Riverside', hasta: 'Centro de Ciencias',
    desc: 'Entre el Museo Riverside y el Centro de Ciencias de Glasgow, por la orilla del río Clyde: el velero Glenlee, los edificios del recinto de eventos y un puente peatonal sobre el río.',
    tip: 'El Glenlee, junto al museo Riverside, es un velero de carga de tres mástiles de 1896; en 1990 iban a desguazarlo en Ferrol y lo remolcaron a Glasgow.',
    nombra: ['b:wd-Q7338547', 'osm:w170350466', 'b:wd-Q1807508'],
    hechos: [
      { dato: 'El Glenlee es un velero de carga de tres mástiles construido en 1896; estaba amarrado en Ferrol y en 1990, a punto de desguazarse, lo remolcaron a Glasgow', fuente: 'wikivoyage:en:Glasgow' },
    ],
    refs: ['Wikivoyage'],
  },
];
