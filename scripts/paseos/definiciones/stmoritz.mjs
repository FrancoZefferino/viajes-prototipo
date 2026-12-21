// Paseos a pie de St. Moritz. Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: «de la estación a la Via Serlas y al Badrutt's Palace»: la estación queda abajo y la calle sube en zigzag; el servicio de rutas
// da 1,87 veces la línea recta entre la estación y la Via Serlas (1,48 a 1,64 con otras anclas; falla desde 1,5) y el recorrido queda en 0,8 km. Sin un límite más flojo no se puede.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-stmoritz-schiefer-turm-segantini',
    nombre: 'St. Moritz: del Schiefer Turm al Museo Segantini',
    wiki: 'St. Moritz',
    anclas: ['b:wd-osmr12602454', 'osm:w152522406@0.5', 'osm:w1005048061@0.5', 'osm:w41595601@0.5', 'osm:w1068735336@0.5', 'osm:w1115020159@0.5', 'b:wd-Q2265861'],
    desde: 'Schiefer Turm', hasta: 'Museo Segantini',
    desc: 'Entre el Schiefer Turm, la torre inclinada que es símbolo de St. Moritz, y el Museo Segantini, el paseo pasa por la Via Veglia y la Via Maistra, con la fuente Mauritiusbrunnen, y por la Via Somplaz, cerca del Berry Museum y del Museum Engiadinais.',
    tip: 'Frente a la torre inclinada está el Hotel Kulm, uno de los cinco hoteles de lujo conocidos como los «Big 5» de St. Moritz.',
    nombra: ['b:wd-osmr12602454', 'osm:n7656934745', 'b:wd-osmw441570584', 'b:wd-osmn5539556683', 'b:wd-Q2265861', 'wd:Q59784202'],
    hechos: [
      { dato: 'El Schiefer Turm, la torre inclinada, es el símbolo de St. Moritz y queda frente al Hotel Kulm (Kulm Hotel en Wikivoyage)', fuente: 'wikivoyage:en:St. Moritz' },
      { dato: 'El Kulm es uno de los cinco hoteles de cinco estrellas conocidos como los «Big 5» de St. Moritz', fuente: 'wikivoyage:en:St. Moritz' },
      { dato: 'El Museo Segantini muestra obras del pintor Giovanni Segantini', fuente: 'wikivoyage:en:St. Moritz' },
      { dato: 'El Berry Museum ocupa la Villa Arona y está dedicado al médico termal y pintor Peter Robert Berry', fuente: 'wikivoyage:en:St. Moritz' },
      { dato: 'La Mauritiusbrunnen es una fuente (amenity=fountain) a pocos metros de la Via Maistra y de la Via Veglia', fuente: 'osm:n7656934745' },
      { dato: 'El Museum Engiadinais es un museo (tourism=museum)', fuente: 'osm:n5539556683' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-stmoritz-via-maistra-bob-run',
    nombre: 'St. Moritz: de la iglesia reformada al Olympia Bob Run',
    wiki: 'St. Moritz-Celerina Olympic Bobrun',
    anclas: ['b:wd-Q2137080', 'osm:w268146940@0.5', 'osm:w1161282679@0.5', 'osm:w916559232@0.5', 'b:wd-Q685571'],
    desde: 'Reformierte Kirche', hasta: 'Olympia Bob Run',
    desc: 'Entre la Reformierte Kirche de St. Moritz y el Olympia Bob Run, una de las pistas de bobsleigh más antiguas del mundo, el paseo pasa por la Via Maistra, junto al Schiefer Turm, la torre inclinada, y cerca de la Cresta Run, una pista natural de skeleton.',
    tip: 'Junto a la torre inclinada hay una estatua llamada Cresta Rider.',
    nombra: ['b:wd-Q2137080', 'b:wd-osmr12602454', 'wd:Q647714', 'b:wd-Q685571', 'osm:n6266311849'],
    hechos: [
      { dato: 'El Schiefer Turm, la torre inclinada, es el símbolo de St. Moritz', fuente: 'wikivoyage:en:St. Moritz' },
      { dato: 'La Cresta Run es la única pista natural de skeleton en descenso', fuente: 'wikivoyage:en:St. Moritz' },
      { dato: 'El Olympia Bob Run de St. Moritz-Celerina figura como una de las pistas de bobsleigh, skeleton y luge más antiguas del mundo', fuente: 'wikidata:Q685571' },
      { dato: 'Cresta Rider es una estatua (tourism=artwork, artwork_type=statue) junto a la torre inclinada', fuente: 'osm:n6266311849' },
      { dato: 'La Reformierte Kirche St. Moritz es un edificio de iglesia', fuente: 'wikidata:Q2137080' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
