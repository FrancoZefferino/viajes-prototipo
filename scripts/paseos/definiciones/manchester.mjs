// Paseos a pie de Mánchester (v58.40). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-manchester-catedral-st-peter-square',
    nombre: 'El centro: de la Catedral a St Peter\'s Square',
    wiki: 'Manchester Town Hall',
    anclas: ['osm:w353469834@0.299', 'osm:w354200307@0.952', 'osm:w30088882@0', 'osm:w4857553@0.036', 'osm:w155729950@0.75', 'osm:w28107468@0.869'],
    desde: 'Catedral de Mánchester', hasta: 'Biblioteca Central',
    desc: 'Entre la Catedral de Mánchester y la Biblioteca Central, por el centro: Exchange Square, St Ann y el Royal Exchange, Albert Square con el ayuntamiento y St Peter\'s Square.',
    tip: 'El Royal Exchange fue el corazón del comercio mundial del algodón; el ayuntamiento, obra de Alfred Waterhouse, es una joya del neogótico.',
    nombra: ['wd:Q3445926', 'wd:Q7592459', 'b:wd-Q971811', 'b:wd-Q3061830', 'osm:w30088882@0', 'b:wd-Q4711262', 'b:wd-Q2578415', 'b:wd-Q7595337'],
    hechos: [
      { dato: 'El Royal Exchange fue el corazón comercial de Mánchester y del comercio mundial del algodón', fuente: 'wikivoyage:en:Manchester/Victoria-Shopping District' },
      { dato: 'El ayuntamiento es una obra neogótica de Alfred Waterhouse', fuente: 'wikivoyage:en:Manchester/Spinningfields-Albert Square' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-manchester-castlefield-museo-del-pueblo',
    nombre: 'Castlefield: del Museo de Ciencia al Museo del Pueblo',
    wiki: 'Science and Industry Museum',
    anclas: ['osm:w732478288@0.903', 'osm:w941074033@1', 'osm:w1220701556@0.173', 'osm:w119868797@0.196', 'osm:w29419157@0.486'],
    desde: 'Museo de Ciencia e Industria', hasta: 'Museo de Historia del Pueblo',
    desc: 'Entre el Museo de Ciencia e Industria y el Museo de Historia del Pueblo, por Castlefield: los canales, Deansgate, la biblioteca John Rylands y la orilla del río Irwell.',
    tip: 'El Museo de Ciencia e Industria guarda la estación de tren de pasajeros más antigua del mundo que sigue en pie; en Castlefield se ve reconstruida parte del fuerte romano.',
    nombra: ['wd:Q1236267', 'b:wd-Q2638616', 'osm:w941074033@1', 'osm:w1220701556@0.173', 'b:wd-Q3374980'],
    hechos: [
      { dato: 'Manchester tiene la estación de tren de pasajeros más antigua del mundo que sigue en pie (Liverpool Road, en el museo de ciencia e industria)', fuente: 'wikivoyage:en:Manchester' },
      { dato: 'En Castlefield se reconstruyeron la puerta norte, parte del muro y otros edificios del fuerte romano, abiertos al público', fuente: 'wikivoyage:en:Manchester/Castlefield-Petersfield' },
    ],
    refs: ['Wikivoyage'],
  },
];
