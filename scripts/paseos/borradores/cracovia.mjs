// Paseos a pie de Cracovia (v58.44). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-cracovia-barbacana-plaza-wawel',
    nombre: 'De la Barbacana al Wawel por el casco antiguo',
    wiki: 'Kraków Old Town',
    anclas: ['osm:w187972989@0.072', 'osm:w3989492@0.021', 'osm:w3989492@0.663', 'osm:w234875262@0.457', 'osm:w37836679@0.66', 'osm:w244620139@0.724', 'osm:w247800797@0.626'],
    desde: 'Barbacana de Cracovia', hasta: 'Pie del Wawel',
    desc: 'Entre la Barbacana y la colina de Wawel, a través de la ciudad vieja: la puerta de San Florián, la calle Floriańska, la plaza del mercado y la calle Grodzka.',
    tip: 'En la torre de Santa María suena cada hora el hejnał, un toque de trompeta que se corta: según la leyenda, por el trompetista abatido al dar la alarma.',
    nombra: ['b:wd-Q807309', 'b:wd-Q1363724', 'b:wd-Q1143171', 'b:wd-Q1072350', 'b:wd-Q18820'],
    hechos: [
      { dato: 'El hejnał se toca cada hora desde las torres de la basílica de Santa María y, según la leyenda, recuerda al trompetista abatido cuando daba la alarma', fuente: 'wikivoyage:en:Kraków/Old Town' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-cracovia-kazimierz-wolnica-szeroka',
    nombre: 'Kazimierz, el antiguo barrio judío',
    wiki: 'Kazimierz',
    anclas: ['osm:w181645729@1', 'osm:w545010621@0.798', 'osm:w693682672@0.669', 'osm:w25526904@0', 'osm:w515436552@0.048', 'osm:w25527055@0.581', 'osm:w119082018@1'],
    desde: 'Plaza Wolnica', hasta: 'Calle Szeroka',
    desc: 'Entre la plaza Wolnica y la calle Szeroka, por Kazimierz: el Plac Nowy, la sinagoga del Templo, la sinagoga Remuh con su viejo cementerio y la Sinagoga Vieja.',
    tip: 'Antes de la Segunda Guerra Mundial, Kazimierz era el barrio judío de Cracovia.',
    nombra: ['osm:w181645729@1', 'osm:w693682672@0.669', 'b:wd-Q3354482', 'b:wd-Q3618', 'b:wd-Q3502453'],
    hechos: [
      { dato: 'Kazimierz fue un barrio judío antes de la Segunda Guerra Mundial', fuente: 'wikivoyage:en:Kraków/Kazimierz' },
      { dato: 'Lo mejor del antiguo barrio judío está alrededor de Szeroka, con la sinagoga Remuh y el viejo cementerio', fuente: 'wikivoyage:en:Kraków' },
    ],
    refs: ['Wikivoyage'],
  },
];
