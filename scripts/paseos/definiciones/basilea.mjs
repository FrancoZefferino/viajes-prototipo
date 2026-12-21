// Paseos a pie de Basilea (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: la Barfüsserplatz como lugar nombrado del paseo del Spalentor (queda a 128 m de la traza: aviso) y el Museo de Historia (Historisches Museum) en el paseo de la catedral (213 m: falla),
// por eso no se nombran; el paseo hasta el Museo Tinguely con una sola ancla intermedia (1,12 km entre dos anclas, sobre el aviso de 1,0: se agregó un punto en el Schaffhauserrheinweg).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-basilea-schifflande-munsterplatz-papiermuhle',
    nombre: 'Basilea: de la Schifflände al Münsterplatz y al Molino de Papel',
    wiki: 'Basel Minster',
    anclas: ['osm:w377453189@0', 'osm:w151410248@0.5', 'osm:w151406782@0.5', 'osm:w708218068@0.5', 'osm:w194862096@0.5', 'osm:w172613898@0.5', 'b:wd-Q594378'],
    desde: 'Schifflände', hasta: 'Molino de Papel',
    desc: 'Entre la Schifflände y el Molino de Papel de Basilea, el paseo pasa por el Museo de Historia Natural y por el Münsterplatz, con la catedral y el Museo de las Culturas.',
    tip: 'Al pie de la catedral hay un pequeño transbordador que cruza el Rin sin motor, empujado por la corriente.',
    nombra: ['osm:w185791087', 'b:wd-Q594378', 'b:wd-Q693910', 'b:wd-Q666479', 'b:wd-Q639818', 'b:wd-Q675823'],
    hechos: [
      { dato: 'La catedral de Basilea es hoy una catedral protestante reformada, de estilo románico y gótico', fuente: 'wikivoyage:en:Basel' },
      { dato: 'El Museo de las Culturas, en la Münsterplatz, es un museo etnográfico con piezas de Sudamérica, África, Asia oriental y Oceanía', fuente: 'wikivoyage:en:Basel' },
      { dato: 'Uno de los pequeños transbordadores del Rin, colgado de un cable de acero y movido por la corriente, tiene su embarcadero del lado de Grossbasel al pie de la catedral', fuente: 'wikivoyage:en:Basel' },
      { dato: 'El Molino de Papel de Basilea es un museo y molino papelero', fuente: 'wikidata:Q594378' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
  {
    id: 'w-basilea-spalentor-ayuntamiento-fasnachtsbrunnen',
    nombre: 'Basilea: del Spalentor al Ayuntamiento y la Fasnachtsbrunnen',
    wiki: 'Basel Town Hall',
    anclas: ['b:wd-Q667144', 'osm:w183397010@0.5', 'osm:w148054247@0.5', 'b:wd-Q688984', 'osm:w492866979@0.5', 'b:wd-Q683514'],
    desde: 'Spalentor', hasta: 'Fasnachtsbrunnen',
    desc: 'Entre el Spalentor, una de las puertas que se conservan de la antigua muralla, y la Fasnachtsbrunnen, la fuente de Jean Tinguely, el paseo pasa por el casco antiguo y por el Ayuntamiento, un palacio renacentista.',
    tip: 'El Ayuntamiento todavía está en funciones oficiales, pero se puede entrar a su patio.',
    nombra: ['b:wd-Q667144', 'b:wd-Q688984', 'b:wd-Q683514'],
    hechos: [
      { dato: 'Tras un gran terremoto del siglo XIV se levantaron nuevas murallas y todavía quedan varias puertas, entre ellas el Spalentor, al oeste', fuente: 'wikivoyage:en:Basel' },
      { dato: 'El Ayuntamiento de la Marktplatz es un palacio renacentista muy bien renovado que sigue en uso oficial', fuente: 'wikivoyage:en:Basel' },
      { dato: 'La Fasnachtsbrunnen es una de las esculturas mecánicas de Jean Tinguely y está en la plaza frente al restaurante Kunsthalle, en la Steinenberg', fuente: 'wikivoyage:en:Basel' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-basilea-mittlere-brucke-museo-tinguely',
    nombre: 'Basilea: de la Mittlere Brücke al Museo Tinguely por el Rin',
    wiki: 'Museum Tinguely',
    anclas: ['osm:w377449940@0', 'osm:w1066250253@0.5', 'osm:w151406783@0.5', 'osm:w172610488@0.4', 'osm:w24063864@0.5', 'b:wd-Q180904'],
    desde: 'Mittlere Brücke', hasta: 'Museo Tinguely',
    desc: 'Entre la Mittlere Brücke y el Museo Tinguely, obra de Mario Botta con esculturas mecánicas de Jean Tinguely, el paseo recorre la ribera de Kleinbasel, junto al agua.',
    tip: 'Además de las obras de Tinguely, el museo muestra trabajos de otros artistas cinéticos.',
    nombra: ['b:wd-Q449659', 'b:wd-Q180904'],
    hechos: [
      { dato: 'El Museo Tinguely expone las obras mecánicas animadas de Jean Tinguely y de otros artistas cinéticos', fuente: 'wikivoyage:en:Basel' },
      { dato: 'El edificio del Museo Tinguely fue diseñado por Mario Botta', fuente: 'wikivoyage:en:Basel' },
      { dato: 'El museo queda en la orilla norte del Rin, siguiendo el paseo ribereño desde la Mittlere Brücke', fuente: 'wikivoyage:en:Basel' },
      { dato: 'La orilla de Kleinbasel tiene un paseo ribereño que da acceso al agua', fuente: 'wikivoyage:en:Basel' },
    ],
    refs: ['Wikivoyage'],
  },
];
