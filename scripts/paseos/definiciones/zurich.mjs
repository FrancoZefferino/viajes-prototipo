// Paseos a pie de Zúrich (v58.29). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: el Lindenhof con el casco antiguo (volvía sobre el paseo del Niederdorf y el principio y el final quedaban cerca: casi un circuito); la Bahnhofstrasse con la
// Hauptbahnhof como primera ancla (rodeo de 1,43, sobre el aviso de 1,30: se ancla en la estatua de Alfred Escher, en la Bahnhofplatz); el Seebad Utoquai
// como lugar nombrado del paseo del lago (en Wikidata figura como «piscina cubierta»: no se afirma nada de él).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-zurich-bahnhofstrasse-paradeplatz-burkliplatz',
    nombre: 'Zúrich: de la Bahnhofplatz a la Bürkliplatz por la Bahnhofstrasse',
    wiki: 'Bahnhofstrasse',
    anclas: ['osm:n356298160', 'wd:Q675026', 'b:wd-Q537986', 'osm:n305674981'],
    desde: 'Bahnhofplatz', hasta: 'Bürkliplatz',
    desc: 'Entre la Bahnhofplatz y la Bürkliplatz, sobre el lago, el paseo pasa por la Bahnhofstrasse, una de las calles comerciales más conocidas del mundo, y por la Paradeplatz.',
    tip: 'En la Bürkliplatz están los embarcaderos de los barcos del lago, entre ellos vapores históricos restaurados.',
    nombra: ['osm:w888212901', 'wd:Q675026', 'b:wd-Q537986', 'b:wd-Q1021608'],
    hechos: [
      { dato: 'La Bahnhofstrasse es una de las calles comerciales más concurridas y conocidas del mundo y une la estación central con el lago', fuente: 'wikivoyage:en:Zurich' },
      { dato: 'Los barcos del lago, entre ellos dos vapores históricos restaurados, zarpan de la Bürkliplatz, en el extremo de la Bahnhofstrasse junto al lago', fuente: 'wikivoyage:en:Zurich' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-zurich-niederdorf-grossmunster-fraumunster',
    nombre: 'Zúrich: de Central al Fraumünster por el Niederdorf y el Grossmünster',
    wiki: 'Grossmünster',
    anclas: ['wd:Q100012', 'wd:Q455735', 'osm:w134667382@0.5', 'osm:w29216840@0.805', 'b:wd-Q477189', 'b:wd-Q18716357', 'b:wd-Q690944'],
    desde: 'Central (Polybahn)', hasta: 'Fraumünster',
    desc: 'Entre Central, donde está la base de la Polybahn, y el Fraumünster, la iglesia gótica con ventanales de Marc Chagall, el paseo pasa por el Niederdorf, el barrio antiguo de callejones, por el Grossmünster, símbolo de la Zúrich reformada, y por la Münsterbrücke.',
    tip: 'Desde la torre del Grossmünster hay una buena vista de la ciudad, aunque la escalera puede resultar angosta y empinada.',
    nombra: ['wd:Q100012', 'wd:Q455735', 'b:wd-Q684948', 'b:wd-Q18716357', 'b:wd-Q690944'],
    hechos: [
      { dato: 'La Polybahn es un funicular del siglo XIX con base en la parada de tranvía Central', fuente: 'wikivoyage:en:Zurich' },
      { dato: 'El Niederdorf es la parte antigua de Zúrich, con callejones, restaurantes y tiendas, entre Bellevue y Central', fuente: 'wikivoyage:en:Zurich' },
      { dato: 'El Grossmünster es una antigua iglesia románica, símbolo de la Zúrich reformada, donde Huldrych Zwingli fue nombrado sacerdote del pueblo', fuente: 'wikivoyage:en:Zurich' },
      { dato: 'Desde la torre del Grossmünster hay una gran vista de Zúrich, aunque la escalera puede ser bastante angosta y empinada', fuente: 'wikivoyage:en:Zurich' },
      { dato: 'El Fraumünster es una antigua iglesia gótica, antes convento, con ventanas pintadas por Marc Chagall', fuente: 'wikivoyage:en:Zurich' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-zurich-bellevue-lago-chinagarten',
    nombre: 'Zúrich: de Bellevue al Chinagarten por la orilla del lago',
    wiki: 'Chinese Garden, Zurich',
    anclas: ['osm:w830222691@0', 'wd:Q25041263', 'b:wd-Q638236', 'b:wd-Q688113'],
    desde: 'Bellevue', hasta: 'Chinagarten',
    desc: 'Entre Bellevue y el Chinagarten, el jardín chino que la ciudad de Kunming ofreció a Zúrich, el paseo pasa por la orilla del lago y por el Centre Le Corbusier, el último edificio que proyectó el arquitecto.',
    tip: 'En el Centre Le Corbusier el mayor atractivo es el edificio mismo; además tiene exposiciones de arquitectura que van cambiando.',
    nombra: ['b:wd-Q815950', 'b:wd-Q638236', 'b:wd-Q688113'],
    hechos: [
      { dato: 'El paseo costero del lago de Zúrich (Utoquai, Seefeldquai) empieza en Bellevue y se extiende hacia Tiefenbrunnen', fuente: 'wikivoyage:en:Zurich' },
      { dato: 'El Chinagarten es un regalo de la ciudad china de Kunming a Zúrich, en agradecimiento por la ayuda técnica que recibió de la ciudad suiza', fuente: 'wikivoyage:en:Zurich' },
      { dato: 'El Pavillon Le Corbusier (Centre Le Corbusier) es el último edificio proyectado por el arquitecto; se levantó después de su muerte como museo dedicado a su obra', fuente: 'wikivoyage:en:Zurich' },
      { dato: 'En el Pavillon Le Corbusier el mayor atractivo es el propio edificio, y además hay exposiciones de arquitectura que cambian cada año', fuente: 'wikivoyage:en:Zurich' },
    ],
    refs: ['Wikivoyage'],
  },
];
