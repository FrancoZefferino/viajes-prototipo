// Paseos a pie de Innsbruck (v58.24). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidato descartado: Wilten–Bergisel (la zona está cruzada por las autopistas A12 y A13 y el recorrido pasa bajo viaductos).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-innsbruck-altstadt',
    nombre: 'De la Triumphpforte al Hofgarten por la Altstadt',
    wiki: 'Goldenes Dachl',
    anclas: ['osm:w145116427@1', 'osm:w365058086@0.5', 'osm:w98325877@0.95', 'osm:w98325877@0.5', 'osm:w48359920@0.5', 'osm:w146625288@0.5', 'b:wd-Q700208', 'osm:w146625287@0.5', 'b:wd-Q262306', 'osm:w4888553@0.5', 'osm:w566210670'],
    desde: 'Triumphpforte', hasta: 'Hofgarten (Froschkönig)',
    desc: 'Del arco triunfal al parque imperial, por el eje del casco antiguo: sale de la Triumphpforte, recorre la Maria-Theresien-Straße hasta la Annasäule y la Spitalskirche, sigue por la Herzog-Friedrich-Straße hasta el Tejado Dorado y por la Hofgasse hasta la Hofkirche, y termina en el Hofgarten.',
    tip: 'Mirá las fachadas de la Herzog-Friedrich-Straße: la Helblinghaus, a pocos pasos del Tejado Dorado, tiene un estuco rococó que parece de pastelería.',
    nombra: ['b:wd-Q786507', 'b:wd-Q564625', 'b:wd-Q626388', 'b:wd-Q719616', 'b:wd-Q700208', 'b:wd-Q262306', 'b:wd-Q874662', 'osm:w98325877', 'osm:w48359920', 'osm:w146625287'],
    hechos: [
      { dato: 'La Triumphpforte se levantó en 1765 para celebrar el casamiento del archiduque Leopoldo con la princesa española María Ludovica', fuente: 'wikivoyage:en:Innsbruck' },
      { dato: 'La Annasäule es una columna de mármol tirolés levantada en 1706 en memoria de la retirada de las tropas bávaras', fuente: 'wikivoyage:en:Innsbruck' },
      { dato: 'El Tejado Dorado, el edificio más famoso de la ciudad desde 1500, es un balcón gótico cuyo techo tiene 2657 tejas de cobre dorado; se hizo por la boda del emperador Maximiliano I con Bianca Maria Sforza', fuente: 'wikivoyage:en:Innsbruck' },
      { dato: 'La Hofkirche guarda el monumento funerario imperial más importante de Europa, el de Maximiliano I, con grandes figuras de bronce llamadas «Schwarze Mander»', fuente: 'wikivoyage:en:Innsbruck' },
      { dato: 'El Hofgarten es un gran parque al borde del casco antiguo, entre el Palacio de Congresos, la Hofburg y el Teatro Estatal del Tirol; desde 1858 es un jardín paisajista inglés', fuente: 'wikivoyage:en:Innsbruck' },
      { dato: 'La Helblinghaus es una casa del siglo XV con fachada de estilos gótico y barroco; el estuco rococó que la decora se agregó a principios del siglo XVIII', fuente: 'wikivoyage:en:Innsbruck' },
      { dato: 'La Maria-Theresien-Straße termina al sur en la Triumphpforte', fuente: 'wikivoyage:en:Innsbruck' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-innsbruck-inn-alpenzoo',
    nombre: 'Del Innbrücke al Alpenzoo por la orilla norte del Inn',
    wiki: 'Alpenzoo',
    anclas: ['osm:w1428335367@0.2', 'osm:w4854999@0.5', 'osm:w844717523@0.5', 'osm:w46650746@0.5', 'osm:w1417183722@0.6', 'osm:w135860227@0.5', 'b:wd-Q1407602'],
    desde: 'Helblinghaus (Altstadt)', hasta: 'Schloss Weiherburg (Alpenzoo)',
    desc: 'Del casco antiguo al zoológico de los Alpes, por la otra orilla del río: sale cerca de la Helblinghaus, cruza el Inn por el Innbrücke, sigue por la Innstraße y toma la Weiherburggasse hasta el castillo de Weiherburg, junto al Alpenzoo.',
    tip: 'Al cruzar el Inn por el Innbrücke, recordá que los romanos llamaban Oeni Pons, «puente sobre el Inn», al lugar donde hoy está Innsbruck.',
    nombra: ['b:wd-Q719616', 'osm:w4854999', 'osm:w844717523', 'osm:w1417183722', 'b:wd-Q1407602', 'b:wd-Q1319073'],
    hechos: [
      { dato: 'El Alpenzoo, a 727 metros de altitud, es el zoológico más alto de Europa y se especializa en animales alpinos: reúne unos 2000 animales de 150 especies', fuente: 'wikivoyage:en:Innsbruck' },
      { dato: 'Sus acuarios guardan la mayor colección del mundo de especies de peces alpinos', fuente: 'wikivoyage:en:Innsbruck' },
      { dato: 'Los romanos llamaron Oeni Pons, «puente sobre el Inn» en latín, al paso del río donde hoy está Innsbruck', fuente: 'wikivoyage:en:Innsbruck' },
      { dato: 'La Helblinghaus es una casa del siglo XV con un estuco rococó de principios del siglo XVIII que parece de pastelería', fuente: 'wikivoyage:en:Innsbruck' },
    ],
    refs: ['Wikivoyage'],
  },
];
