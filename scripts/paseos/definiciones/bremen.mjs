// Paseos a pie de Bremen (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-bremen-schnoor-rathaus-schlachte',
    nombre: 'Bremen: del Schnoor al Rathaus, la Böttcherstraße y la Schlachte',
    wiki: 'Bremen City Hall',
    anclas: ['b:wd-Q538341', 'b:wd-Q19479', 'osm:w165241891@0.5', 'b:wd-Q2237803'],
    desde: 'Schnoor', hasta: 'Schlachte',
    desc: 'Entre el Schnoor, el barrio histórico de callejuelas y casas de entramado, y la Schlachte, la ribera del río Weser, el paseo pasa por la catedral de San Pedro, la plaza del mercado, con el Rathaus y el Roland, y la Böttcherstraße.',
    tip: 'La estatua del Roland, frente al Rathaus, es el caballero Roland, héroe de un poema medieval.',
    nombra: ['b:wd-Q538341', 'b:wd-Q695038', 'b:wd-Q907750', 'b:wd-Q19479', 'b:wd-Q19665', 'b:wd-Q531367', 'b:wd-Q2237803'],
    hechos: [
      { dato: 'El Schnoor es el barrio más antiguo de Bremen, con calles estrechas y casas de entramado de madera de entre los siglos XV y XVIII', fuente: 'wikivoyage:en:Bremen' },
      { dato: 'El Rathaus es uno de los más bellos de Europa y está en la lista de Patrimonio Mundial de la UNESCO; es de principios del siglo XV', fuente: 'wikivoyage:en:Bremen' },
      { dato: 'La Böttcherstraße es una calle Jugendstil, de art nouveau, que va de la plaza del mercado hacia el río, con muchas fachadas notables', fuente: 'wikivoyage:en:Bremen' },
    ],
    refs: ['Wikivoyage'],
  },
];
