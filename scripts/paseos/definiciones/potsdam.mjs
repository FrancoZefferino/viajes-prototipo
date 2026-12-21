// Paseos a pie de Potsdam (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-potsdam-brandenburger-tor-nauener-tor-alter-markt',
    nombre: 'Potsdam: de la Puerta de Brandeburgo al Alter Markt',
    wiki: 'Brandenburg Gate (Potsdam)',
    anclas: ['b:wd-Q695045', 'osm:w4778180@0.158', 'b:wd-Q438091'],
    desde: 'Puerta de Brandeburgo', hasta: 'Alter Markt',
    desc: 'El paseo sale de la Puerta de Brandeburgo de Potsdam, sigue hasta la Nauener Tor, a la entrada del Holländisches Viertel, el Barrio Holandés de casas de ladrillo rojo, y sigue hasta el Alter Markt, la plaza del casco histórico, junto al Stadtschloss y la Nikolaikirche.',
    tip: 'En el Alter Markt se puede entrar a la Nikolaikirche, que está en la misma plaza.',
    nombra: ['b:wd-Q695045', 'b:wd-Q316058', 'wd:Q895599', 'b:wd-Q438091'],
    hechos: [
      { dato: 'El Barrio Holandés lo construyó en el siglo XVIII el maestro de obras holandés Johann Boumann para atraer artesanos holandeses, y reúne 134 casas de ladrillo rojo en cuatro bloques', fuente: 'wikivoyage:en:Potsdam' },
      { dato: 'El Alter Markt es el centro histórico de Potsdam, con el Stadtschloss al lado y la Nikolaikirche en la plaza', fuente: 'wikivoyage:en:Potsdam' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-potsdam-alexandrowka-marmorpalais-cecilienhof',
    nombre: 'Potsdam: de Alexandrowka al Neuer Garten y al Cecilienhof',
    wiki: 'Cecilienhof',
    anclas: ['b:wd-Q622264', 'b:wd-Q573662', 'b:wd-Q321783'],
    desde: 'Alexandrowka', hasta: 'Cecilienhof',
    desc: 'El paseo sale de Alexandrowka, la colonia rusa de casas de madera, entra al Neuer Garten por el Marmorpalais, a orillas del lago, y termina en el Schloss Cecilienhof, donde se reunieron los líderes aliados en 1945.',
    tip: 'La casa n.º 2 de Alexandrowka tiene un museo y la n.º 4 un café.',
    nombra: ['b:wd-Q622264', 'b:wd-Q573662', 'b:wd-Q321783'],
    hechos: [
      { dato: 'Alexandrowka reúne casas de estilo ruso construidas para inmigrantes rusos; la casa n.º 2 tiene un museo y la n.º 4 un café', fuente: 'wikivoyage:en:Potsdam' },
      { dato: 'El Neuer Garten se creó en 1787 por Federico Guillermo II, en contraste con el parque barroco de Sanssouci, y alberga el Marmorpalais y el Cecilienhof', fuente: 'wikivoyage:en:Potsdam' },
      { dato: 'En el Neuer Garten se reunieron Attlee, Stalin y Truman para la Conferencia de Potsdam, al final de la Segunda Guerra Mundial', fuente: 'wikivoyage:en:Potsdam' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-potsdam-friedenskirche-sanssouci-neues-palais',
    nombre: 'Potsdam: de la Friedenskirche a Sanssouci y al Neues Palais',
    wiki: 'Sanssouci',
    anclas: ['b:wd-Q819742', 'b:wd-Q151330', 'b:wd-Q677478', 'b:wd-Q677383'],
    desde: 'Friedenskirche', hasta: 'Neues Palais',
    desc: 'El paseo sale de la Friedenskirche, entra al parque de Sanssouci, pasa por el palacio de Sanssouci, con su colección de pinturas, sigue por el palacio de la Orangerie y termina en el Neues Palais, en el extremo oeste del parque.',
    tip: 'El Neues Palais tiene una sala de conciertos, el Konzertsaal, de decoración rococó.',
    nombra: ['b:wd-Q819742', 'b:wd-Q151330', 'b:wd-Q677478', 'b:wd-Q677383'],
    hechos: [
      { dato: 'El parque de Sanssouci está en la lista del Patrimonio Mundial de la UNESCO, junto con sus edificios, como el palacio de Sanssouci y el Neues Palais', fuente: 'wikivoyage:en:Potsdam' },
      { dato: 'El palacio de Sanssouci es un palacio rococó con interiores muy decorados; en él se muestra una colección de pinturas', fuente: 'wikivoyage:en:Potsdam' },
      { dato: 'Una de las salas más notables del Neues Palais es el Konzertsaal, la sala de conciertos, de decoración rococó', fuente: 'wikivoyage:en:Potsdam' },
    ],
    refs: ['Wikivoyage'],
  },
];
