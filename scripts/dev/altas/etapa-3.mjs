// Etapa 3 del catálogo (50 ciudades, de Ålesund a Montreux: de 163 a 213). La tabla alimenta scripts/dev/alta-ciudades.mjs.
// Cada fila: id, nombre, país, lng, lat, radio en km, clase, idioma local, alias, nivel de precios, moneda, wikiWord (título de Wikipedia en inglés para la foto),
// código de país, zona horaria, walkFactor (0 = el de siempre) y la frase del selector.
// Clases (plan-250, sección 5): grande (hasta 120 lugares), mediana (60 a 100), chica (30 a 60) y pueblo (15 a 30; sin rellenar). En esta etapa no hay ninguna «grande»:
// con la etapa 2 se vio que una ciudad que Wikidata conoce poco no llega a 120 lugares con nombre y datos, y rellenar con lugares genéricos de OpenStreetMap trae horarios «sin dato».
// Los lugares famosos que ninguna regla reconoce (incluir) y los que no sirven (excluir) se ajustan después de la primera importación, mirando el informe.
// Casos con trato aparte (plan-250, sección 5): Flåm, Vík, Lauterbrunnen, Grindelwald y Zell am See son pueblos de valle con los lugares a varios km uno de otro;
// Rovaniemi llega hasta la aldea de Papá Noel (8 km); Killarney incluye el parque nacional (7 km); Jūrmala es una franja de playa larga. Windsor, Potsdam y Melk ya eran
// excursiones: pasan a ser ciudad (DESTINO_DE_EXCURSION). Sin países ni monedas nuevos: todo va en euros, libras, coronas o francos suizos que ya están en la tabla.
export const ETAPA = 3;
export const PRESETS = {
  grande: { dl: 5, minSl: 6, tope: 120 },
  mediana: { dl: 4, minSl: 5, tope: 90 },
  chica: { dl: 4, minSl: 5, tope: 50 },
  pueblo: { dl: 3, minSl: 4, tope: 50, minimo: 15 },
};
export const ALTAS = [
  ['alesund', 'Ålesund', 'Noruega', 6.1549, 62.4722, 3, 'chica', 'nb', ['Ålesund', 'Alesund', 'Aalesund'], 1.5, 'NOK', 'Ålesund', 'no', 'Europe/Oslo', 0, 'El casco Art Nouveau reconstruido tras el incendio de 1904, el mirador de Aksla y el puerto'],
  ['tromso', 'Tromsø', 'Noruega', 18.9553, 69.6492, 5, 'chica', 'nb', ['Tromsø', 'Tromso'], 1.6, 'NOK', 'Tromsø', 'no', 'Europe/Oslo', 1.15, 'La catedral Ártica, el teleférico Fjellheisen y la ciudad de las auroras boreales'],
  ['stavanger', 'Stavanger', 'Noruega', 5.7331, 58.97, 4, 'chica', 'nb', ['Stavanger'], 1.6, 'NOK', 'Stavanger', 'no', 'Europe/Oslo', 0, 'Gamle Stavanger con sus casas blancas de madera, la catedral y el museo del petróleo'],
  ['trondheim', 'Trondheim', 'Noruega', 10.3951, 63.4305, 4, 'chica', 'nb', ['Trondheim'], 1.5, 'NOK', 'Trondheim', 'no', 'Europe/Oslo', 0, 'La catedral de Nidaros, el puente de la Ciudad Vieja y los almacenes de colores sobre el río Nidelva'],
  ['flam', 'Flåm', 'Noruega', 7.1138, 60.8627, 5, 'pueblo', 'nb', ['Flåm', 'Flam'], 1.7, 'NOK', 'Flåm', 'no', 'Europe/Oslo', 1.3, 'El ferrocarril de Flåm, el fiordo de Aurland y el pueblo entre montañas'],
  ['gotemburgo', 'Gotemburgo', 'Suecia', 11.9746, 57.7089, 5, 'mediana', 'sv', ['Gotemburgo', 'Göteborg', 'Goteborg', 'Gothenburg'], 1.3, 'SEK', 'Gothenburg', 'se', 'Europe/Stockholm', 0, 'El parque de atracciones Liseberg, el barrio Haga, el museo de arte y el archipiélago'],
  ['malmo', 'Malmö', 'Suecia', 13.0038, 55.605, 3.5, 'chica', 'sv', ['Malmö', 'Malmo'], 1.3, 'SEK', 'Malmö', 'se', 'Europe/Stockholm', 0, 'La torre Turning Torso, el castillo de Malmöhus y la plaza Stortorget'],
  ['uppsala', 'Uppsala', 'Suecia', 17.6389, 59.8586, 3, 'chica', 'sv', ['Uppsala'], 1.3, 'SEK', 'Uppsala', 'se', 'Europe/Stockholm', 0, 'La catedral más alta de Escandinavia, el castillo y la universidad más antigua del país'],
  ['visby', 'Visby', 'Suecia', 18.2948, 57.6348, 2.5, 'chica', 'sv', ['Visby'], 1.3, 'SEK', 'Visby', 'se', 'Europe/Stockholm', 1.1, 'La ciudad hanseática amurallada de Gotland, las ruinas de iglesias y la costa del Báltico'],
  ['aarhus', 'Aarhus', 'Dinamarca', 10.2039, 56.1629, 4.5, 'mediana', 'da', ['Aarhus', 'Århus'], 1.4, 'DKK', 'Aarhus', 'dk', 'Europe/Copenhagen', 0, 'El museo ARoS con su arcoíris, Den Gamle By y la catedral'],
  ['odense', 'Odense', 'Dinamarca', 10.3883, 55.3959, 3.5, 'chica', 'da', ['Odense'], 1.3, 'DKK', 'Odense', 'dk', 'Europe/Copenhagen', 0, 'La casa natal de Hans Christian Andersen, la catedral de San Canuto y el casco antiguo'],
  ['roskilde', 'Roskilde', 'Dinamarca', 12.0803, 55.6415, 3, 'chica', 'da', ['Roskilde'], 1.3, 'DKK', 'Roskilde', 'dk', 'Europe/Copenhagen', 0, 'La catedral real, el Museo de los Barcos Vikingos y el fiordo'],
  ['turku', 'Turku', 'Finlandia', 22.2666, 60.4518, 3.5, 'chica', 'fi', ['Turku', 'Åbo'], 1.1, '€', 'Turku', 'fi', 'Europe/Helsinki', 0, 'El castillo de Turku, la catedral y las orillas del río Aura'],
  ['rovaniemi', 'Rovaniemi', 'Finlandia', 25.7294, 66.5039, 8, 'chica', 'fi', ['Rovaniemi'], 1.2, '€', 'Rovaniemi', 'fi', 'Europe/Helsinki', 1.3, 'El Círculo Polar Ártico, la aldea de Papá Noel y el museo Arktikum'],
  ['tampere', 'Tampere', 'Finlandia', 23.761, 61.4978, 3.5, 'chica', 'fi', ['Tampere', 'Tammerfors'], 1.1, '€', 'Tampere', 'fi', 'Europe/Helsinki', 0, 'Las fábricas de ladrillo junto a los rápidos, la catedral y el museo de los Mumin'],
  ['akureyri', 'Akureyri', 'Islandia', -18.1262, 65.6885, 3.5, 'chica', 'is', ['Akureyri'], 1.5, 'ISK', 'Akureyri', 'is', 'Atlantic/Reykjavik', 0, 'La capital del norte: la iglesia de Akureyri, el jardín botánico y el fiordo Eyjafjörður'],
  ['vik', 'Vík', 'Islandia', -19.006, 63.4194, 9, 'pueblo', 'is', ['Vík', 'Vik', 'Vík í Mýrdal', 'Vik i Myrdal'], 1.5, 'ISK', 'Vík í Mýrdal', 'is', 'Atlantic/Reykjavik', 1.4, 'La playa de arena negra de Reynisfjara, los acantilados de Dyrhólaey y la iglesia sobre el pueblo'],
  ['killarney', 'Killarney', 'Irlanda', -9.5044, 52.0599, 7, 'chica', 'en', ['Killarney'], 1.2, '€', 'Killarney', 'ie', 'Europe/Dublin', 1.2, 'El Parque Nacional de Killarney, Muckross House y el castillo de Ross junto al lago'],
  ['galway', 'Galway', 'Irlanda', -9.0568, 53.2707, 3, 'chica', 'en', ['Galway'], 1.2, '€', 'Galway', 'ie', 'Europe/Dublin', 0, 'El barrio latino, el Spanish Arch y la música en vivo de los pubs'],
  ['cork', 'Cork', 'Irlanda', -8.4756, 51.8985, 3.5, 'chica', 'en', ['Cork'], 1.2, '€', 'Cork (city)', 'ie', 'Europe/Dublin', 0, 'El English Market, la catedral de St Fin Barre y la torre de Shandon'],
  ['kilkenny', 'Kilkenny', 'Irlanda', -7.2448, 52.6541, 2.5, 'chica', 'en', ['Kilkenny'], 1.2, '€', 'Kilkenny', 'ie', 'Europe/Dublin', 0, 'El castillo medieval, la catedral de St Canice y la Milla Medieval'],
  ['belfast', 'Belfast', 'Reino Unido', -5.9301, 54.5973, 4.5, 'mediana', 'en', ['Belfast'], 1.1, '£', 'Belfast', 'gb', 'Europe/London', 0, 'El Titanic Belfast, el ayuntamiento y los murales de los barrios de Falls y Shankill'],
  ['york', 'York', 'Reino Unido', -1.0873, 53.96, 2.5, 'mediana', 'en', ['York'], 1.1, '£', 'York', 'gb', 'Europe/London', 0, 'La catedral York Minster, las murallas medievales y las callejuelas de The Shambles'],
  ['brighton', 'Brighton', 'Reino Unido', -0.1372, 50.8225, 3.5, 'chica', 'en', ['Brighton', 'Brighton and Hove'], 1.1, '£', 'Brighton', 'gb', 'Europe/London', 0, 'El Royal Pavilion, el muelle Palace Pier y las callejuelas de The Lanes'],
  ['canterbury', 'Canterbury', 'Reino Unido', 1.0789, 51.2802, 2.5, 'chica', 'en', ['Canterbury', 'Cantórbery'], 1.1, '£', 'Canterbury', 'gb', 'Europe/London', 0, 'La catedral de Canterbury, las murallas romanas y la ciudad vieja junto al río Stour'],
  ['windsor', 'Windsor', 'Reino Unido', -0.6044, 51.4839, 3, 'chica', 'en', ['Windsor', 'Eton'], 1.1, '£', 'Windsor, Berkshire', 'gb', 'Europe/London', 0, 'El castillo de Windsor, la capilla de San Jorge y el colegio de Eton al otro lado del Támesis'],
  ['stratford', 'Stratford-upon-Avon', 'Reino Unido', -1.707, 52.1917, 3.5, 'chica', 'en', ['Stratford-upon-Avon', 'Stratford upon Avon', 'Stratford'], 1.1, '£', 'Stratford-upon-Avon', 'gb', 'Europe/London', 0, 'La casa natal de Shakespeare, el teatro Royal Shakespeare y el río Avon'],
  ['cardiff', 'Cardiff', 'Reino Unido', -3.1791, 51.4816, 4, 'mediana', 'en', ['Cardiff', 'Caerdydd'], 1.1, '£', 'Cardiff', 'gb', 'Europe/London', 0, 'El castillo de Cardiff, la bahía y el estadio Principality'],
  ['inverness', 'Inverness', 'Reino Unido', -4.2247, 57.4778, 4, 'chica', 'en', ['Inverness'], 1.1, '£', 'Inverness', 'gb', 'Europe/London', 0, 'El castillo, el río Ness y la puerta de entrada a las Tierras Altas y al lago Ness'],
  ['standrews', 'St Andrews', 'Reino Unido', -2.7967, 56.3398, 2.5, 'chica', 'en', ['St Andrews', 'Saint Andrews', 'San Andrés'], 1.1, '£', 'St Andrews', 'gb', 'Europe/London', 0, 'El Old Course de golf, la catedral en ruinas y la universidad más antigua de Escocia'],
  ['stirling', 'Stirling', 'Reino Unido', -3.9369, 56.1165, 3.5, 'chica', 'en', ['Stirling'], 1, '£', 'Stirling', 'gb', 'Europe/London', 0, 'El castillo sobre la roca, el Monumento a Wallace y el campo de Bannockburn'],
  ['jurmala', 'Jūrmala', 'Letonia', 23.78, 56.97, 6, 'chica', 'lv', ['Jūrmala', 'Jurmala', 'Yurmala'], 0.9, '€', 'Jūrmala', 'lv', 'Europe/Riga', 1.3, 'Las playas del golfo de Riga, las villas de madera y la calle peatonal Jomas'],
  ['lovaina', 'Lovaina', 'Bélgica', 4.7005, 50.8798, 3, 'chica', 'nl', ['Lovaina', 'Leuven', 'Louvain'], 1, '€', 'Leuven', 'be', 'Europe/Brussels', 0, 'El ayuntamiento gótico, la biblioteca de la universidad y el beaterio de Groot Begijnhof'],
  ['lubeck', 'Lübeck', 'Alemania', 10.6866, 53.8655, 3, 'mediana', 'de', ['Lübeck', 'Lubeck'], 1, '€', 'Lübeck', 'de', 'Europe/Berlin', 0, 'La Holstentor, la ciudad vieja hanseática y el mazapán'],
  ['potsdam', 'Potsdam', 'Alemania', 13.0645, 52.3906, 5.5, 'mediana', 'de', ['Potsdam'], 1, '€', 'Potsdam', 'de', 'Europe/Berlin', 1.15, 'El palacio y los jardines de Sanssouci, el Nuevo Palacio y el barrio holandés'],
  ['friburgo', 'Friburgo de Brisgovia', 'Alemania', 7.8421, 47.999, 3.5, 'mediana', 'de', ['Friburgo de Brisgovia', 'Friburgo', 'Freiburg', 'Freiburg im Breisgau'], 1, '€', 'Freiburg im Breisgau', 'de', 'Europe/Berlin', 0, 'La catedral gótica, el Schlossberg y los canalillos de las calles del casco antiguo'],
  ['bamberg', 'Bamberg', 'Alemania', 10.8918, 49.8917, 2.5, 'chica', 'de', ['Bamberg'], 0.9, '€', 'Bamberg', 'de', 'Europe/Berlin', 0, 'La catedral imperial, el ayuntamiento sobre el río y la Pequeña Venecia'],
  ['ratisbona', 'Ratisbona', 'Alemania', 12.1016, 49.0134, 2.5, 'mediana', 'de', ['Ratisbona', 'Regensburg'], 1, '€', 'Regensburg', 'de', 'Europe/Berlin', 0, 'El puente de piedra medieval, la catedral y la ciudad vieja Patrimonio de la Humanidad'],
  ['wurzburgo', 'Wurzburgo', 'Alemania', 9.9534, 49.7913, 3, 'mediana', 'de', ['Wurzburgo', 'Würzburg', 'Wurzburg'], 0.9, '€', 'Würzburg', 'de', 'Europe/Berlin', 0, 'La Residencia de los príncipes-obispos, la fortaleza de Marienberg y el Puente Viejo'],
  ['aquisgran', 'Aquisgrán', 'Alemania', 6.0839, 50.7753, 3, 'mediana', 'de', ['Aquisgrán', 'Aquisgran', 'Aachen'], 1, '€', 'Aachen', 'de', 'Europe/Berlin', 0, 'La catedral de Carlomagno, el ayuntamiento y las termas'],
  ['treveris', 'Tréveris', 'Alemania', 6.6371, 49.7499, 3, 'mediana', 'de', ['Tréveris', 'Treveris', 'Trier'], 0.9, '€', 'Trier', 'de', 'Europe/Berlin', 0, 'La Porta Nigra y las termas romanas, la basílica de Constantino y la catedral'],
  ['badenbaden', 'Baden-Baden', 'Alemania', 8.2398, 48.7606, 3.5, 'chica', 'de', ['Baden-Baden', 'Baden Baden'], 1.1, '€', 'Baden-Baden', 'de', 'Europe/Berlin', 1.1, 'Las termas romanas y de Caracalla, el Casino y el paseo Lichtentaler Allee'],
  ['graz', 'Graz', 'Austria', 15.4395, 47.0707, 3.5, 'mediana', 'de', ['Graz'], 1, '€', 'Graz', 'at', 'Europe/Vienna', 0, 'La Torre del Reloj en el Schlossberg, el Kunsthaus y el casco antiguo Patrimonio de la Humanidad'],
  ['linz', 'Linz', 'Austria', 14.2858, 48.3069, 3.5, 'chica', 'de', ['Linz'], 1, '€', 'Linz', 'at', 'Europe/Vienna', 0, 'El Ars Electronica Center, el Pöstlingberg y la plaza principal sobre el Danubio'],
  ['melk', 'Melk', 'Austria', 15.3304, 48.2276, 2, 'pueblo', 'de', ['Melk'], 1, '€', 'Melk', 'at', 'Europe/Vienna', 1.1, 'La abadía barroca de Melk sobre el Danubio y el casco antiguo'],
  ['zellamsee', 'Zell am See', 'Austria', 12.7943, 47.325, 4.5, 'pueblo', 'de', ['Zell am See', 'Zell'], 1.2, '€', 'Zell am See', 'at', 'Europe/Vienna', 1.3, 'El lago de Zell, el Schmittenhöhe y el casco antiguo entre los Alpes'],
  ['tartu', 'Tartu', 'Estonia', 26.729, 58.378, 3, 'chica', 'et', ['Tartu'], 0.8, '€', 'Tartu', 'ee', 'Europe/Tallinn', 0, 'La universidad más antigua de Estonia, el Toomemägi y la plaza del Ayuntamiento'],
  ['grindelwald', 'Grindelwald', 'Suiza', 8.0414, 46.6242, 6, 'pueblo', 'de', ['Grindelwald'], 1.6, 'CHF', 'Grindelwald', 'ch', 'Europe/Zurich', 1.3, 'La pared norte del Eiger, el glaciar y los senderos de First'],
  ['lauterbrunnen', 'Lauterbrunnen', 'Suiza', 7.9091, 46.5934, 6, 'pueblo', 'de', ['Lauterbrunnen'], 1.6, 'CHF', 'Lauterbrunnen', 'ch', 'Europe/Zurich', 1.3, 'El valle de las 72 cascadas, la cascada Staubbach y los pueblos de Wengen y Mürren'],
  ['montreux', 'Montreux', 'Suiza', 6.9114, 46.4312, 3.5, 'chica', 'fr', ['Montreux'], 1.6, 'CHF', 'Montreux', 'ch', 'Europe/Zurich', 1.1, 'El castillo de Chillon, la ribera del lago Lemán y el festival de jazz'],
];
