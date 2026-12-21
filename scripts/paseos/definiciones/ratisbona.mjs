// Paseos a pie de Ratisbona (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-ratisbona-puente-piedra-rathaus-alte-kapelle',
    nombre: 'Ratisbona: del Puente de Piedra al Altes Rathaus y a la Alte Kapelle',
    wiki: 'Stone Bridge (Regensburg)',
    anclas: ['b:wd-Q695095', 'b:wd-Q439447', 'b:wd-Q280268', 'b:wd-Q28805444'],
    desde: 'Puente de Piedra', hasta: 'Alte Kapelle',
    desc: 'El paseo sale del Puente de Piedra, sobre el Danubio, junto a la Historische Wurstkuchl, sigue hasta el Altes Rathaus, sede de la antigua Dieta del Imperio, pasa por la catedral de San Pedro y termina en la Alte Kapelle, la basílica de Nuestra Señora.',
    tip: 'La Historische Wurstkuchl, a orillas del Danubio, pasa por ser uno de los puestos de comida rápida más antiguos del mundo.',
    nombra: ['b:wd-Q695095', 'b:wd-Q1620922', 'b:wd-Q439447', 'b:wd-Q280268', 'b:wd-Q28805444'],
    hechos: [
      { dato: 'El Puente de Piedra se construyó entre 1135 y 1146, es hoy un puente peatonal y conecta el centro con Stadtamhof', fuente: 'wikivoyage:en:Regensburg' },
      { dato: 'Ratisbona fue sede de la Dieta Perpetua del Sacro Imperio entre 1663 y 1806, y el museo del Altes Rathaus trata del Imperio', fuente: 'wikivoyage:en:Regensburg' },
      { dato: 'La construcción de la catedral de San Pedro empezó en 1273 y terminó en 1872, tras casi seiscientos años de obras', fuente: 'wikivoyage:en:Regensburg' },
      { dato: 'La Historische Wurstkuchl, una taberna junto al Danubio, se considera uno de los puestos de comida rápida más antiguos del mundo y sigue sirviendo platos de salchichas', fuente: 'wikivoyage:en:Regensburg' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-ratisbona-jakobskirche-neupfarrkirche-emmeram',
    nombre: 'Ratisbona: de la Jakobskirche a la Neupfarrkirche y a San Emmeram',
    wiki: 'Scots Monastery, Regensburg',
    anclas: ['b:wd-Q315413', 'osm:w42440319@0.966', 'b:wd-Q260633'],
    desde: 'Jakobskirche', hasta: 'San Emmeram',
    desc: 'El paseo sale de la Jakobskirche, la antigua iglesia de los monjes escoceses, cruza el centro hasta la Neupfarrkirche, en la plaza central de la ciudad, y termina en la abadía y el palacio de San Emmeram, de la casa Thurn und Taxis.',
    tip: 'El portal norte de la Jakobskirche, oscuro y lleno de esculturas enigmáticas, es su elemento arquitectónico más famoso.',
    nombra: ['b:wd-Q315413', 'osm:w42440319@0.966', 'b:wd-Q260633', 'b:wd-Q872592'],
    hechos: [
      { dato: 'La Jakobskirche se fundó hacia 1070 por misioneros hiberno-escoceses y estuvo casi siempre en manos de monjes irlandeses y escoceses', fuente: 'wikivoyage:en:Regensburg' },
      { dato: 'El palacio de San Emmeram es de la casa principesca Thurn und Taxis, que tuvo un papel central en los servicios postales de Europa', fuente: 'wikivoyage:en:Regensburg' },
      { dato: 'La Neupfarrkirche es una iglesia protestante en la plaza central de Ratisbona y sus primeras estructuras se levantaron en 1519', fuente: 'wikivoyage:en:Regensburg' },
    ],
    refs: ['Wikivoyage'],
  },
];
