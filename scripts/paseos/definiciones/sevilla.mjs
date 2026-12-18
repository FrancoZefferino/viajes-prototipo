// Paseos a pie de Sevilla (v58.21). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Los barrios (el Arenal, Triana, la Macarena) se mencionan como referencia: son zonas, no un punto del recorrido. Santa Cruz sí figura entre los lugares nombrados, por su fila de Wikidata.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-sevilla-catedral-plaza-de-espana',
    nombre: 'Sevilla monumental: de la Plaza Nueva a la Plaza de España',
    wiki: 'Santa Cruz, Seville',
    anclas: ['osm:w760265075@0.204', 'osm:w331354698@0.5', 'osm:w37379053@0.5', 'osm:w761673864@0.15', 'osm:w1422425641@0.5', 'osm:w274760341@0.5', 'osm:w67377799@0.5', 'osm:w1353973516@0.5', 'osm:w1422425639@0.5', 'osm:w1422425635@0.5', 'osm:w28113943@0.5', 'osm:w28113943@0.05', 'osm:w871756766@0.5', 'osm:w871756764@0.471', 'b:wd-Q956018'],
    desde: 'Plaza Nueva', hasta: 'Plaza de España',
    desc: 'El centro monumental de punta a punta: la avenida de la Constitución lleva a la Catedral, la gótica más grande del mundo, y a la Giralda, el antiguo minarete que hoy es su campanario. A la plaza del Triunfo dan el Archivo de Indias y los Reales Alcázares; después, las callejuelas del barrio de Santa Cruz, la antigua judería, salen a los Jardines de Murillo, camino de la Plaza de España.',
    tip: 'En la Plaza de España se pueden subir las escaleras para verla desde arriba; el semicírculo tiene mapas de cerámica de las regiones del país.',
    nombra: ['b:wd-Q5518485', 'b:wd-Q231606', 'b:wd-Q834479', 'b:wd-Q3906571', 'b:wd-Q477051', 'b:wd-Q498261', 'wd:Q2421643', 'b:wd-Q3162660', 'b:wd-Q956018'],
    hechos: [
      { dato: 'La Catedral de Sevilla es la catedral gótica más grande del mundo; se construyó en el siglo XV sobre la antigua mezquita de la ciudad', fuente: 'wikivoyage:es:Sevilla' },
      { dato: 'La Giralda es el minarete de la antigua mezquita, que hoy es el campanario de la catedral', fuente: 'wikivoyage:en:Seville' },
      { dato: 'El Archivo General de Indias es un edificio renacentista, Patrimonio de la Humanidad, junto al Alcázar; al Real Alcázar se entra desde la plaza del Triunfo', fuente: 'wikivoyage:en:Seville' },
      { dato: 'El barrio de Santa Cruz es el antiguo barrio judío, en las proximidades de la catedral, con muros cubiertos de flores', fuente: 'wikivoyage:es:Sevilla' },
      { dato: 'La Plaza de España es el monumento principal de la Exposición Iberoamericana de 1929; se pueden subir las escaleras y ver la plaza desde cierta altura', fuente: 'wikivoyage:es:Sevilla' },
      { dato: 'El semicírculo de la Plaza de España tiene pequeños mapas de cerámica de cada región de España', fuente: 'wikivoyage:en:Seville' },
      { dato: 'El Paseo de Catalina de Ribera y los Jardines de Murillo son un bien de interés cultural', fuente: 'wikidata:Q3162660' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
  {
    id: 'w-sevilla-arenal-triana',
    nombre: 'El Arenal y Triana: del Archivo de Indias a la calle Betis',
    wiki: 'Triana, Seville',
    anclas: ['osm:w736610166@0', 'osm:w56767115@0.5', 'osm:w367117199@0.68', 'osm:w22742501@0.78', 'osm:w366862390@1', 'osm:w446488324@0.5', 'osm:n4345258294', 'osm:n4092270199', 'osm:n4092270440', 'osm:w700068771@0.5', 'osm:w700068775@0.5', 'osm:w444286271@0.04', 'osm:w444286271@0.5', 'osm:w444286271@1'],
    desde: 'Archivo de Indias (av. Constitución)', hasta: 'Calle Betis (Puente de San Telmo)',
    desc: 'Las dos orillas del Guadalquivir: por el Postigo del Aceite se entra al Arenal, el barrio de las Atarazanas, los antiguos astilleros, el Hospital de la Caridad y la Torre de la Plata. Desde la Torre del Oro, el paseo junto al río pasa frente a la plaza de toros de la Maestranza; el puente de Isabel II cruza a Triana, junto al Castillo de San Jorge, y la calle Betis vuelve por la otra orilla.',
    tip: 'Desde la orilla de Triana se ven juntas la Torre del Oro, la Giralda y la plaza de toros. La calle Betis está llena de bares y restaurantes para sentarse junto al río.',
    nombra: ['b:wd-Q477051', 'osm:w225686967', 'b:wd-Q5710444', 'b:wd-Q858907', 'b:wd-Q2606632', 'b:wd-Q943873', 'b:wd-Q2274061', 'b:wd-Q1862973', 'b:wd-Q5757560'],
    hechos: [
      { dato: 'Las Atarazanas Reales son antiguos astilleros', fuente: 'wikidata:Q5710444' },
      { dato: 'El Hospital de la Santa Caridad es una iglesia y hospital barrocos', fuente: 'wikidata:Q858907' },
      { dato: 'La Torre del Oro es una torre vigía del siglo XIII; hoy es la sede del Museo Marítimo', fuente: 'wikivoyage:es:Sevilla' },
      { dato: 'La plaza de toros, conocida como La Real Maestranza, es una de las más importantes del mundo', fuente: 'wikivoyage:es:Sevilla' },
      { dato: 'Desde el otro lado del río (Puente de Triana) se ven, en conjunto, la Torre del Oro, la Giralda y la Plaza de Toros de la Maestranza', fuente: 'wikivoyage:es:Sevilla' },
      { dato: 'El Castillo de San Jorge está en Triana y fue sede de la Inquisición en Sevilla; Triana es el barrio más auténtico de Sevilla', fuente: 'wikivoyage:es:Sevilla' },
      { dato: 'La calle Betis está entre el puente de Triana (Isabel II) y el de San Telmo; tiene gran cantidad de bares y restaurantes junto al río', fuente: 'wikivoyage:es:Sevilla' },
      { dato: 'El Postigo del Aceite es una puerta de la ciudad (historic=city_gate)', fuente: 'osm:w225686967' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
  {
    id: 'w-sevilla-sierpes-macarena',
    nombre: 'Sierpes y la Macarena: de la Plaza de San Francisco a la Basílica',
    wiki: 'Macarena Gate',
    anclas: ['osm:w760265071@0.514', 'osm:w18615552@0.14', 'osm:w19095780@0.5', 'osm:w18616007@0.5', 'osm:w28028545@0.5', 'osm:r6395331', 'osm:w762373678@0.5', 'osm:w243044486@0.95', 'osm:w28026995@0.5', 'osm:w19804753@0.5', 'osm:w331357855@0.5', 'osm:w331366854@0.66', 'osm:w306527812@0.5', 'osm:w1428300410@0.34'],
    desde: 'Plaza de San Francisco', hasta: 'Basílica de la Macarena',
    desc: 'La Sevilla de todos los días: desde la plaza de San Francisco, la peatonal Sierpes, una de las grandes calles comerciales, lleva a la plaza del Salvador y sus bares de tapas; la calle Cuna pasa por el Palacio de Lebrija hasta las Setas de la Encarnación. Después, el Palacio de las Dueñas y la calle San Luis, con su iglesia barroca, llegan al Arco y a la Basílica de la Macarena.',
    tip: 'Desde lo alto de las Setas se tienen de las mejores vistas de la ciudad. Junto al Arco de la Macarena queda el tramo mejor conservado de la antigua muralla.',
    nombra: ['b:wd-Q2917864', 'b:wd-Q5912858', 'b:wd-Q1064212', 'b:wd-Q3087671', 'b:wd-Q7126325', 'b:wd-Q3582357', 'b:wd-Q621729', 'b:wd-Q1108897'],
    hechos: [
      { dato: 'Las principales calles comerciales de Sevilla son la calle Sierpes y la calle Tetuán', fuente: 'wikivoyage:es:Sevilla' },
      { dato: 'En la plaza del Salvador hay bares de tapas históricos', fuente: 'wikivoyage:es:Sevilla' },
      { dato: 'El Palacio de la Condesa de Lebrija está en la calle Cuna y reúne una colección de mosaicos romanos', fuente: 'wikivoyage:en:Seville' },
      { dato: 'Metropol Parasol es una enorme estructura de madera con forma de setas gigantes, conocida como «las setas», en la plaza de la Encarnación; el nivel superior ofrece de las mejores vistas de Sevilla', fuente: 'wikivoyage:en:Seville' },
      { dato: 'El Palacio de las Dueñas, de la Casa de Alba, se construyó en el siglo XV', fuente: 'wikivoyage:en:Seville' },
      { dato: 'La Iglesia de San Luis de los Franceses es una iglesia católica barroca', fuente: 'wikidata:Q3582357' },
      { dato: 'El tramo de muralla del Arco de la Macarena es, con diferencia, el mejor conservado de los que quedan en pie', fuente: 'wikivoyage:es:Sevilla' },
      { dato: 'La calle Sierpes y la calle Cuna son peatonales (highway=pedestrian)', fuente: 'osm:w18615552' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
