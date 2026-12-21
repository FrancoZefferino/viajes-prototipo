// Montreux (Suiza): un paseo largo y llano por la costanera del lago Lemán, de la estatua de Freddie Mercury al Château de Chillon.
// Candidatos descartados (no se probaron con el servicio de rutas): el casco viejo de Montreux y las Gorges du Chauderon (subidas fuertes, senderos sin nombre en los datos);
// un segundo paseo de Clarens al Palace por la costanera norte (pocos lugares con datos y fuentes).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-montreux-freddie-mercury-chillon',
    nombre: 'Montreux: de la estatua de Freddie Mercury al Château de Chillon',
    wiki: 'Chillon Castle',
    anclas: [
      'osm:w79390166@0.306', 'osm:w293796928@0.406',
      'osm:w996453051@0.889', 'osm:w996453051@0.678', 'osm:w996453051@0.472', 'osm:w996453051@0.247', 'osm:w996453051@0',
      'osm:w51391897@0.998', 'osm:w51391897@0.472', 'osm:w615637205@1', 'osm:w615637205@0.5',
      'osm:w44527816@0.999', 'osm:w44527816@0.503', 'osm:w44527816@0',
      'osm:w1102280657@0.5', 'osm:w79381370@0',
    ],
    desde: 'Estatua de Freddie Mercury', hasta: 'Château de Chillon',
    desc: 'Entre la estatua de Freddie Mercury y el Château de Chillon, el paseo recorre la Riviera Promenade, la costanera del lago Lemán, con árboles y flores, y pasa por el Casino de Montreux y por el Quai des Fleurs. El castillo se alza sobre un islote del lago, junto a la orilla.',
    tip: 'El incendio del casino en 1971 quedó inmortalizado en «Smoke on the Water», el clásico de Deep Purple.',
    nombra: ['b:wd-Q63145175', 'b:wd-Q6906416', 'b:wd-Q372647'],
    hechos: [
      { dato: 'La estatua de Freddie Mercury, frente al lago, es probablemente la más conocida de Montreux', fuente: 'wikivoyage:en:Montreux' },
      { dato: 'La Riviera Promenade es una costanera para pasear mirando los árboles y las flores', fuente: 'wikivoyage:en:Montreux' },
      { dato: 'El casino se reconstruyó en los años 1970 tras el incendio de 1971, que Deep Purple inmortalizó en «Smoke on the Water»', fuente: 'wikivoyage:en:Montreux' },
      { dato: 'El Château de Chillon está sobre un islote del lago Lemán, muy cerca de la orilla', fuente: 'wikivoyage:en:Montreux' },
    ],
    refs: ['Wikivoyage'],
  },
];
