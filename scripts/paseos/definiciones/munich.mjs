// Paseos a pie de Múnich (v58.38): los 5 de siempre, revisados con el método de la v58.21. Conservan su id (deSiempre) y su orden.
// Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-mu-altstadt', deSiempre: true,
    nombre: 'Casco antiguo: del Karlstor al Hofbräuhaus',
    wiki: 'Altstadt (Munich)',
    anclas: ['osm:w337563866@0.344', 'osm:w425937031@0.361', 'osm:w4016224@0.03', 'osm:w35829390@0.389', 'osm:w1168914701@0.446', 'osm:w511751310@0.749'],
    desde: 'Karlstor', hasta: 'Hofbräuhaus',
    desc: 'Entre el Karlstor y el Hofbräuhaus, por la peatonal del casco antiguo: la Frauenkirche con sus dos cúpulas, la Marienplatz con el ayuntamiento y el Viktualienmarkt.',
    tip: 'En la Frauenkirche, apenas cruzás la entrada, buscá la huella oscura sobre una baldosa amarilla: según la leyenda es la pisada del diablo.',
    nombra: ['b:wd-Q567400', 'b:mu-frauenkirche', 'b:mu-marienplatz', 'b:mu-viktualien', 'b:mu-hofbrauhaus'],
    hechos: [
      { dato: 'El Karlstor es una de las tres puertas góticas de la muralla medieval que siguen en pie', fuente: 'wikivoyage:en:Munich/Ludwigsvorstadt-Isarvorstadt' },
      { dato: 'La Frauenkirche, catedral de Múnich, tiene dos torres con cúpulas en forma de cebolla', fuente: 'wikivoyage:en:Munich/Altstadt' },
      { dato: 'Según la leyenda, la huella negra sobre una baldosa amarilla en la entrada de la Frauenkirche es del diablo', fuente: 'wikivoyage:en:Munich/Altstadt' },
      { dato: 'El Viktualienmarkt es un mercado al aire libre que se extiende desde la Marienplatz', fuente: 'wikivoyage:en:Munich/Altstadt' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-mu-residenz', deSiempre: true,
    nombre: 'Odeonsplatz, la Residenz y el Hofgarten',
    wiki: 'Munich Residenz',
    anclas: ['osm:w35829390@0.389', 'osm:w364875155@0.101', 'osm:w26797154@0.832', 'osm:w25505400@0.472'],
    desde: 'Marienplatz', hasta: 'Hofgarten',
    desc: 'Entre la Marienplatz y el Hofgarten: la Residenz, el palacio de la dinastía Wittelsbach, y la Odeonsplatz, con la Feldherrnhalle y la iglesia de los Teatinos.',
    tip: 'Asomate a la iglesia de los Teatinos, de barroco italiano: se levantó para agradecer el nacimiento del heredero de la dinastía.',
    nombra: ['b:mu-marienplatz', 'b:mu-residenz', 'b:mu-feldherrnhalle', 'b:wd-Q259799', 'b:mu-hofgarten'],
    hechos: [
      { dato: 'La Residenz fue el palacio real y sede del gobierno de los Wittelsbach; se reconstruyó tras la guerra', fuente: 'wikivoyage:en:Munich/Altstadt' },
      { dato: 'La iglesia de los Teatinos, barroca italiana, se construyó desde 1662 en agradecimiento por el nacimiento del heredero', fuente: 'wikivoyage:en:Munich/Altstadt' },
      { dato: 'En la Odeonsplatz están la Feldherrnhalle, la iglesia de los Teatinos y la Residenz', fuente: 'wikivoyage:en:Munich' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-mu-englischer', deSiempre: true,
    nombre: 'Jardín Inglés: de la ola del Eisbach a la Torre China',
    wiki: 'Englischer Garten',
    anclas: ['osm:w512886959@0.986', 'osm:w257323684', 'b:wd-Q3995164'],
    desde: 'Puente sobre el Eisbach', hasta: 'Torre China',
    desc: 'Entre la ola del Eisbach, donde hay surfistas, y la Torre China: un recorrido por el Jardín Inglés que pasa por el Monopteros, un templete sobre una colina.',
    tip: 'Desde la colina del Monopteros hay buena vista del parque, y al pie de la Torre China funciona un biergarten.',
    nombra: ['osm:w512886959@0.986', 'osm:w257323684', 'b:wd-Q3995164'],
    hechos: [
      { dato: 'El Eisbach forma una ola estacionaria junto al puente de la Prinzregentenstraße, donde surfean', fuente: 'wikivoyage:en:Munich/North' },
      { dato: 'El Monopteros es un templete neogriego de 1836 sobre una colina artificial, con vista', fuente: 'wikivoyage:en:Munich/North' },
      { dato: 'La Torre China, de 1790 y reconstruida en 1952, tiene un biergarten', fuente: 'wikivoyage:en:Munich/North' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-mu-kunstareal', deSiempre: true,
    nombre: 'Barrio de los museos: Königsplatz y las Pinacotecas',
    wiki: 'Kunstareal',
    anclas: ['osm:w27222779@0.112', 'osm:w4592385@0.309', 'osm:w373507766', 'osm:w373507771'],
    desde: 'Lenbachhaus', hasta: 'Alte Pinakothek',
    desc: 'Entre el Lenbachhaus y la Alte Pinakothek, por el barrio de los museos: la Königsplatz, con sus propileos y la Gliptoteca, y la Pinakothek der Moderne.',
    tip: 'La Alte Pinakothek guarda una de las colecciones de Rubens más grandes del mundo: si te gusta la pintura, es la parada para entrar.',
    nombra: ['b:mu-lenbachhaus', 'b:wd-Q561084', 'b:wd-Q162077', 'b:mu-altepin', 'b:mu-moderne'],
    hechos: [
      { dato: 'El Lenbachhaus es una villa de estilo italiano terminada en 1891 con arte moderno y contemporáneo', fuente: 'wikivoyage:en:Munich/Maxvorstadt' },
      { dato: 'En la Königsplatz están los propileos, la Gliptoteca y el museo de antigüedades, en estilo clásico', fuente: 'wikivoyage:en:Munich' },
      { dato: 'La Alte Pinakothek tiene una colección de Rubens enorme, de las mayores del mundo', fuente: 'wikivoyage:en:Munich/Maxvorstadt' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-mu-isar', deSiempre: true,
    nombre: 'Junto al Isar hasta el Deutsches Museum',
    wiki: 'Isar',
    anclas: ['osm:w306093992@0.855', 'osm:w145628204@0', 'osm:w113611093@1'],
    desde: 'Maximilianeum', hasta: 'Deutsches Museum',
    desc: 'Entre el Maximilianeum, sede del parlamento de Baviera, y la isla del Deutsches Museum, por la orilla del Isar, el río que cruza la ciudad.',
    tip: 'El Deutsches Museum de ciencia y tecnología es enorme y ocupa una isla entera del río: conviene elegir antes qué salas ver.',
    nombra: ['wd:Q266759', 'b:mu-deutsches'],
    hechos: [
      { dato: 'El Maximilianeum es la sede del parlamento de Baviera', fuente: 'wikivoyage:en:Munich/Haidhausen' },
      { dato: 'El Deutsches Museum, de ciencia y tecnología, ocupa una isla del Isar y es enorme', fuente: 'wikivoyage:en:Munich/Ludwigsvorstadt-Isarvorstadt' },
    ],
    refs: ['Wikivoyage'],
  },
];
