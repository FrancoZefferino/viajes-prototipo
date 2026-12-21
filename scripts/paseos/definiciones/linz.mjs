// Paseos a pie de Linz (v58.24). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: el Pöstlingberg (la cima es chica y sus caminos con nombre no alcanzan para un recorrido sin ida y vuelta), la Landstraße
// (calle comercial sin hechos propios que contar sin inventar) y el jardín botánico (sin caminos con nombre en lo bajado).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-linz-altstadt',
    nombre: 'De la Martinskirche a la catedral nueva por el casco antiguo',
    wiki: 'New Cathedral, Linz',
    anclas: ['osm:w814252833@0.9', 'osm:w91882845@0.5', 'osm:w35900993@1', 'osm:w192390597@0.5', 'osm:w19829240@0.5', 'osm:w131567865@0.5', 'osm:w13957118@0.5', 'osm:w1106896323@0.5', 'osm:w19794716@0.5', 'osm:w4364434@0.5', 'osm:w1055826620@0.5', 'osm:w586104545@0.5'],
    desde: 'Martinskirche', hasta: 'Catedral nueva (Mariendom)',
    desc: 'De la iglesia original más antigua de Austria a la más grande del país: pasa por la Martinskirche, el castillo, la Hofgasse y la Hauptplatz, con su Dreifaltigkeitssäule, sigue por la catedral vieja y la Herrenstraße y termina cerca de la catedral nueva.',
    tip: 'En la catedral nueva fijate en las vidrieras: una de ellas, la Linzer Fenster, cuenta escenas de la historia de la ciudad.',
    nombra: ['b:wd-Q1905704', 'b:wd-Q686508', 'b:wd-Q1257756', 'b:wd-Q437807', 'b:wd-Q257481', 'osm:w19829240', 'osm:w13957118', 'osm:w4364434'],
    hechos: [
      { dato: 'La Martinskirche se considera la iglesia original más antigua que se conserva en Austria: se documentó por primera vez en el año 799', fuente: 'wikivoyage:en:Linz' },
      { dato: 'El castillo de Linz se documentó por primera vez en el año 799 y el emperador Federico III lo reconstruyó por completo en 1477', fuente: 'wikivoyage:en:Linz' },
      { dato: 'La Dreifaltigkeitssäule de la Hauptplatz, de mármol blanco, se terminó en 1723 en agradecimiento por haberse librado de la guerra, el incendio y la peste', fuente: 'wikivoyage:en:Linz' },
      { dato: 'La catedral vieja, barroca, se construyó entre 1669 y 1678, y Anton Bruckner fue su organista entre 1856 y 1868', fuente: 'wikivoyage:en:Linz' },
      { dato: 'La catedral nueva, neogótica, es la iglesia más grande de Austria: su torre mide 134 m y caben 20.000 personas', fuente: 'wikivoyage:en:Linz' },
      { dato: 'La torre de la catedral nueva se limitó a 134 m porque no estaba permitido superar la de la catedral de San Esteban de Viena', fuente: 'wikivoyage:en:Linz' },
      { dato: 'Entre las vidrieras de la catedral nueva se destaca la Linzer Fenster, con escenas de la historia de Linz', fuente: 'wikivoyage:en:Linz' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-linz-danubio-cultura',
    nombre: 'La milla de la cultura: del Ars Electronica al Brucknerhaus',
    wiki: 'Lentos Art Museum',
    anclas: ['osm:w117357064@0.952', 'osm:w117357054@0.5', 'osm:w71308749@0.5', 'osm:w71308763@0.1', 'osm:w71308763@0.2', 'osm:w71308763@0.35'],
    desde: 'Ars Electronica Center', hasta: 'Brucknerhaus',
    desc: 'La milla de la cultura de Linz, a orillas del Danubio: sale del Ars Electronica Center, cruza el río por el Nibelungenbrücke, pasa frente al Lentos, con su fachada de vidrio que se ilumina en colores cambiantes, y sigue junto al río hasta el Brucknerhaus.',
    tip: 'Si te interesa el arte moderno, el Lentos guarda obras de Klimt, Schiele y Kokoschka.',
    nombra: ['b:wd-Q703964', 'osm:w117357054', 'b:wd-Q686531', 'wd:Q875317'],
    hechos: [
      { dato: 'Linz tiene una «milla de la cultura» junto al Danubio que reúne el Brucknerhaus, el museo Lentos y el Ars Electronica Center, este último en la orilla norte', fuente: 'wikivoyage:en:Linz' },
      { dato: 'El Lentos es un símbolo de Linz y tiene una llamativa fachada de vidrio que se ilumina de noche con colores que cambian', fuente: 'wikivoyage:en:Linz' },
      { dato: 'El Lentos reúne una gran colección de arte moderno, con obras representativas de Gustav Klimt, Egon Schiele y Oskar Kokoschka', fuente: 'wikivoyage:en:Linz' },
      { dato: 'El Ars Electronica Center es un museo de vanguardia que explora el potencial creativo de la tecnología, con exposiciones interactivas aptas para chicos', fuente: 'wikivoyage:en:Linz' },
      { dato: 'El Brucknerhaus, obra de los arquitectos Heikki y Kaija Siren, es la sede del festival Brucknerfest y del Ars Electronica Festival', fuente: 'wikivoyage:en:Linz' },
    ],
    refs: ['Wikivoyage'],
  },
];
